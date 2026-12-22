import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Search, MapPin, DollarSign, Phone, Calendar } from 'lucide-react';
import { api } from '../lib/api';
import { MOCK_COURTS, MOCK_SPORTS } from '../lib/mockData';
import { Court, Sport } from '../types';
import { useNavigate } from 'react-router-dom';

export function CourtsPage() {
  const navigate = useNavigate();
  const [courts, setCourts] = useState<Court[]>(MOCK_COURTS);
  const [sports, setSports] = useState<Sport[]>(MOCK_SPORTS);
  const [search, setSearch] = useState('');
  const [sportId, setSportId] = useState('');
  const [courtType, setCourtType] = useState('');

  const fetchCourts = async () => {
    const res = await api.get('/courts', {
      params: {
        search: search || undefined,
        sportId: sportId || undefined,
        courtType: courtType || undefined,
      },
    });
    setCourts(res.data.courts);
  };

  useEffect(() => {
    api.get('/profile/sports').then((r) => setSports(r.data.sports));
    fetchCourts();
  }, []);

  const center: [number, number] =
    courts.length > 0 ? [courts[0].latitude, courts[0].longitude] : [37.7749, -122.4194];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Find Courts</h1>
        <p className="text-sm text-slate-600 mt-1">
          Discover Tennis and Table Tennis courts. Sample demonstration courts are clearly labeled.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search city or court name..."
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
          value={courtType}
          onChange={(e) => setCourtType(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
        >
          <option value="">Indoor & Outdoor</option>
          <option value="INDOOR">Indoor</option>
          <option value="OUTDOOR">Outdoor</option>
        </select>
        <button
          onClick={fetchCourts}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
        >
          Search Courts
        </button>
      </div>

      {/* Interactive Leaflet Map */}
      <div className="h-80 rounded-xl overflow-hidden border border-slate-200 z-0">
        <MapContainer center={center} zoom={10} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {courts.map((c) => (
            <Marker key={c.id} position={[c.latitude, c.longitude]}>
              <Popup>
                <div className="text-xs">
                  <p className="font-bold">{c.name}</p>
                  <p>{c.address}</p>
                  <p className="text-blue-600 font-medium mt-1">
                    {c.sport?.name} • {c.courtType}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Court List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courts.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-slate-900">{c.name}</h3>
                  <p className="text-xs text-blue-600 font-medium mt-0.5">
                    {c.sport?.name} • {c.courtType}
                  </p>
                </div>
                {c.isSample ? (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    Sample Court
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Verified
                  </span>
                )}
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {c.address}
                </p>
                {c.pricePerHour !== null && c.pricePerHour !== undefined && (
                  <p className="flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    ${c.pricePerHour} / hour
                  </p>
                )}
                {c.contactInfo && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {c.contactInfo}
                  </p>
                )}
              </div>

              {c.facilities && c.facilities.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.facilities.map((f) => (
                    <span key={f.id} className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {f.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => navigate(`/bookings?courtId=${c.id}`)}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              Check Slots & Book (Demo)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
