import { addDoc, collection, getDocs, query, serverTimestamp, where } from 'firebase/firestore';
import { db } from './firebase';

const historyCollection = 'user_history';

export async function addHistoryEntry({ uid, calculatorType, inputs, result, note = '' }) {
  if (!db || !uid || !calculatorType || !inputs || !result) {
    return;
  }

  await addDoc(collection(db, historyCollection), {
    uid,
    calculatorType,
    inputs,
    result: {
      monthlyResult: Number(result.monthlyResult) || 0,
      totalInterest: Number(result.totalInterest) || 0,
      totalValue: Number(result.totalValue) || 0
    },
    note,
    createdAt: serverTimestamp()
  });
}

export async function listUserHistory(uid) {
  if (!db || !uid) {
    return [];
  }

  const q = query(collection(db, historyCollection), where('uid', '==', uid));
  const snapshot = await getDocs(q);

  return snapshot.docs
    .map((docRef) => ({ id: docRef.id, ...docRef.data() }))
    .sort((a, b) => {
      const aTime = a?.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
      const bTime = b?.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
      return bTime - aTime;
    });
}
