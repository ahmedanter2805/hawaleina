import {
  INTERNAL_EMAIL_DOMAIN,
  isSupabaseConfigured,
  SUPABASE_ENV,
} from '../config';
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
import { getSupabaseClient } from './supabase';

function usernameToInternalEmail(username: string): string {
  return `${normalizeUsername(username)}@${INTERNAL_EMAIL_DOMAIN}`;
}

export function mapAuthError(error: unknown): string {
  const err = error as { code?: string; message?: string };
  const msg = (err?.message ?? '').toLowerCase();

  if (
    msg.includes('invalid login credentials') ||
    msg.includes('invalid_credentials')
  ) {
    return 'Incorrect username or password. Please try again.';
  }
  if (msg.includes('already taken') || msg.includes('already registered')) {
    return 'That username is already taken. Please choose another one.';
  }
  if (msg.includes('password') && msg.includes('6')) {
    return 'Password must be at least 6 characters long.';
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return 'No internet connection. Please check your network and try again.';
  }
  if (msg.includes('rate limit') || msg.includes('too many')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (err?.message) {
    return err.message;
  }
  return 'Something went wrong while signing in. Please try again.';
}

function rowToUserProfile(
  row: Record<string, unknown>,
  fallbackUid: string
): UserProfile {
  const role: UserRole = row.role === 'staff' ? 'staff' : 'student';
  const createdAtRaw = row.created_at
    ? new Date(String(row.created_at)).getTime()
    : Date.now();
  return {
    uid: String(row.id ?? fallbackUid),
    username: String(row.username ?? 'user'),
    fullName: String(row.full_name ?? row.username ?? 'Campus User'),
    phone: row.phone ? String(row.phone) : undefined,
    email: row.email ? String(row.email) : undefined,
    role,
    createdAt: Number.isFinite(createdAtRaw) ? createdAtRaw : Date.now(),
  };
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  if (!isSupabaseConfigured()) {
    return getDemoUserByUid(uid);
  }
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, phone, email, role, created_at')
    .eq('id', uid)
    .maybeSingle();

  if (error || !data) return null;
  return rowToUserProfile(data as Record<string, unknown>, uid);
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

  if (!isSupabaseConfigured()) {
    return demoLogin(username, password);
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: usernameToInternalEmail(username),
      password,
    });
    if (error || !data.user) {
      throw error ?? new Error('Incorrect username or password. Please try again.');
    }

    const existing = await getUserProfile(data.user.id);
    if (existing) return existing;

    const fallbackFullName = String(
      data.user.user_metadata?.full_name || username
    );
    const { data: inserted, error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: data.user.id,
        username,
        full_name: fallbackFullName,
        role: 'student',
      })
      .select('id, username, full_name, phone, email, role, created_at')
      .single();

    if (!insertError && inserted) {
      return rowToUserProfile(inserted as Record<string, unknown>, data.user.id);
    }

    return {
      uid: data.user.id,
      username,
      fullName: fallbackFullName,
      role: 'student',
      createdAt: Date.now(),
    };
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
  if (params.password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  if (!isSupabaseConfigured()) {
    return demoRegister({
      fullName,
      username,
      phone,
      email,
      password: params.password,
    });
  }

  try {
    const response = await fetch(
      `${SUPABASE_ENV.url}/functions/v1/register-user`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ENV.publishableKey,
          Authorization: `Bearer ${SUPABASE_ENV.publishableKey}`,
        },
        body: JSON.stringify({
          fullName,
          username,
          phone,
          email,
          password: params.password,
        }),
      }
    );

    const body = (await response.json().catch(() => ({}))) as {
      error?: string;
      profile?: UserProfile;
    };

    if (!response.ok || !body.profile) {
      throw new Error(
        body.error || 'Could not create your account. Please try again.'
      );
    }

    const supabase = getSupabaseClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: usernameToInternalEmail(username),
      password: params.password,
    });

    if (signInError) {
      throw signInError;
    }

    return body.profile;
  } catch (error) {
    throw new Error(mapAuthError(error));
  }
}

export async function logoutUser(): Promise<void> {
  if (!isSupabaseConfigured()) {
    demoLogout();
    return;
  }
  const supabase = getSupabaseClient();
  await supabase.auth.signOut();
}

export function subscribeToAuthState(
  callback: (profile: UserProfile | null) => void
): () => void {
  if (!isSupabaseConfigured()) {
    callback(getDemoCurrentUser());
    return subscribeDemoStore(() => {
      callback(getDemoCurrentUser());
    });
  }

  const supabase = getSupabaseClient();
  let active = true;

  const resolveUser = async (
    user: {
      id: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    } | null
  ) => {
    if (!active) return;
    if (!user) {
      callback(null);
      return;
    }
    try {
      const profile = await getUserProfile(user.id);
      if (!active) return;
      if (profile) {
        callback(profile);
        return;
      }
      const emailPrefix = user.email?.split('@')[0] ?? 'student';
      callback({
        uid: user.id,
        username: String(user.user_metadata?.username || emailPrefix),
        fullName: String(user.user_metadata?.full_name || emailPrefix),
        role: 'student',
        createdAt: Date.now(),
      });
    } catch {
      if (!active) return;
      const emailPrefix = user.email?.split('@')[0] ?? 'student';
      callback({
        uid: user.id,
        username: String(user.user_metadata?.username || emailPrefix),
        fullName: String(user.user_metadata?.full_name || emailPrefix),
        role: 'student',
        createdAt: Date.now(),
      });
    }
  };

  void supabase.auth.getSession().then(({ data }) => {
    void resolveUser(data.session?.user ?? null);
  });

  const { data: authListener } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      setTimeout(() => {
        void resolveUser(session?.user ?? null);
      }, 0);
    }
  );

  return () => {
    active = false;
    authListener.subscription.unsubscribe();
  };
}
