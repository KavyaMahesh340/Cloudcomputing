import { useEffect, useState } from 'react';
import { Search, Send, MapPin, Clock } from 'lucide-react';
import { api } from '../lib/api';
import { MOCK_PLAYERS, MOCK_SPORTS } from '../lib/mockData';
import { PlayerProfile, Sport } from '../types';

export function PlayersPage() {
  const [players, setPlayers] = useState<PlayerProfile[]>(MOCK_PLAYERS);
  const [sports, setSports] = useState<Sport[]>(MOCK_SPORTS);
  const [search, setSearch] = useState('');
  const [sportId, setSportId] = useState('');
  const [skillLevel, setSkillLevel] = useState('');
  const [location, setLocation] = useState('');
  const [sentIds, setSentIds] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState('');

  const fetchPlayers = async () => {
    const res = await api.get('/players', {
      params: {
        search: search || undefined,
        sportId: sportId || undefined,
        skillLevel: skillLevel || undefined,
        location: location || undefined,
      },
    });
    setPlayers(res.data.players);
  };

  useEffect(() => {
    api.get('/profile/sports').then((r) => setSports(r.data.sports));
    fetchPlayers();
  }, []);

  const handleSendRequest = async (receiverUserId: string, name: string) => {
    try {
      await api.post('/matches/requests', {
        receiverId: receiverUserId,
        message: `Hi ${name}, would you like to play a match?`,
      });
      setSentIds((prev) => new Set(prev).add(receiverUserId));
      setFeedback(`Match request sent to ${name}!`);
      setTimeout(() => setFeedback(''), 3000);
    } catch {
      setFeedback('Could not send match request.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Find Players</h1>
        <p className="text-sm text-slate-600 mt-1">
          Players are ranked by sport, skill compatibility, location, and availability.
        </p>
      </div>

      {feedback && (
        <div className="p-3 rounded-lg bg-blue-50 text-blue-800 text-sm border border-blue-200">
          {feedback}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-5 gap-3">
        <div className="relative md:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by name or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <select
          value={sportId}
          onChange={(e) => setSportId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="">All Sports</option>
          {sports.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={skillLevel}
          onChange={(e) => setSkillLevel(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="">All Skill Levels</option>
          <option value="BEGINNER">Beginner</option>
          <option value="INTERMEDIATE">Intermediate</option>
          <option value="ADVANCED">Advanced</option>
        </select>
        <button
          onClick={fetchPlayers}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
        >
          Apply Filters
        </button>
      </div>

      {/* Player Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {players.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">{p.fullName}</h3>
                  <p className="text-xs text-blue-600 font-medium mt-0.5">
                    {p.preferredSport?.name} • {p.skillLevel}
                  </p>
                </div>
                {p.matchScore !== undefined && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                    {p.matchScore}% Match
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {p.location}
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {p.playingAvailability} ({p.preferredPlayingTime})
                </p>
              </div>
              {p.bio && <p className="mt-3 text-xs text-slate-500 line-clamp-2">{p.bio}</p>}
            </div>

            <button
              onClick={() => handleSendRequest(p.userId, p.fullName)}
              disabled={sentIds.has(p.userId)}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-blue-600 transition-colors disabled:bg-slate-200 disabled:text-slate-500"
            >
              <Send className="w-3.5 h-3.5" />
              {sentIds.has(p.userId) ? 'Request Sent' : 'Send Match Request'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
