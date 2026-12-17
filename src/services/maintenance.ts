import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { isFirebaseConfigured } from '../config';
import { MaintenanceReport, ReportStatus } from '../types';
import {
  addDemoReport,
  getDemoAllReports,
  getDemoMyReports,
  subscribeDemoStore,
  updateDemoReportStatus,
} from './demoStore';
import { getFirebaseDb } from './firebase';
import { compressAndUploadImage, compressImageToDataUrl } from './storage';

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

function docToReport(
  id: string,
  data: Record<string, unknown>,
  fallbackUid = ''
): MaintenanceReport {
  const rawStatus = data.status;
  const status: ReportStatus =
    rawStatus === 'in_progress' || rawStatus === 'fixed'
      ? rawStatus
      : 'received';

  return {
    id,
    imageUrl: String(data.imageUrl ?? ''),
    description: String(data.description ?? ''),
    location: String(data.location ?? ''),
    authorUid: String(data.authorUid ?? fallbackUid),
    authorUsername: data.authorUsername
      ? String(data.authorUsername)
      : undefined,
    createdAt: Number(data.createdAt ?? Date.now()),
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

  if (!isFirebaseConfigured()) {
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

  const db = getFirebaseDb();
  const docRef = await addDoc(collection(db, 'reports'), {
    imageUrl,
    description,
    location,
    authorUid: params.authorUid,
    ...(params.authorUsername ? { authorUsername: params.authorUsername } : {}),
    createdAt: Date.now(),
    status: 'received' as ReportStatus,
  });

  return docRef.id;
}

export function subscribeToMyReports(params: {
  authorUid: string;
  onUpdate: (reports: MaintenanceReport[]) => void;
  onError: (message: string) => void;
}): () => void {
  const { authorUid, onUpdate, onError } = params;
  if (!isFirebaseConfigured()) {
    const emit = () => onUpdate(getDemoMyReports(authorUid));
    emit();
    return subscribeDemoStore(emit);
  }

  const db = getFirebaseDb();
  const q = query(
    collection(db, 'reports'),
    where('authorUid', '==', authorUid),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        docToReport(d.id, d.data() as Record<string, unknown>, authorUid)
      );
      onUpdate(items);
    },
    () => {
      onError('Unable to load your maintenance reports right now.');
    }
  );
}

export function subscribeToAllReports(params: {
  statusFilter: ReportFilter;
  onUpdate: (reports: MaintenanceReport[]) => void;
  onError: (message: string) => void;
}): () => void {
  const { statusFilter, onUpdate, onError } = params;
  if (!isFirebaseConfigured()) {
    const emit = () => onUpdate(getDemoAllReports(statusFilter));
    emit();
    return subscribeDemoStore(emit);
  }

  const db = getFirebaseDb();
  const reportsRef = collection(db, 'reports');
  const q =
    statusFilter === 'all'
      ? query(reportsRef, orderBy('createdAt', 'desc'))
      : query(
          reportsRef,
          where('status', '==', statusFilter),
          orderBy('createdAt', 'desc')
        );

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        docToReport(d.id, d.data() as Record<string, unknown>)
      );
      onUpdate(items);
    },
    (err) => {
      onError(
        err.message?.includes('permission')
          ? 'Only designated maintenance staff can view all reports.'
          : 'Unable to load maintenance reports right now.'
      );
    }
  );
}

export async function updateMaintenanceReportStatus(
  reportId: string,
  status: ReportStatus
): Promise<void> {
  if (!isFirebaseConfigured()) {
    updateDemoReportStatus(reportId, status);
    return;
  }

  const db = getFirebaseDb();
  await updateDoc(doc(db, 'reports', reportId), { status });
}
