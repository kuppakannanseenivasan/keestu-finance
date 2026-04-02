import { useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { addHistoryEntry } from '../lib/history';

export function useHistoryTracker({ calculatorType, inputs, result, note }) {
  const { user } = useAuth();
  const lastSignatureRef = useRef('');
  const timerRef = useRef(null);

  useEffect(() => {
    if (!user?.uid || !calculatorType || !inputs || !result) {
      return undefined;
    }

    const signature = JSON.stringify({
      calculatorType,
      inputs,
      monthlyResult: Number(result.monthlyResult) || 0,
      totalInterest: Number(result.totalInterest) || 0,
      totalValue: Number(result.totalValue) || 0
    });

    if (signature === lastSignatureRef.current) {
      return undefined;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      addHistoryEntry({
        uid: user.uid,
        calculatorType,
        inputs,
        result,
        note
      })
        .then(() => {
          lastSignatureRef.current = signature;
        })
        .catch(() => undefined);
    }, 1200);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [user?.uid, calculatorType, inputs, result, note]);
}
