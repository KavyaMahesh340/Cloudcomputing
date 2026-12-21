import React, { useEffect, useState } from 'react';
import { Trophy, Check, X, Plus } from 'lucide-react';
import { api } from '../lib/api';
import { Court, Match, MatchRequest, PlayerProfile, Sport } from '../types';

export function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [received, setReceived] = useState<MatchRequest[]>([]);
  const [sent, setSent] = useState<MatchRequest[]>([]);
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [courts, setCourts] = useState<Court[]>([]);
  const [sports, setSports] = useState<Sport[]>([]);

  const [opponentId, setOpponentId] = useState('');
  const [sportId, setSportId] = useState('');
  const [courtId, setCourtId] = useState('');
  const [matchDate, setMatchDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [matchTime, setMatchTime] = useState('18:00');

  const loadAll = async () => {
    const [mRes, rRes, pRes, cRes, sRes] = await Promise.all([
      api.get('/matches'),
      api.get('/matches/requests'),
      api.get('/players'),
      api.get('/courts'),
      api.get('/profile/sports'),
    ]);
    setMatches(mRes.data.matches);
    setReceived(rRes.data.received);
    setSent(rRes.data.sent);
    setPlayers(pRes.data.players);
    setCourts(cRes.data.courts);
    setSports(sRes.data.sports);
    if (pRes.data.players.length > 0 && !opponentId) setOpponentId(pRes.data.players[0].userId);
    if (sRes.data.sports.length > 0 && !sportId) setSportId(sRes.data.sports[0].id);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleRequestAction = async (id: string, status: 'ACCEPTED' | 'REJECTED' | 'CANCELLED') => {
    await api.patch(`/matches/requests/${id}`, { status });
    loadAll();
  };

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/matches', {
      opponentId,
      sportId,
      courtId: courtId || undefined,
      matchDate,
      matchTime,
    });
    loadAll();
  };

  const handleMatchStatus = async (id: string, status: 'COMPLETED' | 'CANCELLED') => {
    await api.patch(`/matches/${id}/status`, { status });
    loadAll();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Matches & Requests</h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage incoming invitations, schedule matches, and track your game history.
        </p>
      </div>

      {/* Create Match */}
      <form onSubmit={handleCreateMatch} className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <h2 className="font-semibold text-slate-900 flex items-center gap-2">
          <Plus className="w-4 h-4 text-blue-600" />
          Schedule a Match
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <select
            value={opponentId}
            onChange={(e) => setOpponentId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            required
          >
            {players.map((p) => (
              <option key={p.userId} value={p.userId}>
                {p.fullName}
              </option>
            ))}
          </select>
          <select
            value={sportId}
            onChange={(e) => setSportId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            required
          >
            {sports.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={courtId}
            onChange={(e) => setCourtId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">Select Court (Optional)</option>
            {courts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={matchDate}
            onChange={(e) => setMatchDate(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
            required
          />
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
          >
            Create Match
          </button>
        </div>
      </form>

      {/* Incoming Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="font-semibold text-slate-900 mb-4">Incoming Requests</h2>
          <div className="space-y-3">
            {received.length === 0 && <p className="text-sm text-slate-500">No incoming requests.</p>}
            {received.map((r) => (
              <div key={r.id} className="p-3.5 rounded-lg bg-slate-50 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-slate-900">
                    {r.sender?.profile?.fullName || r.sender?.email}
                  </p>
                  <p className="text-xs text-slate-500">{r.message || 'Wants to play a match'}</p>
                </div>
                {r.status === 'PENDING' ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRequestAction(r.id, 'ACCEPTED')}
                      className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                      title="Accept"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRequestAction(r.id, 'REJECTED')}
                      className="p-1.5 rounded-lg bg-red-100 text-red-700 hover:bg-red-200"
                      title="Reject"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-semibold text-slate-600">{r.status}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <h2 className="font-semibold text-slate-900 mb-4">Sent Requests</h2>
          <div className="space-y-3">
            {sent.length === 0 && <p className="text-sm text-slate-500">No sent requests.</p>}
            {sent.map((r) => (
              <div key={r.id} className="p-3.5 rounded-lg bg-slate-50 flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-slate-900">
                    {r.receiver?.profile?.fullName || r.receiver?.email}
                  </p>
                  <p className="text-xs text-slate-500">Status: {r.status}</p>
                </div>
                {r.status === 'PENDING' && (
                  <button
                    onClick={() => handleRequestAction(r.id, 'CANCELLED')}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Cancel
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Matches List */}
      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-blue-600" />
          Scheduled & Past Matches
        </h2>
        <div className="space-y-3">
          {matches.length === 0 && <p className="text-sm text-slate-500">No matches scheduled.</p>}
          {matches.map((m) => (
            <div key={m.id} className="p-4 rounded-lg bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-medium text-sm text-slate-900">
                  {m.player1?.profile?.fullName} vs {m.player2?.profile?.fullName}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {m.sport?.name} • {m.matchDate} at {m.matchTime}
                  {m.court ? ` • ${m.court.name}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800">
                  {m.status}
                </span>
                {m.status === 'UPCOMING' && (
                  <>
                    <button
                      onClick={() => handleMatchStatus(m.id, 'COMPLETED')}
                      className="text-xs text-emerald-700 hover:underline"
                    >
                      Mark Completed
                    </button>
                    <button
                      onClick={() => handleMatchStatus(m.id, 'CANCELLED')}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
