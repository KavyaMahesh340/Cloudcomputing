import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Users, CalendarCheck, ShieldCheck } from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-slate-900">
            <span className="w-3 h-3 rounded-full bg-blue-600" />
            COURTMATE
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="max-w-3xl">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold tracking-wide uppercase mb-4">
            Tennis & Table Tennis Platform
          </span>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 leading-tight">
            Find Your Player. <br />
            Find Your Court. <br />
            <span className="text-blue-600">Play Your Game.</span>
          </h1>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl">
            Connect with skill-matched tennis and table tennis partners nearby, discover courts on
            an interactive map, and coordinate matches effortlessly.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Free Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-800 font-semibold rounded-lg hover:bg-slate-200 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            {
              icon: Users,
              title: 'Skill-Based Matching',
              desc: 'Find partners by sport, skill level, location, and availability.',
            },
            {
              icon: MapPin,
              title: 'Interactive Court Map',
              desc: 'Explore indoor and outdoor courts with facilities and pricing.',
            },
            {
              icon: CalendarCheck,
              title: 'Simulated Booking',
              desc: 'Reserve time slots with real-time double-booking prevention.',
            },
            {
              icon: ShieldCheck,
              title: 'Cloud-Ready Security',
              desc: 'JWT authentication, role-based access, and PostgreSQL transactions.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-6 rounded-xl border border-slate-200 bg-white hover:border-blue-200 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
