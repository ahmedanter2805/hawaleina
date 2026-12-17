import {
  ChatMessage,
  Conversation,
  MaintenanceReport,
  Post,
  PostSnapshotRef,
  ReportStatus,
  UserProfile,
} from '../types';
import { computeImageSignatureFromUrl } from '../utils/imageSimilarity';

const STORAGE_KEY = 'hawaleina_demo_db_v1';
const SESSION_KEY = 'hawaleina_demo_uid';

interface DemoAccountRecord {
  profile: UserProfile;
  password: string;
}

interface DemoDb {
  accounts: DemoAccountRecord[];
  posts: Post[];
  conversations: Conversation[];
  messages: Record<string, ChatMessage[]>;
  reports: MaintenanceReport[];
}

function makeItemSvgDataUrl(
  bg: string,
  accent: string,
  shape: 'backpack' | 'keys' | 'bottle' | 'socket' | 'door'
): string {
  const icons: Record<typeof shape, string> = {
    backpack: `<rect x="78" y="54" width="84" height="102" rx="22" fill="${accent}"/><rect x="96" y="40" width="48" height="22" rx="10" fill="none" stroke="${accent}" stroke-width="8"/><rect x="92" y="96" width="56" height="40" rx="10" fill="${bg}" opacity="0.35"/>`,
    keys: `<circle cx="90" cy="86" r="24" fill="none" stroke="${accent}" stroke-width="10"/><path d="M112 96 L168 136 M146 120 L136 134 M160 130 L150 144" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>`,
    bottle: `<rect x="96" y="52" width="48" height="110" rx="16" fill="${accent}"/><rect x="104" y="34" width="32" height="20" rx="6" fill="#3D2C5E"/><rect x="96" y="92" width="48" height="28" fill="#FFFFFF" opacity="0.45"/>`,
    socket: `<rect x="64" y="56" width="112" height="96" rx="16" fill="#FFFFFF" stroke="${accent}" stroke-width="6"/><circle cx="102" cy="104" r="9" fill="${accent}"/><circle cx="138" cy="104" r="9" fill="${accent}"/><path d="M150 64 L168 46" stroke="#C94A4A" stroke-width="7" stroke-linecap="round"/>`,
    door: `<rect x="80" y="36" width="80" height="136" rx="8" fill="${accent}"/><circle cx="144" cy="106" r="7" fill="#FFC857"/><path d="M84 148 L156 164" stroke="#C94A4A" stroke-width="6" stroke-linecap="round"/>`,
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="200" viewBox="0 0 240 200"><rect width="240" height="200" fill="${bg}"/>${icons[shape]}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function createInitialDb(): DemoDb {
  const now = Date.now();
  const studentUid = 'demo-student-1';
  const peerUid = 'demo-student-2';
  const staffUid = 'demo-staff-1';
  const convId = [studentUid, peerUid].sort().join('_');

  const post1Img = makeItemSvgDataUrl('#EDE7F8', '#2C2246', 'backpack');
  const post2Img = makeItemSvgDataUrl('#FFF4DB', '#D98A1A', 'keys');
  const post3Img = makeItemSvgDataUrl('#E6F5ED', '#2E8B57', 'bottle');

  return {
    accounts: [
      {
        profile: {
          uid: studentUid,
          username: 'ahmed_2026',
          fullName: 'Ahmed Mohamed',
          phone: '01012345678',
          email: 'ahmed@campus.edu',
          role: 'student',
          createdAt: now - 86400000 * 5,
        },
        password: 'password123',
      },
      {
        profile: {
          uid: peerUid,
          username: 'sara_cs',
          fullName: 'Sara Hassan',
          phone: '01098765432',
          email: 'sara@campus.edu',
          role: 'student',
          createdAt: now - 86400000 * 4,
        },
        password: 'password123',
      },
      {
        profile: {
          uid: staffUid,
          username: 'maintenance_staff',
          fullName: 'Eng. Karim (Maintenance)',
          phone: '01122334455',
          email: 'maintenance@campus.edu',
          role: 'staff',
          createdAt: now - 86400000 * 10,
        },
        password: 'password123',
      },
    ],
    posts: [
      {
        id: 'demo-post-1',
        type: 'lost',
        imageUrl: post1Img,
        description:
          'Black laptop backpack lost near the First Floor staircase after the 12 PM lecture. Has a silver keychain on the front pocket.',
        authorUid: peerUid,
        authorUsername: 'sara_cs',
        createdAt: now - 1000 * 60 * 45,
        status: 'open',
      },
      {
        id: 'demo-post-2',
        type: 'found',
        imageUrl: post2Img,
        description:
          'Found a set of dorm & locker keys with a brass ring on the bench outside Hall 1.',
        authorUid: peerUid,
        authorUsername: 'sara_cs',
        createdAt: now - 1000 * 60 * 140,
        status: 'open',
      },
      {
        id: 'demo-post-3',
        type: 'found',
        imageUrl: post3Img,
        description:
          'Green insulated water bottle left inside Classroom 4 beside the front desk.',
        authorUid: studentUid,
        authorUsername: 'ahmed_2026',
        createdAt: now - 1000 * 60 * 300,
        status: 'open',
      },
    ],
    conversations: [
      {
        id: convId,
        participants: [studentUid, peerUid].sort() as [string, string],
        participantNames: {
          [studentUid]: 'ahmed_2026',
          [peerUid]: 'sara_cs',
        },
        lastMessage: 'Hi Sara! I think I saw the black backpack near Room 201.',
        lastMessageAt: now - 1000 * 60 * 12,
        unread: {
          [studentUid]: 0,
          [peerUid]: 1,
        },
        postRef: {
          postId: 'demo-post-1',
          type: 'lost',
          imageUrl: post1Img,
          description:
            'Black laptop backpack lost near Building B stairs after the 12 PM lecture.',
        },
      },
    ],
    messages: {
      [convId]: [
        {
          id: 'demo-msg-1',
          text: 'Hi Sara! I think I saw the black backpack near Room 201.',
          senderUid: studentUid,
          createdAt: now - 1000 * 60 * 12,
          postId: 'demo-post-1',
        },
      ],
    },
    reports: [
      {
        id: 'demo-rep-1',
        imageUrl: makeItemSvgDataUrl('#FDECEC', '#8B5E3C', 'socket'),
        description:
          'Loose wall power socket sparking slightly beside the second row in Hall 2.',
        location: 'Economics & Business Administration, Third Floor, Hall 2',
        authorUid: studentUid,
        authorUsername: 'ahmed_2026',
        createdAt: now - 1000 * 60 * 90,
        status: 'in_progress',
      },
      {
        id: 'demo-rep-2',
        imageUrl: makeItemSvgDataUrl('#EFE2CC', '#6B5B4B', 'door'),
        description:
          'Classroom door handle does not latch properly and swings open during lectures.',
        location: 'Economics & Business Administration, First Floor, Classroom 1',
        authorUid: peerUid,
        authorUsername: 'sara_cs',
        createdAt: now - 1000 * 60 * 220,
        status: 'received',
      },
    ],
  };
}

function readDb(): DemoDb {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoDb;
    }
  } catch {
    // ignore corrupted local storage and reseed
  }
  const initial = createInitialDb();
  writeDb(initial);
  return initial;
}

