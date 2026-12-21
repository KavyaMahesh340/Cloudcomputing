import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { Sport } from '../types';

export function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [sports, setSports] = useState<Sport[]>([]);
  const [saved, setSaved] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.profile?.fullName || '',
    age: user?.profile?.age?.toString() || '',
    location: user?.profile?.location || '',
    preferredSportId: user?.profile?.preferredSportId || '',
    skillLevel: user?.profile?.skillLevel || 'BEGINNER',
    playingAvailability: user?.profile?.playingAvailability || '',
    preferredPlayingTime: user?.profile?.preferredPlayingTime || '',
    bio: user?.profile?.bio || '',
  });

  useEffect(() => {
    api.get('/profile/sports').then((r) => setSports(r.data.sports));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.put('/profile/me', {
      ...form,
      age: form.age ? Number(form.age) : undefined,
    });
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Player Profile</h1>
        <p className="text-sm text-slate-600 mt-1">Keep your sport, skill level, and availability up to date.</p>
      </div>

      {saved && (
        <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-sm border border-emerald-200">
          Profile updated successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
          <input
            type="number"
            value={form.age}
            onChange={(e) => setForm({ ...form, age: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Sport</label>
          <select
            value={form.preferredSportId}
            onChange={(e) => setForm({ ...form, preferredSportId: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            {sports.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Skill Level</label>
          <select
            value={form.skillLevel}
            onChange={(e) => setForm({ ...form, skillLevel: e.target.value as typeof form.skillLevel })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Availability</label>
          <input
            type="text"
            value={form.playingAvailability}
            onChange={(e) => setForm({ ...form, playingAvailability: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Time</label>
          <input
            type="text"
            value={form.preferredPlayingTime}
            onChange={(e) => setForm({ ...form, preferredPlayingTime: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 text-sm"
          >
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
