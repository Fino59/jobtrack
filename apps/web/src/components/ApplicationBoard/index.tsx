import type { Application, ApplicationStatus } from '../../types/application';
import ApplicationStatusBadge from '../ApplicationStatus';
import { applicationStatusOptions } from '../ApplicationStatus';

type ApplicationBoardProps = {
  applications: Application[];
  isLoading: boolean;
  hasError: boolean;
  emptyMessage?: string;
  onEdit: (application: Application) => void;
  onDelete: (id: string) => Promise<void>;
  onStatusChange: (
    application: Application,
    status: ApplicationStatus,
  ) => Promise<void>;
};

export default function ApplicationBoard({
  applications,
  isLoading,
  hasError,
  emptyMessage,
  onEdit,
  onDelete,
  onStatusChange,
}: ApplicationBoardProps) {
  if (hasError) {
    return <p>Unable to load applications.</p>;
  }

  if (isLoading) {
    return <p>Loading applications...</p>;
  }

  return (
    <section aria-label="Application board" className="space-y-3">
      {applications.length === 0 && emptyMessage && (
        <p role="status">{emptyMessage}</p>
      )}

      <div className="overflow-x-auto pb-2">
        <div className="grid min-w-[70rem] grid-cols-5 gap-4">
          {applicationStatusOptions.map((column) => {
            const columnApplications = applications.filter(
              (application) => application.status === column.value,
            );

            return (
              <section
                key={column.value}
                aria-label={`${column.label} applications`}
                className="min-h-64 rounded-lg bg-slate-100 p-3"
              >
                <h2 className="mb-3 font-semibold text-slate-900">
                  {column.label}
                  <span className="ml-2 text-sm font-normal text-slate-600">
                    ({columnApplications.length})
                  </span>
                </h2>

                <div className="space-y-3">
                  {columnApplications.map((application) => (
                    <article
                      key={application.id}
                      className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="space-y-1">
                        <h3 className="font-semibold text-slate-900">
                          {application.company}
                        </h3>
                        <p className="text-sm text-slate-600">
                          {application.position}
                        </p>
                      </div>

                      <ApplicationStatusBadge status={application.status} />

                      <label
                        htmlFor={`application-status-${application.id}`}
                        className="block text-sm font-medium text-slate-900"
                      >
                        Change status for {application.company}
                      </label>
                      <select
                        id={`application-status-${application.id}`}
                        aria-label={`Change status for ${application.company}`}
                        value={application.status}
                        onChange={(event) =>
                          void onStatusChange(
                            application,
                            event.target.value as ApplicationStatus,
                          )
                        }
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
                      >
                        {applicationStatusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>

                      <div className="flex flex-wrap gap-2">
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
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
