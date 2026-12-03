import { useEffect, useState } from 'react';
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from './data/applicationRepository';
import ApplicationsPage from './pages/ApplicationsPage';
import DashboardPage from './pages/DashboardPage';
import type {
  Application,
  CreateApplicationInput,
  UpdateApplicationInput,
} from './types/application';

type Page = 'dashboard' | 'applications';

export default function App() {
  const [page, setPage] = useState<Page>('dashboard');
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    void getApplications()
      .then(setApplications)
      .catch(() => setHasError(true))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleCreate(input: CreateApplicationInput) {
    const created = await createApplication(input);
    setApplications((current) => [...current, created]);
  }

  async function handleUpdate(id: string, input: UpdateApplicationInput) {
    const updated = await updateApplication(id, input);
    setApplications((current) => current.map((application) =>
      application.id === updated.id ? updated : application,
    ));
  }

  async function handleDelete(id: string) {
    await deleteApplication(id);
    setApplications((current) => current.filter((application) => application.id !== id));
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav aria-label="Primary navigation" className="border-b border-slate-200 bg-white px-8 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="text-lg font-semibold">JobTrack</span>
          <div className="flex gap-2">
            {(['dashboard', 'applications'] as const).map((destination) => (
              <button
                key={destination}
                type="button"
                aria-current={page === destination ? 'page' : undefined}
                className={`rounded-md px-3 py-2 text-sm font-medium capitalize focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 ${page === destination ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
                onClick={() => setPage(destination)}
              >
                {destination}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {page === 'dashboard' ? (
        <DashboardPage applications={applications} isLoading={isLoading} hasError={hasError} />
      ) : (
        <ApplicationsPage
          applications={applications}
          isLoading={isLoading}
          hasError={hasError}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
