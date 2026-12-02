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
  CreateApplicationInput,
} from '../types/application';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [editingApplication, setEditingApplication] =
    useState<Application | null>(null);
  const [mutationError, setMutationError] = useState('');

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

      <ApplicationList
        applications={applications}
        isLoading={isLoading}
        hasError={hasError}
        onEdit={setEditingApplication}
        onDelete={handleDeleteApplication}
      />
    </main>
  );
}
