import { useAuth } from '../context/AuthContext';

export function SettingsPage() {
  const { user, logout } = useAuth();

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-600 mt-1">Manage your account preferences and session.</p>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase">Account Email</p>
          <p className="text-sm font-semibold text-slate-900 mt-1">{user?.email}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase">Role</p>
          <p className="text-sm font-semibold text-slate-900 mt-1">{user?.role}</p>
        </div>
        <div className="pt-4 border-t border-slate-100">
          <button
            onClick={logout}
            className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700"
          >
            Sign Out of All Sessions
          </button>
        </div>
      </div>
    </div>
  );
}
