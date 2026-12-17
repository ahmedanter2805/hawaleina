import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, runTransaction, setDoc } from 'firebase/firestore';
import { INTERNAL_EMAIL_DOMAIN, isFirebaseConfigured } from '../config';
import { UserProfile, UserRole } from '../types';
import {
  isValidEmail,
  isValidPhone,
  isValidUsername,
  normalizeUsername,
} from '../utils/format';
import {
  demoLogin,
  demoLogout,
  demoQuickLogin,
  demoRegister,
  getDemoCurrentUser,
  getDemoUserByUid,
  subscribeDemoStore,
} from './demoStore';
import { getFirebaseAuth, getFirebaseDb } from './firebase';

function usernameToInternalEmail(username: string): string {
  return `${normalizeUsername(username)}@${INTERNAL_EMAIL_DOMAIN}`;
}

export function mapAuthError(error: unknown): string {
  const err = error as { code?: string; message?: string };
  const code = err?.code ?? '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect username or password. Please try again.';
    case 'auth/email-already-in-use':
      return 'That username is already taken. Please choose another one.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/network-request-failed':
      return 'No internet connection. Please check your network and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/invalid-email':
      return 'Username contains invalid characters. Use letters, numbers, or underscores only.';
    default:
      if (err?.message?.includes('already taken')) {
        return err.message;
      }
      if (err?.message?.includes('Firebase is not configured')) {
        return err.message;
      }
      return 'Something went wrong while signing in. Please try again.';
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!isFirebaseConfigured()) {
    return getDemoUserByUid(uid);
  }
  const db = getFirebaseDb();
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  const role: UserRole = data.role === 'staff' ? 'staff' : 'student';
  return {
    uid: String(data.uid ?? uid),
    username: String(data.username ?? 'user'),
    fullName: String(data.fullName ?? data.username ?? 'Campus User'),
    phone: data.phone ? String(data.phone) : undefined,
    email: data.email ? String(data.email) : undefined,
    role,
    createdAt: Number(data.createdAt ?? Date.now()),
  };
}

export function loginWithDemoAccount(role: 'student' | 'staff'): UserProfile {
  return demoQuickLogin(role);
}

export async function loginWithUsername(
  rawUsername: string,
  password: string
): Promise<UserProfile> {
  const username = normalizeUsername(rawUsername);
  if (!username || !password) {
    throw new Error('Please enter both your username and password.');
  }
  if (!isValidUsername(username)) {
    throw new Error('Username must use letters, numbers, or underscores only.');
  }

  if (!isFirebaseConfigured()) {
    return demoLogin(username, password);
  }

  try {
    const auth = getFirebaseAuth();
    const credential = await signInWithEmailAndPassword(
      auth,
      usernameToInternalEmail(username),
      password
    );
    const existing = await getUserProfile(credential.user.uid);
    if (existing) return existing;

    const fallbackProfile: UserProfile = {
      uid: credential.user.uid,
      username,
      fullName: credential.user.displayName || username,
      role: 'student',
      createdAt: Date.now(),
    };
    await setDoc(doc(getFirebaseDb(), 'users', credential.user.uid), fallbackProfile);
    return fallbackProfile;
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function registerUser(params: {
  fullName: string;
  username: string;
  phone: string;
  email: string;
  password: string;
}): Promise<UserProfile> {
  const fullName = params.fullName.trim();
  const username = normalizeUsername(params.username);
  const phone = params.phone.trim();
  const email = params.email.trim().toLowerCase();

  if (!fullName || !username || !phone || !email || !params.password) {
    throw new Error('All fields are required.');
  }
  if (!isValidPhone(phone)) {
    throw new Error('Please enter a valid phone number (7-15 digits).');
  }
  if (!isValidEmail(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!isValidUsername(username)) {
    throw new Error(
      'Username must be 3-24 characters using letters, numbers, or underscores only.'
    );
  }

  if (!isFirebaseConfigured()) {
    return demoRegister({
      fullName,
      username,
      phone,
      email,
      password: params.password,
    });
  }

  try {
    const auth = getFirebaseAuth();
    const credential = await createUserWithEmailAndPassword(
      auth,
      usernameToInternalEmail(username),
      params.password
    );

    const db = getFirebaseDb();
    const createdAt = Date.now();
    const profile: UserProfile = {
      uid: credential.user.uid,
      username,
      fullName,
      phone,
      email,
      role: 'student',
      createdAt,
    };

    try {
      // Reserve username atomically in `usernames/{username}` and write `users/{uid}`
      await runTransaction(db, async (tx) => {
        const usernameRef = doc(db, 'usernames', username);
        const usernameSnap = await tx.get(usernameRef);
        if (usernameSnap.exists()) {
          throw new Error('That username is already taken. Please choose another one.');
        }
        tx.set(usernameRef, {
          uid: credential.user.uid,
          createdAt,
        });
        tx.set(doc(db, 'users', credential.user.uid), profile);
      });
    } catch (txErr) {
      // Clean up orphaned Auth account if the atomic username claim failed
      await deleteUser(credential.user).catch(() => {});
      throw txErr;
    }

    await updateProfile(credential.user, { displayName: fullName });
    return profile;
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function logoutUser(): Promise<void> {
  if (!isFirebaseConfigured()) {
    demoLogout();
    return;
  }
  await signOut(getFirebaseAuth());
}

export function subscribeToAuthState(
  callback: (profile: UserProfile | null) => void
): () => void {
  if (!isFirebaseConfigured()) {
    callback(getDemoCurrentUser());
    return subscribeDemoStore(() => {
      callback(getDemoCurrentUser());
    });
  }

  const auth = getFirebaseAuth();
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null);
      return;
    }
    try {
      const profile = await getUserProfile(user.uid);
      if (profile) {
        callback(profile);
        return;
      }
      const emailPrefix = user.email?.split('@')[0] ?? 'student';
      callback({
        uid: user.uid,
        username: emailPrefix,
        fullName: user.displayName || emailPrefix,
        role: 'student',
        createdAt: Date.now(),
      });
    } catch {
      const emailPrefix = user.email?.split('@')[0] ?? 'student';
      callback({
        uid: user.uid,
        username: emailPrefix,
        fullName: user.displayName || emailPrefix,
        role: 'student',
        createdAt: Date.now(),
      });
    }
  });
}
