import { Timestamp } from 'firebase/firestore';

export interface UserDoc {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Timestamp;
}

export interface EventDoc {
  id: string;
  name: string;
  date: Timestamp;
  description: string;
  coverPhotoURL?: string;
  adminUid: string;
  coAdminUids: string[];
  coAdminEmails: string[];
  guestUids: string[];
  inviteCode: string;
  createdAt: Timestamp;
}

export interface PhotoDoc {
  id: string;
  uploaderUid: string;
  uploaderName: string;
  storageUrl: string;
  storagePath: string;
  caption?: string;
  uploadedAt: Timestamp;
}

export interface SongRequestDoc {
  id: string;
  requesterUid: string;
  requesterName: string;
  songTitle: string;
  artist?: string;
  submittedAt: Timestamp;
}

export interface DrinkPrefDoc {
  guestUid: string;
  guestName: string;
  chosenDrink: string;
  usedQuiz: boolean;
  quizAnswers?: Record<string, string>;
  submittedAt: Timestamp;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
}

export interface QuizOption {
  id: string;
  label: string;
  tags: string[];
}

export interface Drink {
  id: string;
  name: string;
  description: string;
  category: 'alcoholic' | 'non-alcoholic';
  tags: string[];
  emoji: string;
}

export interface ActivityLog {
  id: string;
  action: 'created' | 'updated' | 'deleted' | 'co_admin_added' | 'co_admin_removed';
  eventId: string;
  eventName: string;
  performedByUid: string;
  performedByName: string;
  performedByEmail: string;
  details?: string;
  timestamp: Timestamp;
}
