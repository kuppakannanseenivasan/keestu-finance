import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { OWNER_EMAIL, listUsers, setUserRole } from '../lib/admin';
import { useAppSettings } from '../contexts/AppSettingsContext';

function formatTimestamp(value, language, fallbackLabel) {
  if (!value) {
    return fallbackLabel;
  }
  if (typeof value?.toDate === 'function') {
    return new Intl.DateTimeFormat(language === 'ta' ? 'ta-IN' : 'en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(value.toDate());
  }
  return fallbackLabel;
}

function UsersPage() {
  const { user, isOwner } = useAuth();
  const { t, language } = useAppSettings();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState('');

  const ownerEmail = useMemo(() => OWNER_EMAIL, []);

  const loadUsers = async () => {
    try {
      setError('');
      const result = await listUsers();
      setUsers(result);
    } catch (err) {
      setError(err?.message || t('failedLoadUsers'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [t]);

  const onRoleChange = async (targetUserId, nextRole) => {
    try {
      setSavingId(targetUserId);
      setError('');
      await setUserRole(targetUserId, nextRole, user?.email);
      await loadUsers();
    } catch (err) {
      setError(err?.message || t('roleUpdateFailed'));
    } finally {
      setSavingId('');
    }
  };

  if (!isOwner) {
    return (
      <section className="rounded-3xl border border-rose-200 bg-rose-50 p-6">
        <h1 className="text-2xl font-extrabold text-rose-800">{t('accessRestricted')}</h1>
        <p className="mt-2 text-sm text-rose-700">{t('ownerOnlyUsers')}</p>
      </section>
    );
  }

  return (
    <section className="space-y-4 rounded-3xl border border-violet-200 bg-white/85 p-6 shadow-soft">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">{t('adminLabel')}</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">{t('usersRolesTitle')}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {t('primaryOwner')}: <span className="font-semibold">{ownerEmail}</span>
        </p>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">{t('name')}</th>
              <th className="px-4 py-3 font-semibold">{t('email')}</th>
              <th className="px-4 py-3 font-semibold">{t('role')}</th>
              <th className="px-4 py-3 font-semibold">{t('lastSeen')}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>
                  {t('loadingUsers')}
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td className="px-4 py-4 text-slate-500" colSpan={4}>
                  {t('noUsersFound')}
                </td>
              </tr>
            ) : (
              users.map((item) => {
                const email = item.email || t('notAvailable');
                const isPrimaryOwner = String(email).toLowerCase() === ownerEmail;
                return (
                  <tr key={item.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 text-slate-800">{item.displayName || t('unnamed')}</td>
                    <td className="px-4 py-3 text-slate-700">{email}</td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                        value={item.role || 'user'}
                        onChange={(event) => onRoleChange(item.id, event.target.value)}
                        disabled={savingId === item.id || isPrimaryOwner}
                      >
                        <option value="owner">owner</option>
                        <option value="user">user</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatTimestamp(item.lastSeenAt, language, t('notAvailable'))}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default UsersPage;
