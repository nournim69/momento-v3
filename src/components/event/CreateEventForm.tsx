import { useState, FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { createEvent } from '../../lib/firestore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { InviteLinkShare } from './InviteLinkShare';

interface CreateEventFormProps {
  onCreated: (eventId: string) => void;
}

export function CreateEventForm({ onCreated }: CreateEventFormProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdInviteCode, setCreatedInviteCode] = useState<string | null>(null);
  const [createdEventId, setCreatedEventId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Event name is required.';
    if (!date) newErrors.date = 'Event date is required.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || !user) return;

    setLoading(true);
    try {
      const eventId = await createEvent({
        name: name.trim(),
        date: new Date(date),
        description: description.trim(),
        adminUid: user.uid,
      });

      // Fetch the invite code by getting the event
      const { getEventById, logActivity } = await import('../../lib/firestore');
      const ev = await getEventById(eventId);
      if (ev) {
        setCreatedInviteCode(ev.inviteCode);
        setCreatedEventId(eventId);
      }

      await logActivity({
        action: 'created',
        eventId,
        eventName: name.trim(),
        performedByUid: user.uid,
        performedByName: user.displayName || 'Unknown',
        performedByEmail: user.email || '',
      });

      toast.success('Event created successfully!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create event.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (createdInviteCode && createdEventId) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl">
          <span className="text-2xl">✅</span>
          <div>
            <p className="font-semibold text-green-800">Event created!</p>
            <p className="text-green-600 text-sm">Share the invite link with your guests.</p>
          </div>
        </div>
        <InviteLinkShare inviteCode={createdInviteCode} />
        <Button
          onClick={() => onCreated(createdEventId)}
          className="w-full"
        >
          Go to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Input
        label="Event Name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="e.g. Sarah & Tom's Wedding"
        error={errors.name}
        required
      />
      <Input
        label="Date & Time"
        type="datetime-local"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        error={errors.date}
        required
      />
      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700">Description (optional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="A little something to set the mood..."
          rows={3}
          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-rose-400 resize-none"
        />
      </div>
      <Button type="submit" loading={loading} className="w-full" size="lg">
        Create Event
      </Button>
    </form>
  );
}
