import { useState, FormEvent } from 'react';
import toast from 'react-hot-toast';
import { addCoAdmin, removeCoAdmin } from '../../lib/firestore';
import { EventDoc } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface CoAdminManagerProps {
  eventId: string;
  event: EventDoc;
}

export function CoAdminManager({ eventId, event }: CoAdminManagerProps) {
  const [email, setEmail] = useState('');
  const [adding, setAdding] = useState(false);
  const [removingEmails, setRemovingEmails] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError('Please enter an email address.');
      return;
    }
    if (event.coAdminEmails.includes(trimmed)) {
      setError('This person is already a co-admin.');
      return;
    }
    setError('');
    setAdding(true);
    try {
      await addCoAdmin(eventId, trimmed);
      toast.success(`${trimmed} added as co-admin.`);
      setEmail('');
    } catch {
      toast.error('Failed to add co-admin.');
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (coAdminEmail: string) => {
    setRemovingEmails((prev) => new Set(prev).add(coAdminEmail));
    try {
      await removeCoAdmin(eventId, coAdminEmail);
      toast.success(`${coAdminEmail} removed.`);
    } catch {
      toast.error('Failed to remove co-admin.');
    } finally {
      setRemovingEmails((prev) => {
        const next = new Set(prev);
        next.delete(coAdminEmail);
        return next;
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Add co-admin form */}
      <form onSubmit={handleAdd} className="flex gap-3 items-end">
        <div className="flex-1">
          <Input
            label="Add co-admin by email"
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            placeholder="colleague@example.com"
            error={error}
          />
        </div>
        <Button type="submit" loading={adding} size="sm" className="flex-shrink-0 mb-0.5">
          Add
        </Button>
      </form>

      {/* Co-admin list */}
      {event.coAdminEmails.length === 0 ? (
        <p className="text-sm text-gray-400">No co-admins yet. Add one above.</p>
      ) : (
        <div className="space-y-2">
          {event.coAdminEmails.map((coEmail) => (
            <div
              key={coEmail}
              className="flex items-center justify-between px-4 py-3 bg-gray-50 rounded-xl border border-gray-100"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-200 to-rose-200 flex items-center justify-center text-sm font-bold text-white">
                  {coEmail.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-gray-700">{coEmail}</span>
              </div>
              <button
                onClick={() => handleRemove(coEmail)}
                disabled={removingEmails.has(coEmail)}
                className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors disabled:opacity-50"
              >
                {removingEmails.has(coEmail) ? 'Removing...' : 'Remove'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
