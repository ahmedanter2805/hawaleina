import { isSupabaseConfigured } from '../config';
import { MaintenanceReport, ReportStatus } from '../types';
import {
  addDemoReport,
  getDemoAllReports,
  getDemoMyReports,
  subscribeDemoStore,
  updateDemoReportStatus,
} from './demoStore';
import { compressAndUploadImage, compressImageToDataUrl } from './storage';
import { getSupabaseClient } from './supabase';

export type ReportFilter = 'all' | ReportStatus;

export const REPORT_STATUS_META: Record<
  ReportStatus,
  { label: string; bg: string; text: string }
> = {
  received: {
    label: 'Received',
    bg: '#EFE2CC',
    text: '#4A3426',
  },
  in_progress: {
    label: 'In progress',
    bg: '#FCEEE3',
    text: '#B55B24',
  },
  fixed: {
    label: 'Fixed',
    bg: '#E6F4EC',
    text: '#2E7D4F',
  },
};

function rowToReport(
  row: Record<string, unknown>,
  fallbackUid = ''
): MaintenanceReport {
  const rawStatus = row.status;
  const status: ReportStatus =
    rawStatus === 'in_progress' || rawStatus === 'fixed'
      ? rawStatus
      : 'received';
  const createdAtRaw = row.created_at
    ? new Date(String(row.created_at)).getTime()
    : Date.now();

  return {
    id: String(row.id ?? ''),
    imageUrl: String(row.image_url ?? ''),
    description: String(row.description ?? ''),
    location: String(row.location ?? ''),
    authorUid: String(row.author_uid ?? fallbackUid),
    authorUsername: row.author_username
      ? String(row.author_username)
      : undefined,
    createdAt: Number.isFinite(createdAtRaw) ? createdAtRaw : Date.now(),
    status,
  };
}

export async function createMaintenanceReport(params: {
  imageFile: File;
  description: string;
  location: string;
  authorUid: string;
  authorUsername?: string;
  onProgress?: (percent: number) => void;
}): Promise<string> {
  const description = params.description.trim();
  const location = params.location.trim();

  if (!params.imageFile) {
    throw new Error('Please attach a photo of the damaged facility.');
  }
  if (description.length < 10) {
    throw new Error('Please describe the problem in at least 10 characters.');
  }

  if (!isSupabaseConfigured()) {
    const dataUrl = await compressImageToDataUrl(
      params.imageFile,
      params.onProgress
    );
    return addDemoReport({
      imageUrl: dataUrl,
      description,
      location,
      authorUid: params.authorUid,
      authorUsername: params.authorUsername,
    });
  }

  const imageUrl = await compressAndUploadImage({
    file: params.imageFile,
    folder: 'reports',
    uid: params.authorUid,
    onProgress: params.onProgress,
  });

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('reports')
    .insert({
      image_url: imageUrl,
      description,
      location,
      author_uid: params.authorUid,
      author_username: params.authorUsername ?? null,
      status: 'received' as ReportStatus,
    })
    .select('id')
    .single();

  if (error || !data) {
    throw new Error('Unable to submit maintenance report. Please try again.');
  }

  return String(data.id);
}

export function subscribeToMyReports(params: {
  authorUid: string;
  onUpdate: (reports: MaintenanceReport[]) => void;
  onError: (message: string) => void;
}): () => void {
  const { authorUid, onUpdate, onError } = params;
  if (!isSupabaseConfigured()) {
    const emit = () => onUpdate(getDemoMyReports(authorUid));
    emit();
    return subscribeDemoStore(emit);
  }

  const supabase = getSupabaseClient();
  let active = true;

  const fetchMyReports = async () => {
    const { data, error } = await supabase
      .from('reports')
      .select(
        'id, image_url, description, location, author_uid, author_username, status, created_at'
      )
      .eq('author_uid', authorUid)
      .order('created_at', { ascending: false });

    if (!active) return;
    if (error) {
      onError('Unable to load your maintenance reports right now.');
      return;
    }

    onUpdate(
      (data ?? []).map((row) =>
        rowToReport(row as Record<string, unknown>, authorUid)
      )
    );
  };

  void fetchMyReports();

  const channel = supabase
    .channel(`my-reports-${authorUid}-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'reports',
        filter: `author_uid=eq.${authorUid}`,
      },
      () => {
        void fetchMyReports();
      }
    )
    .subscribe();

  return () => {
    active = false;
    void supabase.removeChannel(channel);
  };
}

export function subscribeToAllReports(params: {
  statusFilter: ReportFilter;
  onUpdate: (reports: MaintenanceReport[]) => void;
  onError: (message: string) => void;
}): () => void {
  const { statusFilter, onUpdate, onError } = params;
  if (!isSupabaseConfigured()) {
    const emit = () => onUpdate(getDemoAllReports(statusFilter));
    emit();
    return subscribeDemoStore(emit);
  }

  const supabase = getSupabaseClient();
  let active = true;

  const fetchAllReports = async () => {
    let query = supabase
      .from('reports')
      .select(
        'id, image_url, description, location, author_uid, author_username, status, created_at'
      )
      .order('created_at', { ascending: false });

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (!active) return;

    if (error) {
      onError(
        error.message?.toLowerCase().includes('permission')
          ? 'Only designated maintenance staff can view all reports.'
          : 'Unable to load maintenance reports right now.'
      );
      return;
    }

    onUpdate(
      (data ?? []).map((row) => rowToReport(row as Record<string, unknown>))
    );
  };

  void fetchAllReports();

  const channel = supabase
    .channel(`staff-reports-${statusFilter}-${Math.random().toString(36).slice(2, 8)}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'reports' },
      () => {
        void fetchAllReports();
      }
    )
    .subscribe();

  return () => {
    active = false;
    void supabase.removeChannel(channel);
  };
}

export async function updateMaintenanceReportStatus(
  reportId: string,
  status: ReportStatus
): Promise<void> {
  if (!isSupabaseConfigured()) {
    updateDemoReportStatus(reportId, status);
    return;
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('reports')
    .update({ status })
    .eq('id', reportId);

  if (error) {
    throw new Error('Unable to update report status right now.');
  }
}
