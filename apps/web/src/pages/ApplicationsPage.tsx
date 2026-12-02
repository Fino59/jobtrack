import { useEffect, useState } from 'react';
import ApplicationList from '../components/ApplicationList';
import ApplicationSubmitForm from '../components/ApplicationSubmitForm';
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from '../data/applicationRepository';
import type {
  Application,
  ApplicationStatus,
  CreateApplicationInput,
} from '../types/application';

type StatusFilter = ApplicationStatus | 'all';

const statusOptions: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [editingApplication, setEditingApplication] =
    useState<Application | null>(null);
  const [mutationError, setMutationError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('all');

  useEffect(() => {
    async function loadApplications() {
      try {
        const loadedApplications = await getApplications();
        setApplications(loadedApplications);
      } catch {
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    }

    void loadApplications();
  }, []);

  async function handleCreateApplication(input: CreateApplicationInput) {
    const createdApplication = await createApplication(input);
    setApplications((currentApplications) => [
      ...currentApplications,
      createdApplication,
    ]);
  }

  async function handleUpdateApplication(input: CreateApplicationInput) {
    if (!editingApplication) {
      return;
    }

    const updatedApplication = await updateApplication(editingApplication.id, input);
    setApplications((currentApplications) =>
      currentApplications.map((application) =>
        application.id === updatedApplication.id
          ? updatedApplication
          : application,
      ),
    );
    setEditingApplication(null);
  }

  async function handleDeleteApplication(id: string) {
    setMutationError('');

    try {
      await deleteApplication(id);
      setApplications((currentApplications) =>
        currentApplications.filter((application) => application.id !== id),
      );
      setEditingApplication((currentApplication) =>
        currentApplication?.id === id ? null : currentApplication,
      );
    } catch {
      setMutationError('Unable to delete application.');
    }
  }

  function handleFormSubmit(input: CreateApplicationInput) {
    return editingApplication
      ? handleUpdateApplication(input)
      : handleCreateApplication(input);
  }

  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const visibleApplications = applications.filter((application) => {
    const matchesSearch =
      normalizedSearchQuery === '' ||
      application.company.toLowerCase().includes(normalizedSearchQuery) ||
      application.position.toLowerCase().includes(normalizedSearchQuery);
    const matchesStatus =
      selectedStatus === 'all' || application.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });
  const hasActiveFilters =
    normalizedSearchQuery !== '' || selectedStatus !== 'all';

  return (
    <main className="min-h-screen space-y-8 bg-slate-50 p-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold text-slate-900">Applications</h1>
        <p className="text-slate-600">
          Keep track of the jobs you want to pursue and the progress you make.
        </p>
      </header>

      <ApplicationSubmitForm
        editingApplication={editingApplication}
        onSubmit={handleFormSubmit}
        onCancel={() => setEditingApplication(null)}
      />

      {mutationError && <p role="alert">{mutationError}</p>}

      <section aria-label="Application filters" className="grid max-w-2xl gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="application-search" className="block text-sm font-medium text-slate-900">
            Search applications
          </label>
          <input
            id="application-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by company or position"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="application-status-filter" className="block text-sm font-medium text-slate-900">
            Filter by status
          </label>
          <select
            id="application-status-filter"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value as StatusFilter)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="w-fit rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
            onClick={() => {
              setSearchQuery('');
              setSelectedStatus('all');
            }}
          >
            Clear filters
          </button>
        )}
      </section>

      <ApplicationList
        applications={visibleApplications}
        isLoading={isLoading}
        hasError={hasError}
        emptyMessage={
          applications.length > 0 && hasActiveFilters
            ? 'No applications match the current filters.'
            : undefined
        }
        onEdit={setEditingApplication}
        onDelete={handleDeleteApplication}
      />
    </main>
  );
}
