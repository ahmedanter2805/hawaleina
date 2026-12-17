import { ArrowLeft, CloudOff, MapPin, PlusCircle, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { Loading } from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import {
  REPORT_STATUS_META,
  subscribeToMyReports,
} from '../services/maintenance';
import { MaintenanceReport } from '../types';
import { formatRelativeTime } from '../utils/format';

export function MyReports() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [reports, setReports] = useState<MaintenanceReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const unsubscribe = subscribeToMyReports({
      authorUid: user.uid,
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
  }, [user?.uid]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate('/maintenance')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B5B4B] hover:text-[#4A3426] bg-transparent border-none p-0 mb-2 cursor-pointer"
          >
            <ArrowLeft size={16} />
            Back to Maintenance
          </button>
          <h1 className="m-0 text-2xl sm:text-3xl font-extrabold text-[#4A3426]">
            My Reports
          </h1>
          <p className="m-0 mt-1 text-sm text-[#6B5B4B]">
            Track the status of your submitted maintenance requests.
          </p>
        </div>

        <Button onClick={() => navigate('/maintenance')}>
          <PlusCircle size={17} />
          New Report
        </Button>
      </div>

      {loading ? (
        <Loading message="Loading your reports..." />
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
            title="No reports yet"
            subtitle="When you report a damaged facility, it will appear here."
            actionLabel="Report an Issue"
            onAction={() => navigate('/maintenance')}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reports.map((item) => {
            const meta =
              REPORT_STATUS_META[item.status] ?? REPORT_STATUS_META.received;

            return (
              <Card key={item.id} className="p-4 flex gap-3.5">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt="Maintenance issue"
                    className="w-24 h-24 rounded-xl object-cover bg-[#F6EDE0] border border-[#EDE0CE] flex-shrink-0"
                  />
                ) : null}

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                      style={{ backgroundColor: meta.bg, color: meta.text }}
                    >
                      {meta.label}
                    </span>
                    <span className="text-xs text-[#6B5B4B]">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>

                  <p className="m-0 mb-2 text-sm text-[#2E2118] leading-snug">
                    {item.description}
                  </p>

                  {item.location ? (
                    <div className="flex items-center gap-1 text-xs text-[#6B5B4B]">
                      <MapPin size={13} className="flex-shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>
                  ) : null}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
