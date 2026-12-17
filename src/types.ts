export type UserRole = 'student' | 'staff';

export interface UserProfile {
  uid: string;
  username: string;
  fullName: string;
  phone?: string;
  email?: string;
  role?: UserRole;
  createdAt: number;
}

export type FacultyId =
  | 'economics-business'
  | 'engineering'
  | 'nursing'
  | 'computer-science'
  | 'physical-therapy';

export interface FacultyInfo {
  id: FacultyId;
  name: string;
  nameAr: string;
  available: boolean;
}

export type PlaceCategory =
  | 'hall'
  | 'lab'
  | 'classroom'
  | 'office'
  | 'service'
  | 'building'
  | 'gate';

export interface CampusPlace {
  id: string;
  facultyId: FacultyId;
  name: string;
  nameAr: string;
  building: string;
  floor: string;
  room: string;
  category: PlaceCategory;
  directionsEn: string;
  directionsAr: string;
  landmarks: string;
  additionalInfo?: string;
  keywords: string[];
  popular?: boolean;
}

export type PostType = 'lost' | 'found';
export type PostStatus = 'open' | 'resolved';

export interface Post {
  id: string;
  type: PostType;
  imageUrl: string;
  imageSignature?: number[];
  description: string;
  authorUid: string;
  authorUsername: string;
  createdAt: number;
  status: PostStatus;
}

export interface PostSnapshotRef {
  postId: string;
  type: PostType;
  imageUrl: string;
  description: string;
}

export interface Conversation {
  id: string;
  participants: [string, string];
  participantNames: Record<string, string>;
  lastMessage: string;
  lastMessageAt: number;
  unread: Record<string, number>;
  postRef?: PostSnapshotRef;
}

export interface ChatMessage {
  id: string;
  text: string;
  senderUid: string;
  createdAt: number;
  postId?: string;
}

export type ReportStatus = 'received' | 'in_progress' | 'fixed';

export interface MaintenanceReport {
  id: string;
  imageUrl: string;
  description: string;
  location: string;
  authorUid: string;
  authorUsername?: string;
  createdAt: number;
  status: ReportStatus;
}

export interface SuccessPageState {
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryPath: string;
  secondaryLabel?: string;
  secondaryPath?: string;
}

export interface ChatRouteState {
  conversationId?: string;
  otherUid: string;
  otherUsername: string;
  postRef?: PostSnapshotRef;
}
