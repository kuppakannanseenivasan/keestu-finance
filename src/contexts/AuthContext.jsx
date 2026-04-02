import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { isOwnerEmail, upsertUserProfile } from '../lib/admin';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);

      if (!nextUser) {
        setRole('user');
        setLoading(false);
        return;
      }

      try {
        const profile = await upsertUserProfile(nextUser);
        setRole(profile?.role || (isOwnerEmail(nextUser.email) ? 'owner' : 'user'));
      } catch (err) {
        setRole(isOwnerEmail(nextUser.email) ? 'owner' : 'user');
        setError(err?.message || 'Failed to sync profile');
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    if (!auth || !googleProvider) {
      setError('Firebase is not configured. Add Firebase env values first.');
      return;
    }

    try {
      setError('');
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(err?.message || 'Google sign-in failed');
    }
  };

  const logout = async () => {
    if (!auth) {
      return;
    }
    await signOut(auth);
  };

  const value = useMemo(
    () => ({
      user,
      role,
      isOwner: role === 'owner' || isOwnerEmail(user?.email),
      loading,
      error,
      isFirebaseConfigured,
      signInWithGoogle,
      logout
    }),
    [user, role, loading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
