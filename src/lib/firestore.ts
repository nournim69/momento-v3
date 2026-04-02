import {
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { EventDoc, PhotoDoc, DrinkPrefDoc, UserDoc, ActivityLog } from '../types';
import { generateInviteCode } from '../utils/inviteCode';

// --- Events ---

export async function createEvent(data: {
  name: string;
  date: Date;
  description: string;
  coverPhotoURL?: string;
  adminUid: string;
}): Promise<string> {
  let inviteCode = generateInviteCode();

  // Check uniqueness
  const existing = await getEventByInviteCode(inviteCode);
  if (existing) {
    inviteCode = generateInviteCode();
  }

  const eventRef = doc(collection(db, 'events'));
  const eventDoc: Omit<EventDoc, 'id'> & { id: string } = {
    id: eventRef.id,
    name: data.name,
    date: Timestamp.fromDate(data.date),
    description: data.description,
    coverPhotoURL: data.coverPhotoURL || '',
    adminUid: data.adminUid,
    coAdminUids: [],
    coAdminEmails: [],
    guestUids: [],
    inviteCode,
    createdAt: serverTimestamp() as Timestamp,
  };

  await setDoc(eventRef, eventDoc);
  return eventRef.id;
}

export async function getEventByInviteCode(inviteCode: string): Promise<EventDoc | null> {
  const q = query(collection(db, 'events'), where('inviteCode', '==', inviteCode));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return snap.docs[0].data() as EventDoc;
}

export async function getEventById(eventId: string): Promise<EventDoc | null> {
  const snap = await getDoc(doc(db, 'events', eventId));
  if (!snap.exists()) return null;
  return snap.data() as EventDoc;
}

export async function getAdminEvents(uid: string): Promise<EventDoc[]> {
  const adminQuery = query(
    collection(db, 'events'),
    where('adminUid', '==', uid)
  );
  const coAdminQuery = query(
    collection(db, 'events'),
    where('coAdminUids', 'array-contains', uid)
  );

  const [adminSnap, coAdminSnap] = await Promise.all([
    getDocs(adminQuery),
    getDocs(coAdminQuery),
  ]);

  const eventsMap = new Map<string, EventDoc>();
  adminSnap.docs.forEach(d => eventsMap.set(d.id, d.data() as EventDoc));
  coAdminSnap.docs.forEach(d => eventsMap.set(d.id, d.data() as EventDoc));

  const events = Array.from(eventsMap.values());
  events.sort((a, b) => {
    const aTime = a.createdAt?.toMillis?.() ?? 0;
    const bTime = b.createdAt?.toMillis?.() ?? 0;
    return bTime - aTime;
  });
  return events;
}

export async function getGuestEvents(uid: string): Promise<EventDoc[]> {
  const q = query(
    collection(db, 'events'),
    where('guestUids', 'array-contains', uid)
  );
  const snap = await getDocs(q);
  const events = snap.docs.map(d => d.data() as EventDoc);
  events.sort((a, b) => {
    const aTime = a.createdAt?.toMillis?.() ?? 0;
    const bTime = b.createdAt?.toMillis?.() ?? 0;
    return bTime - aTime;
  });
  return events;
}

// --- Super Admin (all events) ---

export async function getAllEvents(): Promise<EventDoc[]> {
  const snap = await getDocs(collection(db, 'events'));
  const events = snap.docs.map(d => d.data() as EventDoc);
  events.sort((a, b) => {
    const aTime = a.createdAt?.toMillis?.() ?? 0;
    const bTime = b.createdAt?.toMillis?.() ?? 0;
    return bTime - aTime;
  });
  return events;
}

export async function getGuestDrinkPreference(eventId: string, guestUid: string): Promise<DrinkPrefDoc | null> {
  const snap = await getDoc(doc(db, 'events', eventId, 'drinkPreferences', guestUid));
  if (!snap.exists()) return null;
  return snap.data() as DrinkPrefDoc;
}

export async function updateEvent(eventId: string, data: Partial<EventDoc>) {
  await updateDoc(doc(db, 'events', eventId), data);
}

export async function deleteEvent(eventId: string) {
  await deleteDoc(doc(db, 'events', eventId));
}

export async function joinEvent(eventId: string, uid: string) {
  await updateDoc(doc(db, 'events', eventId), {
    guestUids: arrayUnion(uid),
  });
}

// --- Co-Admins ---

export async function addCoAdmin(eventId: string, email: string) {
  // Try to resolve UID
  const usersQuery = query(collection(db, 'users'), where('email', '==', email));
  const userSnap = await getDocs(usersQuery);

  const updates: Record<string, unknown> = {
    coAdminEmails: arrayUnion(email),
  };

  if (!userSnap.empty) {
    updates.coAdminUids = arrayUnion(userSnap.docs[0].id);
  }

  await updateDoc(doc(db, 'events', eventId), updates);
}

export async function removeCoAdmin(eventId: string, email: string, uid?: string) {
  const updates: Record<string, unknown> = {
    coAdminEmails: arrayRemove(email),
  };
  if (uid) {
    updates.coAdminUids = arrayRemove(uid);
  }
  await updateDoc(doc(db, 'events', eventId), updates);
}

// --- Photos ---

export async function addPhoto(eventId: string, photo: Omit<PhotoDoc, 'id'>) {
  const ref = await addDoc(collection(db, 'events', eventId, 'photos'), {
    ...photo,
    uploadedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deletePhoto(eventId: string, photoId: string) {
  await deleteDoc(doc(db, 'events', eventId, 'photos', photoId));
}

// --- Song Requests ---

export async function addSongRequest(eventId: string, data: {
  requesterUid: string;
  requesterName: string;
  songTitle: string;
  artist?: string;
}) {
  const ref = await addDoc(collection(db, 'events', eventId, 'songRequests'), {
    ...data,
    submittedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function deleteSongRequest(eventId: string, requestId: string) {
  await deleteDoc(doc(db, 'events', eventId, 'songRequests', requestId));
}

// --- Drink Preferences ---

export async function setDrinkPreference(eventId: string, pref: DrinkPrefDoc) {
  await setDoc(doc(db, 'events', eventId, 'drinkPreferences', pref.guestUid), {
    ...pref,
    submittedAt: serverTimestamp(),
  });
}

// --- Users ---

export async function getUsersByUids(uids: string[]): Promise<UserDoc[]> {
  if (uids.length === 0) return [];
  const users: UserDoc[] = [];
  const chunks = [];
  for (let i = 0; i < uids.length; i += 30) {
    chunks.push(uids.slice(i, i + 30));
  }
  for (const chunk of chunks) {
    const q = query(collection(db, 'users'), where('uid', 'in', chunk));
    const snap = await getDocs(q);
    snap.docs.forEach(d => users.push(d.data() as UserDoc));
  }
  return users;
}

// --- Activity Logs ---

export async function logActivity(data: {
  action: ActivityLog['action'];
  eventId: string;
  eventName: string;
  performedByUid: string;
  performedByName: string;
  performedByEmail: string;
  details?: string;
}) {
  await addDoc(collection(db, 'activityLogs'), {
    ...data,
    timestamp: serverTimestamp(),
  });
}

export async function getActivityLogs(limitCount: number = 50): Promise<ActivityLog[]> {
  const snap = await getDocs(collection(db, 'activityLogs'));
  const logs = snap.docs.map(d => ({ id: d.id, ...d.data() })) as ActivityLog[];
  logs.sort((a, b) => {
    const aTime = a.timestamp?.toMillis?.() ?? 0;
    const bTime = b.timestamp?.toMillis?.() ?? 0;
    return bTime - aTime;
  });
  return logs.slice(0, limitCount);
}
