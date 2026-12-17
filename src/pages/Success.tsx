import { Check } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { SuccessPageState } from '../types';

export function Success() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {
    title: 'Your report has been submitted successfully!',
    subtitle: 'Your submission was saved successfully.',
    primaryLabel: 'Back to Home',
    primaryPath: '/home',
  }) as SuccessPageState;

  return (
    <div className="max-w-md mx-auto py-10">
      <Card className="p-8 flex flex-col items-center text-center">
        <div className="w-20 h-20 rounded-full bg-[#E6F4EC] text-[#2E7D4F] inline-flex items-center justify-center mb-5">
          <Check size={40} strokeWidth={2.8} />
        </div>

        <h1 className="m-0 mb-2 text-2xl font-extrabold text-[#4A3426]">
          {state.title}
        </h1>
        <p className="m-0 mb-6 text-sm text-[#6B5B4B] leading-relaxed">
          {state.subtitle}
        </p>

        <div className="w-full space-y-2.5">
          <Button
            onClick={() => navigate(state.primaryPath, { replace: true })}
            fullWidth
            size="lg"
          >
            {state.primaryLabel}
          </Button>

          {state.secondaryLabel && state.secondaryPath ? (
            <Button
              variant="outline"
              onClick={() => navigate(state.secondaryPath!, { replace: true })}
              fullWidth
              size="lg"
            >
              {state.secondaryLabel}
            </Button>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
