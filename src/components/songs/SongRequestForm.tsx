import { useState, FormEvent } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { addSongRequest } from '../../lib/firestore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface SongRequestFormProps {
  eventId: string;
}

export function SongRequestForm({ eventId }: SongRequestFormProps) {
  const { user } = useAuth();
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!songTitle.trim()) {
      setError('Song title is required.');
      return;
    }
    if (!user) {
      toast.error('You must be signed in to request a song.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await addSongRequest(eventId, {
        requesterUid: user.uid,
        requesterName: user.displayName || user.email || 'Guest',
        songTitle: songTitle.trim(),
        artist: artist.trim() || undefined,
      });
      toast.success('Song requested!');
      setSongTitle('');
      setArtist('');
    } catch {
      toast.error('Failed to submit song request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
      <h3 className="text-base font-bold text-gray-800">Request a Song</h3>
      <Input
        label="Song Title"
        type="text"
        value={songTitle}
        onChange={(e) => { setSongTitle(e.target.value); setError(''); }}
        placeholder="e.g. Dancing Queen"
        error={error}
        required
      />
      <Input
        label="Artist (optional)"
        type="text"
        value={artist}
        onChange={(e) => setArtist(e.target.value)}
        placeholder="e.g. ABBA"
      />
      <Button type="submit" loading={loading} size="sm">
        Submit Request
      </Button>
    </form>
  );
}
