import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';
import { getEventByInviteCode, joinEvent } from '../lib/firestore';
import { EventDoc } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { usePhotos } from '../hooks/usePhotos';
import { useSongRequests } from '../hooks/useSongRequests';
import { PhotoUploader } from '../components/photos/PhotoUploader';
import { PhotoGrid } from '../components/photos/PhotoGrid';
import { SongRequestForm } from '../components/songs/SongRequestForm';
import { SongRequestList } from '../components/songs/SongRequestList';
import DrinkSection from '../components/drinks/DrinkSection';

const TABS = ['Photos', 'Songs', 'Drinks'] as const;
type Tab = typeof TABS[number];

export default function GuestEventPage() {
  const { inviteCode } = useParams<{ inviteCode: string }>();
  const { user } = useAuth();
  const [event, setEvent] = useState<EventDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('Photos');

  const { photos } = usePhotos(event?.id);
  const { songs } = useSongRequests(event?.id);

  useEffect(() => {
    if (!inviteCode || !user) return;

    getEventByInviteCode(inviteCode)
      .then(async (ev) => {
        if (!ev) {
          toast.error('Event not found. Check your invite link.');
          return;
        }
        setEvent(ev);
        // Always try to join - arrayUnion won't duplicate
        await joinEvent(ev.id, user.uid).catch(() => {});
      })
      .catch(() => toast.error('Failed to load event.'))
      .finally(() => setLoading(false));
  }, [inviteCode, user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Event not found</h2>
        <p className="text-gray-500">The invite link may be invalid or expired.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-purple-50">
      {/* Event Header */}
      <div className="bg-gradient-to-r from-rose-500 to-purple-600 px-4 py-10 text-white text-center">
        <h1 className="text-3xl font-extrabold mb-1">{event.name}</h1>
        <p className="text-rose-100 text-sm mb-1">
          {event.date.toDate().toLocaleDateString(undefined, {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
          })}
        </p>
        {event.description && (
          <p className="text-rose-100 mt-2 max-w-md mx-auto text-sm">{event.description}</p>
        )}
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-3xl mx-auto flex">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={clsx(
                'flex-1 py-4 text-sm font-semibold transition-all duration-200',
                activeTab === tab
                  ? 'text-rose-600 border-b-2 border-rose-500'
                  : 'text-gray-500 hover:text-gray-800'
              )}
            >
              {tab === 'Photos' && '📸 '}
              {tab === 'Songs' && '🎵 '}
              {tab === 'Drinks' && '🍹 '}
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        {activeTab === 'Photos' && (
          <div className="space-y-6">
            <PhotoUploader eventId={event.id} />
            <PhotoGrid photos={photos} />
          </div>
        )}

        {activeTab === 'Songs' && (
          <div className="space-y-6">
            <SongRequestForm eventId={event.id} />
            <SongRequestList
              eventId={event.id}
              songs={songs}
              currentUid={user?.uid}
            />
          </div>
        )}

        {activeTab === 'Drinks' && (
          <DrinkSection eventId={event.id} />
        )}
      </div>
    </div>
  );
}
