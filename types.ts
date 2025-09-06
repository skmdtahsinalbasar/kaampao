
export enum Language {
  ENGLISH = 'en',
  HINDI = 'hi',
  BENGALI = 'bn',
}

export enum UserRole {
  WORKER = 'worker',
  EMPLOYER = 'employer',
}

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  location: string; // pincode
  skills?: string[];
  languages?: string[];
  rating?: number;
  isVerified?: boolean;
  isAvailableNow?: boolean;
  googleId?: string;
  email?: string;
  description?: string;
  descriptionAudioUrl?: string;
  resumeUrl?: string;
  resumeFilename?: string;
  distance?: number; // in km
}

export type LocalizedString = {
  [key in Language]: string;
};

export interface Job {
  id: string;
  employerId: string;
  employerName: string;
  employerPhone: string;
  employerIsVerified: boolean;
  title: LocalizedString;
  description: LocalizedString;
  skills: string[];
  pay: number;
  payFrequency: 'hour' | 'day' | 'month';
  location: string; // pincode
  distance: number; // in km
  postedAt: number; // timestamp
}

export enum ApplicationStatus {
  APPLIED = 'APPLIED',
  COMPLETED = 'COMPLETED',
  RATED = 'RATED',
}

export interface Application {
  jobId: string;
  jobTitle: string;
  employerName: string;
  appliedAt: number;
  status: ApplicationStatus;
  employerRating?: number;
}

// Represents the "database" record of an application
export interface ApplicationRecord {
  applicationId: string;
  jobId: string;
  workerId: string;
  appliedAt: number;
}


export type VoiceCommandViewTarget = 'dashboard' | 'my-applications' | 'my-jobs' | 'profile';

export interface VoiceCommand {
  intent: 'navigate' | 'speak';
  view: VoiceCommandViewTarget | null;
  speak: string;
}

// --- CHAT TYPES ---

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: number;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participants: { [key: string]: Pick<UserProfile, 'id' | 'name'> };
  lastMessage: Message;
  unreadCount: number;
}