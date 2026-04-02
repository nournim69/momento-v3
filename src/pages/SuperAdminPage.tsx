import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getAllEvents, deleteEvent, getUsersByUids, updateEvent, getActivityLogs, logActivity } from '../lib/firestore';
import { EventDoc, UserDoc, ActivityLog } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import clsx from 'clsx';

const ACTION_LABELS: Record<ActivityLog['action'], { label: string; color: string; icon: string }> = {
  created: { label: 'Created event', color: 'text-green-400 bg-green-900/30', icon: '+' },
  updated: { label: 'Updated event', color: 'text-blue-400 bg-blue-900/30', icon: '~' },
  deleted: { label: 'Deleted event', color: 'text-red-400 bg-red-900/30', icon: 'x' },
  co_admin_added: { label: 'Added co-admin', color: 'text-purple-400 bg-purple-900/30', icon: '+' },
  co_admin_removed: { label: 'Removed co-admin', color: 'text-orange-400 bg-orange-900/30', icon: '-' },
};

export default function SuperAdminPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventDoc[]>([]);
  const [adminUsers, setAdminUsers] = useState<Map<string, UserDoc>>(new Map());
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'events' | 'activity'>('events');
  const [deleteTarget, setDeleteTarget] = useState<EventDoc | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [editTarget, setEditTarget] = useState<EventDoc | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDate, setEditDate] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    try {
      const [allEvents, activityLogs] = await Promise.all([
        getAllEvents(),
        getActivityLogs(100),
      ]);
      setEvents(allEvents);
      setLogs(activityLogs);

      const adminUids = [...new Set(allEvents.map(e => e.adminUid))];
      if (adminUids.length > 0) {
        const users = await getUsersByUids(adminUids);
        const map = new Map<string, UserDoc>();
        users.forEach(u => map.set(u.uid, u));
        setAdminUsers(map);
      }
    } catch {
      toast.error('Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget || !user) return;
    setDeleting(true);
    try {
      await logActivity({
        action: 'deleted',
        eventId: deleteTarget.id,
        eventName: deleteTarget.name,
        performedByUid: user.uid,
        performedByName: user.displayName || 'Dev Admin',
        performedByEmail: user.email || '',
        details: 'Deleted by developer admin',
      });
      await deleteEvent(deleteTarget.id);
      setEvents(prev => prev.filter(e => e.id !== deleteTarget.id));
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      const newLogs = await getActivityLogs(100);
      setLogs(newLogs);
    } catch {
      toast.error('Failed to delete event.');
    } finally {
      setDeleting(false);
    }
  };

  const openEdit = (event: EventDoc) => {
    setEditTarget(event);
    setEditName(event.name);
    setEditDescription(event.description || '');
    const d = event.date?.toDate?.();
    if (d) {
      const offset = d.getTimezoneOffset();
      const local = new Date(d.getTime() - offset * 60000);
      setEditDate(local.toISOString().slice(0, 16));
    } else {
      setEditDate('');
    }
  };

  const handleSave = async () => {
    if (!editTarget || !user) return;
    setSaving(true);
    try {
      const changes: string[] = [];
      const updates: Record<string, unknown> = {};
      if (editName.trim() && editName.trim() !== editTarget.name) {
        updates.name = editName.trim();
        changes.push(`name: "${editTarget.name}" -> "${editName.trim()}"`);
      }
      if (editDescription.trim() !== (editTarget.description || '')) {
        updates.description = editDescription.trim();
        changes.push('description updated');
      }
      if (editDate) {
        const { Timestamp } = await import('firebase/firestore');
        updates.date = Timestamp.fromDate(new Date(editDate));
        changes.push('date updated');
      }
      if (Object.keys(updates).length > 0) {
        await updateEvent(editTarget.id, updates as Partial<EventDoc>);
        await logActivity({
          action: 'updated',
          eventId: editTarget.id,
          eventName: editTarget.name,
          performedByUid: user.uid,
          performedByName: user.displayName || 'Dev Admin',
          performedByEmail: user.email || '',
          details: changes.join(', '),
        });
        await loadData();
        toast.success('Event updated!');
      }
      setEditTarget(null);
    } catch {
      toast.error('Failed to update event.');
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (event: EventDoc) => {
    try {
      return event.date.toDate().toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return 'N/A';
    }
  };

  const formatLogTime = (log: ActivityLog) => {
    try {
      return log.timestamp.toDate().toLocaleString(undefined, {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">&#128737;</span>
            <h1 className="text-3xl font-extrabold text-white">Developer Dashboard</h1>
          </div>
          <p className="text-gray-400">Super admin view &mdash; all events and activity across all admins</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/20 border border-amber-500/30 rounded-lg text-amber-300 text-sm">
              {events.length} event{events.length !== 1 ? 's' : ''}
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/20 border border-blue-500/30 rounded-lg text-blue-300 text-sm">
              {logs.length} log entr{logs.length !== 1 ? 'ies' : 'y'}
            </div>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex gap-1 mb-8 bg-gray-800/60 rounded-xl p-1 w-fit">
          <button
            onClick={() => setActiveView('events')}
            className={clsx(
              'px-5 py-2 text-sm font-medium rounded-lg transition-all',
              activeView === 'events'
                ? 'bg-white text-gray-900'
                : 'text-gray-400 hover:text-white'
            )}
          >
            All Events
          </button>
          <button
            onClick={() => setActiveView('activity')}
            className={clsx(
              'px-5 py-2 text-sm font-medium rounded-lg transition-all',
              activeView === 'activity'
                ? 'bg-white text-gray-900'
                : 'text-gray-400 hover:text-white'
            )}
          >
            Activity Log
          </button>
        </div>

        {/* Events View */}
        {activeView === 'events' && (
          <>
            {events.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">&#128196;</div>
                <p className="text-gray-400 text-lg">No events in the system yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => {
                  const admin = adminUsers.get(event.adminUid);
                  return (
                    <div
                      key={event.id}
                      className="bg-gray-800/60 backdrop-blur border border-gray-700/50 rounded-2xl p-5 hover:border-gray-600 transition-colors"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        {/* Event Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-bold text-white truncate">{event.name}</h3>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300 flex-shrink-0">
                              {event.inviteCode}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-400">
                            <span>&#128197; {formatDate(event)}</span>
                            <span>&#128101; {event.guestUids?.length || 0} guests</span>
                            <span>&#128100; {event.coAdminEmails?.length || 0} co-admins</span>
                          </div>
                          {event.description && (
                            <p className="text-gray-500 text-sm mt-1 line-clamp-1">{event.description}</p>
                          )}
                        </div>

                        {/* Admin Info */}
                        <div className="flex-shrink-0 text-sm">
                          <div className="text-gray-500 mb-1">Created by:</div>
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-bold">
                              {admin?.displayName?.[0]?.toUpperCase() || '?'}
                            </div>
                            <div>
                              <div className="text-gray-200 font-medium text-sm">{admin?.displayName || 'Unknown'}</div>
                              <div className="text-gray-500 text-xs">{admin?.email || event.adminUid}</div>
                            </div>
                          </div>
                          {event.coAdminEmails?.length > 0 && (
                            <div className="mt-2 text-xs text-gray-500">
                              Co-admins: {event.coAdminEmails.join(', ')}
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Link
                            to={`/admin/${event.id}`}
                            className="px-3 py-2 text-xs font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                          >
                            View
                          </Link>
                          <button
                            onClick={() => openEdit(event)}
                            className="px-3 py-2 text-xs font-medium text-blue-300 bg-blue-900/40 hover:bg-blue-900/60 rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => setDeleteTarget(event)}
                            className="px-3 py-2 text-xs font-medium text-red-300 bg-red-900/40 hover:bg-red-900/60 rounded-lg transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Activity Log View */}
        {activeView === 'activity' && (
          <>
            {logs.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">&#128220;</div>
                <p className="text-gray-400 text-lg">No activity recorded yet.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {logs.map((log) => {
                  const meta = ACTION_LABELS[log.action] || { label: log.action, color: 'text-gray-400 bg-gray-800', icon: '?' };
                  return (
                    <div
                      key={log.id}
                      className="bg-gray-800/60 backdrop-blur border border-gray-700/50 rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3"
                    >
                      {/* Action badge */}
                      <div className={clsx('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold w-fit', meta.color)}>
                        <span className="font-mono">{meta.icon}</span>
                        {meta.label}
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white">
                          <span className="font-semibold">{log.eventName}</span>
                        </p>
                        {log.details && (
                          <p className="text-xs text-gray-500 mt-0.5 truncate">{log.details}</p>
                        )}
                      </div>

                      {/* Who did it */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="w-6 h-6 rounded-full bg-gray-700 text-gray-300 flex items-center justify-center text-xs font-bold">
                          {log.performedByName?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div className="text-xs">
                          <div className="text-gray-300 font-medium">{log.performedByName}</div>
                          <div className="text-gray-500">{log.performedByEmail}</div>
                        </div>
                      </div>

                      {/* Time */}
                      <div className="text-xs text-gray-500 flex-shrink-0">
                        {formatLogTime(log)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Event">
        <p className="text-gray-600 mb-2">
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>?
        </p>
        {deleteTarget && (
          <p className="text-sm text-gray-400 mb-4">
            Created by: {adminUsers.get(deleteTarget.adminUid)?.displayName || 'Unknown'}
            ({adminUsers.get(deleteTarget.adminUid)?.email || deleteTarget.adminUid})
          </p>
        )}
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting}>Delete Event</Button>
        </div>
      </Modal>

      {/* Edit Event Modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Event">
        <div className="space-y-4">
          <Input
            label="Event Name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />
          <Input
            label="Date & Time"
            type="datetime-local"
            value={editDate}
            onChange={(e) => setEditDate(e.target.value)}
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-rose-400 resize-none"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="secondary" onClick={() => setEditTarget(null)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
