import { Compass, Search, Wrench } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatedLogo } from '../components/AnimatedLogo';
import { Button } from '../components/Button';
import { Loading } from '../components/Loading';
import { useAuth } from '../context/AuthContext';

export function Landing() {
  const navigate = useNavigate();
  const { user, authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/home', { replace: true });
    }
  }, [authLoading, navigate, user]);

  if (authLoading) {
    return (
      <div className="min-h-dvh bg-[#FAF5EA] flex items-center justify-center">
        <Loading message="Loading HAWALEINA..." />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#FAF5EA] flex flex-col justify-between px-4 py-10">
      <div className="max-w-3xl w-full mx-auto my-auto flex flex-col items-center text-center">
        <AnimatedLogo />

        <p className="mt-5 max-w-xl text-sm sm:text-base text-[#6B5B4B] leading-relaxed">
          Your university companion for finding lecture halls and offices in
          Arabic &amp; English, recovering lost belongings, and reporting campus
          maintenance issues.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-sm">
          <Link to="/login" className="w-full sm:w-auto flex-1">
            <Button fullWidth size="lg">
              Log In
            </Button>
          </Link>
          <Link to="/register" className="w-full sm:w-auto flex-1">
            <Button variant="secondary" fullWidth size="lg">
              Create Account
            </Button>
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full text-left">
          <div className="rounded-[16px] bg-[#EFE2CC]/75 border border-[#E3D3BC] p-4">
            <div className="w-9 h-9 rounded-xl bg-[#8B5E3C] text-white inline-flex items-center justify-center mb-2.5">
              <Compass size={18} />
            </div>
            <h3 className="m-0 text-sm font-bold text-[#4A3426]">
              FEIN Campus Guide
            </h3>
            <p className="m-0 mt-1 text-xs text-[#6B5B4B] leading-relaxed">
              Clear step-by-step Arabic &amp; English directions to any hall or
              office.
            </p>
          </div>

          <div className="rounded-[16px] bg-[#EFE2CC]/75 border border-[#E3D3BC] p-4">
            <div className="w-9 h-9 rounded-xl bg-[#C0703A] text-white inline-flex items-center justify-center mb-2.5">
              <Search size={18} />
            </div>
            <h3 className="m-0 text-sm font-bold text-[#4A3426]">
              Lost &amp; Found
            </h3>
            <p className="m-0 mt-1 text-xs text-[#6B5B4B] leading-relaxed">
              Post lost or found items with photos and message owners directly.
            </p>
          </div>

          <div className="rounded-[16px] bg-[#EFE2CC]/75 border border-[#E3D3BC] p-4">
            <div className="w-9 h-9 rounded-xl bg-[#4A3426] text-white inline-flex items-center justify-center mb-2.5">
              <Wrench size={18} />
            </div>
            <h3 className="m-0 text-sm font-bold text-[#4A3426]">
              Maintenance Reports
            </h3>
            <p className="m-0 mt-1 text-xs text-[#6B5B4B] leading-relaxed">
              Snap damaged facilities and track repair status in real time.
            </p>
          </div>
        </div>
      </div>

      <footer className="mt-10 text-center text-xs text-[#6B5B4B]">
        HAWALEINA — Everything Around Your Campus
      </footer>
    </div>
  );
}
