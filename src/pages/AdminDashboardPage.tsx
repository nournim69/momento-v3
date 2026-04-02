import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { deleteEvent, logActivity } from '../lib/firestore';
import { EventDoc } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useAuth } from '../context/AuthContext';
import { DashboardTabs } from '../components/admin/DashboardTabs';
import { PhotoWall } from '../components/admin/PhotoWall';
import { SongTable } from '../components/admin/SongTable';
import { DrinkStats } from '../components/admin/DrinkStats';
import { GuestList } from '../components/admin/GuestList';
import { CoAdminManager } from '../components/admin/CoAdminManager';
import { InviteLinkShare } from '../components/event/InviteLinkShare';

const TABS = [
  { id: 'photos', label: '📸 Photo Wall' },
  { id: 'songs', label: '🎵 Songs' },
  { id: 'drinks', label: '🍹 Drinks' },
  { id: 'guests', label: '👥 Guests' },
  { id: 'settings', label: '⚙️ Settings' },
];

export default function AdminDashboardPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { user } = useAuth();
  const [event, setEvent] = useState<EventDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('photos');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    const unsubscribe = onSnapshot(
      doc(db, 'events', eventId),
      (snap) => {
        if (snap.exists()) {
          setEvent(snap.data() as EventDoc);
        }
        setLoading(false);
      },
      () => {
        toast.error('Failed to load event.');
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [eventId]);

  const handleDelete = async () => {
    if (!eventId || !event || !user) return;
    setDeleting(true);
    try {
      await logActivity({
        action: 'deleted',
        eventId,
        eventName: event.name,
        performedByUid: user.uid,
        performedByName: user.displayName || 'Unknown',
        performedByEmail: user.email || '',
      });
      await deleteEvent(eventId);
      toast.success('Event deleted.');
      window.location.href = '/admin';
    } catch {
      toast.error('Failed to delete event.');
    } finally {
      setDeleting(false);
      setDeleteModalOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!event || !eventId) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Event not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-rose-500 to-purple-600 px-4 py-8 text-white">
        <div className="max-w-5xl mx-auto">
          <p className="text-rose-200 text-xs font-semibold uppercase tracking-widest mb-1">Admin Dashboard</p>
          <h1 className="text-2xl font-extrabold">{event.name}</h1>
          <p className="text-rose-100 text-sm mt-1">
            {event.date.toDate().toLocaleDateString(undefined, {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4">
        <DashboardTabs tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        {activeTab === 'photos' && <PhotoWall eventId={eventId} />}
        {activeTab === 'songs' && <SongTable eventId={eventId} />}
        {activeTab === 'drinks' && <DrinkStats eventId={eventId} />}
        {activeTab === 'guests' && (
          <GuestList eventId={eventId} guestUids={event.guestUids || []} />
        )}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Invite Link</h3>
              <InviteLinkShare inviteCode={event.inviteCode} />
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Co-Admins</h3>
              <CoAdminManager eventId={eventId} event={event} />
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-red-100">
              <h3 className="text-lg font-bold text-red-600 mb-2">Danger Zone</h3>
              <p className="text-gray-500 text-sm mb-4">
                Permanently delete this event and all its data. This action cannot be undone.
              </p>
              <Button
                variant="danger"
                onClick={() => setDeleteModalOpen(true)}
              >
                Delete Event
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Event"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete <strong>{event.name}</strong>? This will permanently
            remove all photos, songs, and guest data.
          </p>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleting} onClick={handleDelete}>
              Yes, Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