function writeDb(db: DemoDb): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage quota errors
  }
}

type Listener = () => void;
const listeners = new Set<Listener>();

function notifyListeners(): void {
  listeners.forEach((cb) => cb());
}

export function subscribeDemoStore(cb: Listener): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function getDemoCurrentUser(): UserProfile | null {
  const uid = localStorage.getItem(SESSION_KEY);
  if (!uid) return null;
  const db = readDb();
  return db.accounts.find((a) => a.profile.uid === uid)?.profile ?? null;
}

export function getDemoUserByUid(uid: string): UserProfile | null {
  const db = readDb();
  return db.accounts.find((a) => a.profile.uid === uid)?.profile ?? null;
}

export function demoQuickLogin(role: 'student' | 'staff'): UserProfile {
  const db = readDb();
  const target =
    db.accounts.find((a) => (a.profile.role ?? 'student') === role) ??
    db.accounts[0];
  localStorage.setItem(SESSION_KEY, target.profile.uid);
  notifyListeners();
  return target.profile;
}

export function demoLogin(username: string, password: string): UserProfile {
  const db = readDb();
  const normalized = username.trim().toLowerCase();
  const found = db.accounts.find(
    (a) => a.profile.username.toLowerCase() === normalized
  );
  if (!found || found.password !== password) {
    throw new Error('Incorrect username or password. Please try again.');
  }
  localStorage.setItem(SESSION_KEY, found.profile.uid);
  notifyListeners();
  return found.profile;
}

