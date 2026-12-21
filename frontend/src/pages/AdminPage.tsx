import { useEffect, useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { Court, CourtBooking, Match, User } from '../types';

export function AdminPage() {
  const [users, setUsers] = useState<(User & { isReported?: boolean })[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [bookings, setBookings] = useState<CourtBooking[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);

  const loadAdminData = async () => {
    const [uRes, cRes, bRes, mRes] = await Promise.all([
      api.get('/admin/users'),
      api.get('/courts'),
      api.get('/admin/bookings'),
      api.get('/admin/matches'),
    ]);
    setUsers(uRes.data.users);
    setCourts(cRes.data.courts);
    setBookings(bRes.data.bookings);
    setMatches(mRes.data.matches);
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleRemoveCourt = async (id: string) => {
    await api.delete(`/admin/courts/${id}`);
    loadAdminData();
  };

  const handleToggleReport = async (id: string, current: boolean) => {
    await api.patch(`/admin/users/${id}/report`, {
      isReported: !current,
      reportReason: !current ? 'Flagged by admin' : undefined,
    });
    loadAdminData();
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <ShieldCheck className="w-6 h-6 text-blue-600" />
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Registered Users', val: users.length },
          { label: 'Active Courts', val: courts.length },
          { label: 'Total Bookings', val: bookings.length },
          { label: 'Total Matches', val: matches.length },
        ].map((s) => (
          <div key={s.label} className="bg-white p-5 rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Users */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="font-semibold text-slate-900 mb-4">Registered Users</h2>
        <div className="space-y-2">
          {users.map((u) => (
            <div key={u.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 text-sm">
              <div>
                <p className="font-medium text-slate-900">{u.profile?.fullName || u.email}</p>
                <p className="text-xs text-slate-500">
                  {u.email} • {u.role}
                </p>
              </div>
              <button
                onClick={() => handleToggleReport(u.id, Boolean(u.isReported))}
                className={`text-xs px-3 py-1 rounded-lg font-medium ${
                  u.isReported ? 'bg-red-100 text-red-700' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {u.isReported ? 'Reported (Clear)' : 'Flag User'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Courts */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="font-semibold text-slate-900 mb-4">Manage Courts</h2>
        <div className="space-y-2">
          {courts.map((c) => (
            <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 text-sm">
              <div>
                <p className="font-medium text-slate-900">{c.name}</p>
                <p className="text-xs text-slate-500">
                  {c.city} • {c.sport?.name}
                </p>
              </div>
              <button
                onClick={() => handleRemoveCourt(c.id)}
                className="text-xs text-red-600 hover:underline flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
