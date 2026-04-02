import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { db } from './firebase';

export const OWNER_EMAIL = 'kuppakannanseenivasan@gmail.com';

const usersCollection = 'users';
const analyticsCollection = 'analytics_views';

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const periodKeys = () => {
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const month = day.slice(0, 7);
  const year = day.slice(0, 4);
  return { day, month, year };
};

const pathKey = (path) => String(path || '/').replace(/^\/*/, '/');

const docId = (type, period, path) => {
  const safePath = path === '*' ? 'all' : encodeURIComponent(path);
  return `${type}:${period}:${safePath}`;
};

export function isOwnerEmail(email) {
  return normalizeEmail(email) === OWNER_EMAIL;
}

export async function upsertUserProfile(firebaseUser) {
  if (!db || !firebaseUser?.uid) {
    return { role: isOwnerEmail(firebaseUser?.email) ? 'owner' : 'user' };
  }

  const ref = doc(db, usersCollection, firebaseUser.uid);
  const existingSnap = await getDoc(ref);
  const shouldBeOwner = isOwnerEmail(firebaseUser.email);
  const existingRole = existingSnap.exists() ? existingSnap.data()?.role : null;
  const role = shouldBeOwner ? 'owner' : existingRole || 'user';

  await setDoc(
    ref,
    {
      uid: firebaseUser.uid,
      email: normalizeEmail(firebaseUser.email),
      displayName: firebaseUser.displayName || '',
      photoURL: firebaseUser.photoURL || '',
      role,
      createdAt: existingSnap.exists() ? existingSnap.data()?.createdAt || serverTimestamp() : serverTimestamp(),
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  return { role };
}

export async function getUserRole(uid) {
  if (!db || !uid) {
    return 'user';
  }

  const snap = await getDoc(doc(db, usersCollection, uid));
  return snap.exists() ? snap.data()?.role || 'user' : 'user';
}

export async function listUsers() {
  if (!db) {
    return [];
  }

  const snapshot = await getDocs(collection(db, usersCollection));
  return snapshot.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => {
      if (a.role !== b.role) {
        return a.role === 'owner' ? -1 : 1;
      }
      return (a.email || '').localeCompare(b.email || '');
    });
}

export async function setUserRole(userId, role, actorEmail) {
  if (!db || !userId || !role) {
    return;
  }
  if (!isOwnerEmail(actorEmail)) {
    throw new Error('Only owner can update user roles.');
  }

  const ref = doc(db, usersCollection, userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    throw new Error('User not found.');
  }

  const currentEmail = normalizeEmail(snap.data()?.email);
  if (isOwnerEmail(currentEmail) && role !== 'owner') {
    throw new Error('Primary owner role cannot be downgraded.');
  }

  await updateDoc(ref, {
    role,
    updatedAt: serverTimestamp()
  });
}

export async function trackPageView(path, userId) {
  if (!db || !path) {
    return;
  }

  const safePath = pathKey(path);
  const periods = periodKeys();
  const periodTypes = [
    ['day', periods.day],
    ['month', periods.month],
    ['year', periods.year]
  ];

  await Promise.all(
    periodTypes.flatMap(([type, key]) => {
      const basePayload = {
        periodType: type,
        periodKey: key,
        updatedAt: serverTimestamp(),
        lastUserId: userId || null
      };
      const totalRef = doc(db, analyticsCollection, docId(type, key, '*'));
      const pageRef = doc(db, analyticsCollection, docId(type, key, safePath));
      return [
        setDoc(totalRef, { ...basePayload, path: '*', views: increment(1) }, { merge: true }),
        setDoc(pageRef, { ...basePayload, path: safePath, views: increment(1) }, { merge: true })
      ];
    })
  );
}

export async function getAnalyticsSummary() {
  if (!db) {
    return {
      usersCount: 0,
      dayViews: 0,
      monthViews: 0,
      yearViews: 0,
      topDayPages: [],
      topMonthPages: [],
      topYearPages: []
    };
  }

  const periods = periodKeys();
  const userDocs = await getDocs(collection(db, usersCollection));

  const fetchPeriodViews = async (periodType, periodKey) => {
    const q = query(collection(db, analyticsCollection), where('periodType', '==', periodType), where('periodKey', '==', periodKey));
    const docs = await getDocs(q);
    const items = docs.docs.map((d) => d.data());
    const total = items.find((item) => item.path === '*')?.views || 0;
    const topPages = items
      .filter((item) => item.path && item.path !== '*')
      .map((item) => ({ path: item.path, views: item.views || 0 }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);
    return { total, topPages };
  };

  const [day, month, year] = await Promise.all([
    fetchPeriodViews('day', periods.day),
    fetchPeriodViews('month', periods.month),
    fetchPeriodViews('year', periods.year)
  ]);

  return {
    usersCount: userDocs.size,
    dayViews: day.total,
    monthViews: month.total,
    yearViews: year.total,
    topDayPages: day.topPages,
    topMonthPages: month.topPages,
    topYearPages: year.topPages
  };
}