export function demoRegister(params: {
  fullName: string;
  username: string;
  phone: string;
  email: string;
  password: string;
}): UserProfile {
  const db = readDb();
  const normalized = params.username.trim().toLowerCase();
  if (db.accounts.some((a) => a.profile.username.toLowerCase() === normalized)) {
    throw new Error('That username is already taken. Please choose another one.');
  }

  const profile: UserProfile = {
    uid: `demo-user-${Date.now()}`,
    username: normalized,
    fullName: params.fullName.trim(),
    phone: params.phone.trim(),
    email: params.email.trim().toLowerCase(),
    role: 'student',
    createdAt: Date.now(),
  };

  db.accounts.push({ profile, password: params.password });
  writeDb(db);
  localStorage.setItem(SESSION_KEY, profile.uid);
  notifyListeners();
  return profile;
}

export function demoLogout(): void {
  localStorage.removeItem(SESSION_KEY);
  notifyListeners();
}

export function getDemoPosts(filter: 'all' | 'lost' | 'found'): Post[] {
  const db = readDb();
  const list =
    filter === 'all' ? db.posts : db.posts.filter((p) => p.type === filter);
  return [...list].sort((a, b) => b.createdAt - a.createdAt);
}

export async function addDemoPost(post: Omit<Post, 'id' | 'createdAt' | 'status'>): Promise<string> {
  const db = readDb();
  const sig =
    post.imageSignature ?? (await computeImageSignatureFromUrl(post.imageUrl)) ?? undefined;
  const id = `demo-post-${Date.now()}`;
  db.posts.unshift({
    ...post,
    ...(sig ? { imageSignature: sig } : {}),
    id,
    createdAt: Date.now(),
    status: 'open',
  });
  writeDb(db);
  notifyListeners();
  return id;
}

export function resolveDemoPost(postId: string, uid: string): void {
  const db = readDb();
  const post = db.posts.find((p) => p.id === postId);
  if (!post) throw new Error('This post no longer exists.');
  if (post.authorUid !== uid) throw new Error('You can only update your own posts.');
  post.status = 'resolved';
  writeDb(db);
  notifyListeners();
}

export function deleteDemoPost(postId: string, uid: string): void {
  const db = readDb();
  const idx = db.posts.findIndex((p) => p.id === postId);
  if (idx === -1) throw new Error('This post has already been deleted.');
  if (db.posts[idx].authorUid !== uid) {
    throw new Error('You can only delete your own posts.');
  }
  db.posts.splice(idx, 1);
  writeDb(db);
  notifyListeners();
}

