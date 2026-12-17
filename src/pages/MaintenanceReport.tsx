import { ListChecks, Shield, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { PhotoAndDescription } from '../components/PhotoAndDescription';
import { useAuth } from '../context/AuthContext';
import { createMaintenanceReport } from '../services/maintenance';

export function MaintenanceReport() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSubmit = async ({
    imageFile,
    description,
    location,
    onProgress,
  }: {
    imageFile: File;
    description: string;
    location: string;
    onProgress: (percent: number) => void;
  }) => {
    if (!user) {
      throw new Error('Please log in again before submitting a report.');
    }

    await createMaintenanceReport({
      imageFile,
      description,
      location,
      authorUid: user.uid,
      authorUsername: user.username,
      onProgress,
    });

    navigate('/success', {
      replace: true,
      state: {
        title: 'Your report has been submitted successfully!',
        subtitle:
          'Thank you for helping keep the campus safe and well-maintained. You can track its progress anytime in My Reports.',
        primaryLabel: 'View My Reports',
        primaryPath: '/my-reports',
        secondaryLabel: 'Back to Home',
        secondaryPath: '/home',
      },
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="m-0 text-2xl sm:text-3xl font-extrabold text-[#4A3426]">
            Maintenance Report
          </h1>
          <p className="m-0 mt-1 text-sm text-[#6B5B4B]">
            Report a damaged socket, light, door, chair, or water leak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/my-reports')}
          >
            <ListChecks size={16} />
            My Reports
          </Button>
          {user?.role === 'staff' ? (
            <Button
              size="sm"
              onClick={() => navigate('/staff/maintenance')}
            >
              <Shield size={16} />
              Staff Panel
            </Button>
          ) : null}
        </div>
      </div>

      <Card tone="sand" className="p-4 flex items-start gap-3">
        <ShieldCheck size={20} className="text-[#8B5E3C] flex-shrink-0 mt-0.5" />
        <p className="m-0 text-xs sm:text-sm text-[#4A3426] leading-relaxed">
          Maintenance reports are private — visible only to you in{' '}
          <strong>My Reports</strong> and to designated campus maintenance staff.
        </p>
      </Card>

      <PhotoAndDescription
        pickerTitle="Step 1: Upload Photo"
        pickerSubtitle="Upload or capture a clear photo showing the damaged facility."
        descriptionLabel="Step 2: Describe the problem (required)"
        descriptionPlaceholder="e.g. Broken electrical socket on the left wall near the projector..."
        showLocationField
        locationLabel="Location (building, floor, room) (optional)"
        locationPlaceholder="e.g. Building B, Floor 2, Hall 203"
        submitLabel="Submit Maintenance Report"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
