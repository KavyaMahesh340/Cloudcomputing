export type Role = 'USER' | 'ADMIN';
export type SkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type CourtType = 'INDOOR' | 'OUTDOOR';
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';
export type MatchRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED';
export type MatchStatus = 'UPCOMING' | 'COMPLETED' | 'CANCELLED';

export interface Sport {
  id: string;
  name: string;
  description?: string;
}

export interface PlayerProfile {
  id: string;
  userId: string;
  fullName: string;
  avatarUrl?: string | null;
  age?: number | null;
  location: string;
  preferredSportId: string;
  preferredSport?: Sport;
  skillLevel: SkillLevel;
  playingAvailability: string;
  preferredPlayingTime: string;
  bio?: string | null;
  matchScore?: number;
  user?: { id: string; email: string };
}

export interface User {
  id: string;
  email: string;
  role: Role;
  profile?: PlayerProfile | null;
}

export interface Court {
  id: string;
  name: string;
  sportId: string;
  sport?: Sport;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  courtType: CourtType;
  pricePerHour?: number | null;
  contactInfo?: string | null;
  isSample: boolean;
  isActive: boolean;
  facilities?: { id: string; name: string }[];
}

export interface CourtBooking {
  id: string;
  courtId: string;
  userId: string;
  bookingDate: string;
  timeSlot: string;
  status: BookingStatus;
  isDemo: boolean;
  notes?: string | null;
  court?: Court;
  createdAt: string;
}

export interface MatchRequest {
  id: string;
  senderId: string;
  receiverId: string;
  proposedDate?: string | null;
  proposedTime?: string | null;
  message?: string | null;
  status: MatchRequestStatus;
  sender?: { id: string; email: string; profile?: PlayerProfile | null };
  receiver?: { id: string; email: string; profile?: PlayerProfile | null };
  createdAt: string;
}

export interface Match {
  id: string;
  player1Id: string;
  player2Id: string;
  sportId: string;
  courtId?: string | null;
  matchDate: string;
  matchTime: string;
  status: MatchStatus;
  notes?: string | null;
  player1?: { id: string; profile?: PlayerProfile | null };
  player2?: { id: string; profile?: PlayerProfile | null };
  sport?: Sport;
  court?: Court | null;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
