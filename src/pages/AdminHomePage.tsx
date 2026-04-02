import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAdminEvents, getGuestEvents } from '../lib/firestore';
import { EventDoc } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { EventCard } from '../components/event/EventCard';

export default function AdminHomePage() {
  const { user } = useAuth();
  const [myEvents, setMyEvents] = useState<EventDoc[]>([]);
  const [guestEvents, setGuestEvents] = useState<EventDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getAdminEvents(user.uid),
      getGuestEvents(user.uid),
    ])
      .then(([admin, guest]) => {
        setMyEvents(admin);
        // Filter out events where user is also admin (avoid duplicates)
        const adminIds = new Set(admin.map(e => e.id));
        setGuestEvents(guest.filter(e => !adminIds.has(e.id)));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-purple-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">My Events</h1>
            <p className="text-gray-500 mt-1">Manage your celebrations in one place</p>
          </div>
          <Link
            to="/admin/new"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-rose-500 to-purple-600 rounded-2xl shadow hover:shadow-lg hover:scale-105 transition-all duration-200"
          >
            <span className="text-lg">+</span> Create New Event
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            {/* Events I Created / Admin */}
            {myEvents.length === 0 && guestEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="text-6xl mb-4">&#127882;</div>
                <h2 className="text-xl font-bold text-gray-700 mb-2">No events yet</h2>
                <p className="text-gray-400 mb-6">Create your first event and start sharing the magic!</p>
                <Link
                  to="/admin/new"
                  className="px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-rose-500 to-purple-600 rounded-2xl shadow hover:shadow-lg hover:scale-105 transition-all duration-200"
                >
                  Create Your First Event
                </Link>
              </div>
            ) : (
              <>
                {myEvents.length > 0 && (
                  <div className="mb-12">
                    <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <span>&#128081;</span> Events I Manage
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {myEvents.map((event) => (
                        <EventCard key={event.id} event={event} />
                      ))}
                    </div>
                  </div>
                )}

                {guestEvents.length > 0 && (
                  <div>
                    <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                      <span>&#127881;</span> Events I'm Invited To
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {guestEvents.map((event) => (
                        <Link
                          key={event.id}
                          to={`/event/${event.inviteCode}`}
                          className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:border-rose-200 transition-all duration-200"
                        >
                          <h3 className="text-lg font-bold text-gray-800 mb-1">{event.name}</h3>
                          <p className="text-sm text-gray-400">
                            {event.date?.toDate?.()
                              ? event.date.toDate().toLocaleDateString(undefined, {
                                  weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
                                })
                              : 'Date TBD'}
                          </p>
                          {event.description && (
                            <p className="text-sm text-gray-500 mt-2 line-clamp-2">{event.description}</p>
                          )}
                          <div className="mt-3 text-xs text-rose-500 font-medium">Open event &rarr;</div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