export function ensureDemoConversation(params: {
  currentUid: string;
  currentUsername: string;
  otherUid: string;
  otherUsername: string;
  postRef?: PostSnapshotRef;
}): string {
  const db = readDb();
  const convId = [params.currentUid, params.otherUid].sort().join('_');
  const existing = db.conversations.find((c) => c.id === convId);
  if (!existing) {
    db.conversations.unshift({
      id: convId,
      participants: [params.currentUid, params.otherUid].sort() as [string, string],
      participantNames: {
        [params.currentUid]: params.currentUsername,
        [params.otherUid]: params.otherUsername,
      },
      lastMessage: '',
      lastMessageAt: Date.now(),
      unread: { [params.currentUid]: 0, [params.otherUid]: 0 },
      ...(params.postRef ? { postRef: params.postRef } : {}),
    });
    db.messages[convId] = [];
  } else {
    existing.participantNames[params.currentUid] = params.currentUsername;
    existing.participantNames[params.otherUid] = params.otherUsername;
    if (params.postRef) existing.postRef = params.postRef;
  }
  writeDb(db);
  notifyListeners();
  return convId;
}

export function getDemoInbox(uid: string): {
  conversations: Conversation[];
  totalUnread: number;
} {
  const db = readDb();
  const list = db.conversations
    .filter((c) => c.participants.includes(uid))
    .sort((a, b) => b.lastMessageAt - a.lastMessageAt);
  const totalUnread = list.reduce(
    (sum, c) => sum + Number(c.unread[uid] ?? 0),
    0
  );
  return { conversations: list, totalUnread };
}

export function getDemoMessages(convId: string): ChatMessage[] {
  const db = readDb();
  return [...(db.messages[convId] ?? [])].sort((a, b) => a.createdAt - b.createdAt);
}

export function clearDemoUnread(convId: string, uid: string): void {
  const db = readDb();
  const conv = db.conversations.find((c) => c.id === convId);
  if (!conv) return;
  if (conv.unread[uid] !== 0) {
    conv.unread[uid] = 0;
    writeDb(db);
    notifyListeners();
  }
}

export function sendDemoMessage(params: {
  senderUid: string;
  senderUsername: string;
  otherUid: string;
  otherUsername: string;
  text: string;
  postRef?: PostSnapshotRef;
}): void {
  const convId = ensureDemoConversation({
    currentUid: params.senderUid,
    currentUsername: params.senderUsername,
    otherUid: params.otherUid,
    otherUsername: params.otherUsername,
    postRef: params.postRef,
  });
  const db = readDb();
  const now = Date.now();
  if (!db.messages[convId]) db.messages[convId] = [];
  db.messages[convId].push({
    id: `demo-msg-${now}`,
    text: params.text.trim(),
    senderUid: params.senderUid,
    createdAt: now,
    ...(params.postRef?.postId ? { postId: params.postRef.postId } : {}),
  });

  const conv = db.conversations.find((c) => c.id === convId);
  if (conv) {
    conv.lastMessage = params.text.trim();
    conv.lastMessageAt = now;
    conv.unread[params.senderUid] = 0;
    conv.unread[params.otherUid] = Number(conv.unread[params.otherUid] ?? 0) + 1;
  }
  writeDb(db);
  notifyListeners();
}

export function addDemoReport(report: Omit<MaintenanceReport, 'id' | 'createdAt' | 'status'>): string {
  const db = readDb();
  const id = `demo-rep-${Date.now()}`;
  db.reports.unshift({
    ...report,
    id,
    createdAt: Date.now(),
    status: 'received',
  });
  writeDb(db);
  notifyListeners();
  return id;
}

export function getDemoMyReports(authorUid: string): MaintenanceReport[] {
  const db = readDb();
  return db.reports
    .filter((r) => r.authorUid === authorUid)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getDemoAllReports(statusFilter: 'all' | ReportStatus): MaintenanceReport[] {
  const db = readDb();
  const list =
    statusFilter === 'all'
      ? db.reports
      : db.reports.filter((r) => r.status === statusFilter);
  return [...list].sort((a, b) => b.createdAt - a.createdAt);
}

export function updateDemoReportStatus(reportId: string, status: ReportStatus): void {
  const db = readDb();
  const report = db.reports.find((r) => r.id === reportId);
  if (!report) throw new Error('Maintenance report not found.');
  report.status = status;
  writeDb(db);
  notifyListeners();
}
