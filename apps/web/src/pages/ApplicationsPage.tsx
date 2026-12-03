import { useState } from 'react';
import ApplicationBoard from '../components/ApplicationBoard';
import ApplicationList from '../components/ApplicationList';
import ApplicationSubmitForm from '../components/ApplicationSubmitForm';
import type {
  Application,
  ApplicationStatus,
  CreateApplicationInput,
  UpdateApplicationInput,
} from '../types/application';

type StatusFilter = ApplicationStatus | 'all';

type ApplicationsPageProps = {
  applications: Application[];
  isLoading: boolean;
  hasError: boolean;
  onCreate: (input: CreateApplicationInput) => Promise<void>;
  onUpdate: (id: string, input: UpdateApplicationInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

const statusOptions: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

export default function ApplicationsPage({
  applications,
  isLoading,
  hasError,
  onCreate,
  onUpdate,
  onDelete,
}: ApplicationsPageProps) {
  const [editingApplication, setEditingApplication] =
    useState<Application | null>(null);
  const [mutationError, setMutationError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('all');
  const [view, setView] = useState<'list' | 'board'>('list');

  async function handleCreateApplication(input: CreateApplicationInput) {
    await onCreate(input);
  }

  async function handleUpdateApplication(input: CreateApplicationInput) {
    if (!editingApplication) {
      return;
    }

    await onUpdate(editingApplication.id, input);
    setEditingApplication(null);
  }

  async function handleStatusChange(
    application: Application,
    status: ApplicationStatus,
  ) {
    setMutationError('');

    try {
      await onUpdate(application.id, {
        company: application.company,
        position: application.position,
        status,
      });
    } catch {
      setMutationError('Unable to update application status.');
    }
  }

  async function handleDeleteApplication(id: string) {
    setMutationError('');

    try {
      await onDelete(id);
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

      <div aria-label="Application view" className="flex gap-2">
        <button
          type="button"
          aria-pressed={view === 'list'}
          className={`rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 ${view === 'list' ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
          onClick={() => setView('list')}
        >
          List
        </button>
        <button
          type="button"
          aria-pressed={view === 'board'}
          className={`rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 ${view === 'board' ? 'bg-slate-800 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
          onClick={() => setView('board')}
        >
          Board
        </button>
      </div>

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

      {view === 'list' ? (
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
      ) : (
        <ApplicationBoard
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
          onStatusChange={handleStatusChange}
        />
      )}
    </main>
  );
}
