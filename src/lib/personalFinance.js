import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from './firebase';

const profileCollection = 'finance_profiles';
const monthlyCollection = 'finance_monthly_tracks';

export async function getFinanceProfile(uid) {
  if (!db || !uid) {
    return null;
  }
  const snap = await getDoc(doc(db, profileCollection, uid));
  if (!snap.exists()) {
    return null;
  }
  return snap.data();
}

export async function saveFinanceProfile(uid, profile) {
  if (!db || !uid) {
    return;
  }
  await setDoc(
    doc(db, profileCollection, uid),
    {
      uid,
      ...profile,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

export async function listMonthlyTracks(uid) {
  if (!db || !uid) {
    return [];
  }
  const q = query(collection(db, monthlyCollection), where('uid', '==', uid));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => String(b.month || '').localeCompare(String(a.month || '')));
}

export async function saveMonthlyTrack(uid, month, payload) {
  if (!db || !uid || !month) {
    return;
  }
  const id = `${uid}_${month}`;
  await setDoc(
    doc(db, monthlyCollection, id),
    {
      uid,
      month,
      ...payload,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}
