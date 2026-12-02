import type { Application } from '../../types/application';
import ApplicationStatus from '../ApplicationStatus';

type ApplicationListProps = {
  applications: Application[];
  isLoading: boolean;
  hasError: boolean;
  emptyMessage?: string;
  onEdit: (application: Application) => void;
  onDelete: (id: string) => Promise<void>;
};

export default function ApplicationList({
  applications,
  isLoading,
  hasError,
  emptyMessage,
  onEdit,
  onDelete,
}: ApplicationListProps) {
  if (hasError) {
    return <p>Unable to load applications.</p>;
  }

  if (isLoading) {
    return <p>Loading applications...</p>;
  }

  if (applications.length === 0) {
    return <p>{emptyMessage ?? 'No applications found.'}</p>;
  }

  return (
    <section aria-label="Applications" className="space-y-3">
      {applications.map((application) => (
        <article
          key={application.id}
          className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4"
        >
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-900">
              {application.company}
            </h2>
            <p className="text-sm text-slate-600">{application.position}</p>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <ApplicationStatus status={application.status} />
            <button
              type="button"
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
              onClick={() => onEdit(application)}
            >
              Edit
            </button>
            <button
              type="button"
              className="rounded-md px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
              onClick={() => void onDelete(application.id)}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
