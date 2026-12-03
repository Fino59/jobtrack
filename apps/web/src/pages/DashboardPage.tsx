import RecentApplications from '../components/RecentApplications';
import StatusDistribution from '../components/StatusDistribution';
import type { Application, ApplicationStatus as ApplicationStatusValue } from '../types/application';

type DashboardPageProps = {
  applications: Application[];
  isLoading: boolean;
  hasError: boolean;
};

const metricStatuses: ApplicationStatusValue[] = ['wishlist', 'applied', 'interviewing', 'offer', 'rejected'];

export default function DashboardPage({ applications, isLoading, hasError }: DashboardPageProps) {
  if (hasError) return <main className="mx-auto max-w-6xl p-8"><p>Unable to load applications.</p></main>;
  if (isLoading) return <main className="mx-auto max-w-6xl p-8"><p>Loading dashboard...</p></main>;

  const counts = Object.fromEntries(
    metricStatuses.map((status) => [status, applications.filter((application) => application.status === status).length]),
  ) as Record<ApplicationStatusValue, number>;
  const submitted = applications.length - counts.wishlist;
  const responses = counts.interviewing + counts.offer + counts.rejected;
  const responseRate = submitted === 0 ? 0 : Math.round((responses / submitted) * 100);

  const metrics = [
    ['Total Applications', applications.length],
    ['Wishlist', counts.wishlist],
    ['Applied', counts.applied],
    ['Interviewing', counts.interviewing],
    ['Offers', counts.offer],
    ['Rejected', counts.rejected],
    ['Response Rate', `${responseRate}%`],
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-8 p-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">Dashboard</h1>
        <p className="text-slate-600">A quick overview of your job application activity.</p>
      </header>

      <section aria-label="Application metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(([label, value]) => (
          <article key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-600">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <StatusDistribution applications={applications} />
        <RecentApplications applications={applications} />
      </div>
    </main>
  );
}
