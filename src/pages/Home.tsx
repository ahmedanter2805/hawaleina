import { ArrowRight, Compass, PackageSearch, Shield, Wrench } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/Card';
import { useAuth } from '../context/AuthContext';
import { getFirstName } from '../utils/format';

const FEATURES = [
  {
    key: 'fein',
    title: 'FEIN (فين)',
    description: 'Find any room or location on campus with detailed directions.',
    icon: Compass,
    iconBg: 'bg-[#8B5E3C] text-white',
    path: '/fein',
  },
  {
    key: 'lost-found',
    title: 'Lost & Found',
    description: 'Find lost belongings or help others recover theirs.',
    icon: PackageSearch,
    iconBg: 'bg-[#C0703A] text-white',
    path: '/lost-found',
  },
  {
    key: 'maintenance',
    title: 'Maintenance Report',
    description: 'Report damaged facilities and track maintenance requests.',
    icon: Wrench,
    iconBg: 'bg-[#4A3426] text-white',
    path: '/maintenance',
  },
] as const;

export function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const firstName = getFirstName(user?.fullName ?? user?.username ?? 'Student');

  return (
    <div className="space-y-8">
      <section className="rounded-[20px] bg-[#EFE2CC] border border-[#E3D3BC] p-6 sm:p-8 shadow-sm">
        <p className="m-0 text-sm font-bold uppercase tracking-wider text-[#C0703A]">
          Campus Companion
        </p>
        <h1 className="m-0 mt-1 text-3xl sm:text-4xl font-extrabold text-[#4A3426]">
          Hello, {firstName}
        </h1>
        <p className="m-0 mt-2 max-w-2xl text-sm sm:text-base text-[#6B5B4B] leading-relaxed">
          Everything around your campus in one place — search rooms and offices
          in English &amp; Arabic, reconnect lost items, or report maintenance
          issues.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigate(item.path)}
              className="text-left group cursor-pointer bg-transparent border-none p-0"
            >
              <Card className="h-full flex flex-col justify-between transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_32px_rgba(74,52,38,0.12)] group-hover:border-[#8B5E3C]/40">
                <div>
                  <span
                    className={`w-13 h-13 rounded-2xl inline-flex items-center justify-center mb-4 ${item.iconBg}`}
                  >
                    <Icon size={25} />
                  </span>
                  <h2 className="m-0 text-xl font-extrabold text-[#4A3426]">
                    {item.title}
                  </h2>
                  <p className="m-0 mt-2 text-sm text-[#6B5B4B] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#EDE0CE] flex items-center justify-between text-sm font-bold text-[#8B5E3C]">
                  <span>Open</span>
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Card>
            </button>
          );
        })}
      </section>

      {user?.role === 'staff' ? (
        <section>
          <button
            type="button"
            onClick={() => navigate('/staff/maintenance')}
            className="w-full text-left group cursor-pointer bg-transparent border-none p-0"
          >
            <Card
              tone="sand"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all group-hover:border-[#8B5E3C]"
            >
              <div className="flex items-center gap-4">
                <span className="w-12 h-12 rounded-2xl bg-[#4A3426] text-[#FAF5EA] inline-flex items-center justify-center flex-shrink-0">
                  <Shield size={22} />
                </span>
                <div>
                  <h3 className="m-0 text-base font-extrabold text-[#4A3426]">
                    Staff Maintenance Dashboard
                  </h3>
                  <p className="m-0 mt-0.5 text-sm text-[#6B5B4B]">
                    View all incoming facility reports and update status
                    (Received → In Progress → Fixed).
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8B5E3C] flex-shrink-0">
                Manage Reports
                <ArrowRight size={16} />
              </span>
            </Card>
          </button>
        </section>
      ) : null}
    </div>
  );
}
