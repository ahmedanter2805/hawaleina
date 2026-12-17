import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CloudOff,
  Inbox,
  MapPin,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import {
  REPORT_STATUS_META,
  ReportFilter,
  subscribeToAllReports,
  updateMaintenanceReportStatus,
} from '../services/maintenance';
import { MaintenanceReport, ReportStatus } from '../types';
import { formatRelativeTime } from '../utils/format';

const FILTERS: { key: ReportFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'received', label: 'Received' },
  { key: 'in_progress', label: 'In progress' },
  { key: 'fixed', label: 'Fixed' },
];

const STATUS_ACTIONS: { status: ReportStatus; label: string }[] = [
  { status: 'received', label: 'Received' },
  { status: 'in_progress', label: 'In progress' },
  { status: 'fixed', label: 'Fixed' },
];

export function StaffMaintenance() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<ReportFilter>('all');
  const [reports, setReports] = useState<MaintenanceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError('');
    const unsubscribe = subscribeToAllReports({
      statusFilter: filter,
      onUpdate: (items) => {
        setReports(items);
        setLoading(false);
      },
      onError: (msg) => {
        setError(msg);
        setLoading(false);
      },
    });

    return () => unsubscribe();
  }, [filter]);

  const handleStatusChange = async (
    reportId: string,
    nextStatus: ReportStatus
  ) => {
    try {
      setUpdatingId(reportId);
      await updateMaintenanceReportStatus(reportId, nextStatus);
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : 'Could not update status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate('/home')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B5B4B] hover:text-[#4A3426] bg-transparent border-none p-0 mb-2 cursor-pointer"
        >
          <ArrowLeft size={16} />
          Back to Home
        </button>
        <h1 className="m-0 text-2xl sm:text-3xl font-extrabold text-[#4A3426]">
          Staff Maintenance Dashboard
        </h1>
        <p className="m-0 mt-1 text-sm text-[#6B5B4B]">
          Review incoming campus maintenance reports and update repair status.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            className={`min-h-[38px] px-4 py-1.5 rounded-full text-sm font-bold border transition-colors cursor-pointer ${
              filter === item.key
                ? 'bg-[#8B5E3C] border-[#8B5E3C] text-white'
                : 'bg-white border-[#E3D3BC] text-[#6B5B4B] hover:bg-[#EFE2CC]/60'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loading message="Loading incoming reports..." />
      ) : error ? (
        <Card>
          <EmptyState
            icon={<CloudOff size={30} />}
            title="Could not load reports"
            subtitle={error}
          />
        </Card>
      ) : reports.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Wrench size={30} />}
            title="No reports in this view"
            subtitle="Switch filter tabs above to review other maintenance reports."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reports.map((item) => {
            const meta =
              REPORT_STATUS_META[item.status] ?? REPORT_STATUS_META.received;
            const isUpdating = updatingId === item.id;

            return (
              <Card key={item.id} className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                      style={{ backgroundColor: meta.bg, color: meta.text }}
                    >
                      {meta.label}
                    </span>
                    <span className="text-xs text-[#6B5B4B]">
                      {item.authorUsername ? `@${item.authorUsername} · ` : ''}
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>

                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt="Reported facility issue"
                      className="w-full h-48 object-cover rounded-xl bg-[#F6EDE0] border border-[#EDE0CE] mb-3 block"
                    />
                  ) : null}

                  <p className="m-0 mb-2 text-sm text-[#2E2118] leading-relaxed">
                    {item.description}
                  </p>

                  {item.location ? (
                    <div className="flex items-center gap-1.5 text-xs text-[#6B5B4B] mb-4">
                      <MapPin size={14} className="flex-shrink-0" />
                      <span>{item.location}</span>
                    </div>
                  ) : null}
                </div>

                <div className="border-t border-[#EDE0CE] pt-3 grid grid-cols-3 gap-2">
                  {STATUS_ACTIONS.map((action) => {
                    const active = item.status === action.status;
                    return (
                      <button
                        key={action.status}
                        type="button"
                        disabled={active || isUpdating}
                        onClick={() =>
                          handleStatusChange(item.id, action.status)
                        }
                        className={`min-h-[38px] px-2 rounded-full border text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors ${
                          active
                            ? 'bg-[#8B5E3C] border-[#8B5E3C] text-white cursor-default'
                            : 'bg-white border-[#E3D3BC] text-[#4A3426] hover:bg-[#EFE2CC] cursor-pointer'
                        } ${isUpdating && !active ? 'opacity-60' : ''}`}
                      >
                        {action.status === 'received' ? (
                          <Inbox size={13} />
                        ) : action.status === 'in_progress' ? (
                          <Clock size={13} />
                        ) : (
                          <CheckCircle2 size={13} />
                        )}
                        {action.label}
                      </button>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
