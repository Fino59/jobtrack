import { applicationStatusOptions } from '../ApplicationStatus';
import type { Application, ApplicationStatus } from '../../types/application';

type StatusDistributionProps = { applications: Application[] };

export default function StatusDistribution({ applications }: StatusDistributionProps) {
  return (
    <section aria-labelledby="status-distribution-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 id="status-distribution-heading" className="text-lg font-semibold">Applications by status</h2>
      <div className="mt-5 space-y-4">
        {applicationStatusOptions.map(({ value, label }) => {
          const count = applications.filter((application) => application.status === value).length;
          const percentage = applications.length === 0 ? 0 : (count / applications.length) * 100;

          return (
            <div key={value} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span>{label}</span>
                <span>{count}</span>
              </div>
              <div
                role="progressbar"
                aria-label={`${label} applications`}
                aria-valuemin={0}
                aria-valuemax={applications.length || 1}
                aria-valuenow={count}
                className="h-2 overflow-hidden rounded-full bg-slate-100"
              >
                <div className={`h-full ${statusBarColors[value]}`} style={{ width: `${percentage}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      {applications.length === 0 && <p className="mt-4 text-sm text-slate-600">No applications to distribute yet.</p>}
    </section>
  );
}

const statusBarColors: Record<ApplicationStatus, string> = {
  wishlist: 'bg-slate-400',
  applied: 'bg-blue-500',
  interviewing: 'bg-amber-500',
  offer: 'bg-emerald-500',
  rejected: 'bg-rose-500',
};
