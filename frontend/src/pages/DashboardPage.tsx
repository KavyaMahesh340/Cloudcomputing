import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, MapPin, Trophy, CalendarCheck, Bell, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { MOCK_BOOKINGS, MOCK_COURTS, MOCK_MATCHES, MOCK_NOTIFICATIONS, MOCK_PLAYERS, MOCK_REQUESTS } from '../lib/mockData';
import { Court, CourtBooking, Match, MatchRequest, Notification, PlayerProfile } from '../types';

export function DashboardPage() {
  const { user } = useAuth();
  const [players, setPlayers] = useState<PlayerProfile[]>(MOCK_PLAYERS.slice(0, 3));
  const [courts, setCourts] = useState<Court[]>(MOCK_COURTS.slice(0, 3));
  const [matches, setMatches] = useState<Match[]>(MOCK_MATCHES);
  const [requests, setRequests] = useState<MatchRequest[]>(MOCK_REQUESTS);
  const [bookings, setBookings] = useState<CourtBooking[]>(MOCK_BOOKINGS);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);

  useEffect(() => {
    Promise.all([
      api.get('/players').then((r) => r.data.players?.length && setPlayers(r.data.players.slice(0, 3))),
      api.get('/courts').then((r) => r.data.courts?.length && setCourts(r.data.courts.slice(0, 3))),
      api.get('/matches').then((r) => r.data.matches?.length && setMatches(r.data.matches.filter((m: Match) => m.status === 'UPCOMING').slice(0, 3))),
      api.get('/matches/requests').then((r) => r.data.received?.length && setRequests(r.data.received.filter((req: MatchRequest) => req.status === 'PENDING'))),
      api.get('/bookings').then((r) => r.data.bookings?.length && setBookings(r.data.bookings.slice(0, 3))),
      api.get('/notifications').then((r) => r.data.notifications?.length && setNotifications(r.data.notifications.slice(0, 4))),
    ]).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Welcome back, {user?.profile?.fullName || user?.email}
          </h1>
          <p className="text-slate-600 text-sm mt-1">
            Preferred Sport:{' '}
            <span className="font-semibold text-blue-600">
              {user?.profile?.preferredSport?.name || 'Not set'}
            </span>{' '}
            • Skill: <span className="font-medium">{user?.profile?.skillLevel}</span>
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/players"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
          >
            Find Players
          </Link>
          <Link
            to="/courts"
            className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50"
          >
            Book a Court
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Upcoming Matches', value: matches.length, icon: Trophy, to: '/matches' },
          { label: 'Pending Requests', value: requests.length, icon: Users, to: '/matches' },
          { label: 'My Bookings', value: bookings.length, icon: CalendarCheck, to: '/bookings' },
          { label: 'Unread Alerts', value: notifications.filter((n) => !n.isRead).length, icon: Bell, to: '/notifications' },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="bg-white p-5 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">{stat.label}</span>
                <Icon className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900 mt-2">{stat.value}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Nearby / Recommended Players */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              Recommended Players
            </h2>
            <Link to="/players" className="text-xs text-blue-600 font-medium flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {players.length === 0 && <p className="text-sm text-slate-500">No players found yet.</p>}
            {players.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                <div>
                  <p className="font-medium text-sm text-slate-900">{p.fullName}</p>
                  <p className="text-xs text-slate-500">
                    {p.preferredSport?.name} • {p.skillLevel} • {p.location}
                  </p>
                </div>
                {p.matchScore !== undefined && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 text-blue-700">
                    {p.matchScore}% match
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Nearby Courts */}
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-600" />
              Nearby Courts
            </h2>
            <Link to="/courts" className="text-xs text-blue-600 font-medium flex items-center gap-1 hover:underline">
              Explore map <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {courts.length === 0 && <p className="text-sm text-slate-500">No courts available.</p>}
            {courts.map((c) => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                <div>
                  <p className="font-medium text-sm text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    {c.sport?.name} • {c.courtType} • {c.city}
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-700">
                  {c.pricePerHour ? `$${c.pricePerHour}/hr` : 'Free'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
