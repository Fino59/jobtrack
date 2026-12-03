import ApplicationStatus from '../ApplicationStatus';
import type { Application } from '../../types/application';

type RecentApplicationsProps = { applications: Application[] };

export default function RecentApplications({ applications }: RecentApplicationsProps) {
  const recentApplications = [...applications]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 5);

  return (
    <section aria-labelledby="recent-applications-heading" className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 id="recent-applications-heading" className="text-lg font-semibold">Recent applications</h2>
      {recentApplications.length === 0 ? (
        <p className="mt-5 text-sm text-slate-600">No applications added yet.</p>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100">
          {recentApplications.map((application) => (
            <li key={application.id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <div>
                <p className="font-medium">{application.company}</p>
                <p className="text-sm text-slate-600">{application.position}</p>
              </div>
              <ApplicationStatus status={application.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
