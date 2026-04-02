import { Link } from 'react-router-dom';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-purple-50">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center px-6 pt-24 pb-20 text-center">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-10 -left-10 w-72 h-72 bg-rose-100 rounded-full opacity-40 blur-3xl" />
          <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-purple-100 rounded-full opacity-40 blur-3xl" />
        </div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 mb-6 text-sm font-semibold text-rose-600 bg-rose-100 rounded-full tracking-wide">
            Weddings · Birthdays · Celebrations
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 leading-tight mb-6">
            Make Every{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-purple-600">
              Celebration
            </span>{' '}
            Unforgettable
          </h1>
          <p className="text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed">
            Share memories through a live photo wall, let guests request their favourite songs,
            and discover the perfect drink with a personalised taste quiz — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/admin/new"
              className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-rose-500 to-purple-600 rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-200"
            >
              Create an Event
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 text-lg font-semibold text-gray-700 bg-white border-2 border-gray-200 rounded-2xl hover:border-rose-300 hover:text-rose-600 hover:scale-105 transition-all duration-200 shadow-sm"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="max-w-5xl mx-auto px-6 pb-24">
        <h2 className="text-center text-3xl font-bold text-gray-800 mb-12">
          Everything your celebration needs
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Photos */}
          <div className="group bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-rose-50">
            <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 to-rose-200 mb-6 text-3xl group-hover:scale-110 transition-transform duration-300">
              📸
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Live Photo Wall</h3>
            <p className="text-gray-500 leading-relaxed">
              Guests capture and share moments instantly. Every photo appears on a beautiful live
              gallery in real time — no apps to download.
            </p>
          </div>

          {/* Music */}
          <div className="group bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-purple-50">
            <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-gradient-to-br from-purple-100 to-purple-200 mb-6 text-3xl group-hover:scale-110 transition-transform duration-300">
              🎵
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Song Requests</h3>
            <p className="text-gray-500 leading-relaxed">
              Let your guests build the playlist. They submit song requests and you or your DJ
              can see every pick in a clean, organised table.
            </p>
          </div>

          {/* Drinks */}
          <div className="group bg-white rounded-3xl p-8 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-amber-50">
            <div className="w-16 h-16 flex items-center justify-center rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 mb-6 text-3xl group-hover:scale-110 transition-transform duration-300">
              🍹
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">Taste Quiz</h3>
            <p className="text-gray-500 leading-relaxed">
              A fun quiz that matches guests to their perfect drink. Hosts see aggregated
              preferences so the bar is always stocked just right.
            </p>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-gradient-to-r from-rose-500 to-purple-600 py-16 px-6 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">Ready to create your Momento?</h2>
        <p className="text-rose-100 text-lg mb-8">
          Create your event in minutes and share the magic with your guests.
        </p>
        <Link
          to="/admin/new"
          className="inline-block px-10 py-4 text-lg font-semibold text-rose-600 bg-white rounded-2xl shadow-lg hover:scale-105 transition-all duration-200"
        >
          Get Started — It's Free
        </Link>
      </section>
    </div>
  );
}
