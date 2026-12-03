import type {
  Application,
  CreateApplicationInput,
  UpdateApplicationInput,
} from '../types/application';

let applications: Application[] = [
  {
    id: 'application-1',
    company: 'Northstar Analytics',
    position: 'Frontend Engineer',
    status: 'applied',
    createdAt: '2026-11-28T09:00:00.000Z',
  },
  {
    id: 'application-2',
    company: 'Greenfield Labs',
    position: 'Product Designer',
    status: 'interviewing',
    createdAt: '2026-11-30T09:00:00.000Z',
  },
  {
    id: 'application-3',
    company: 'Summit Cloud',
    position: 'Backend Developer',
    status: 'rejected',
    createdAt: '2026-11-29T09:00:00.000Z',
  },
];

export async function getApplications(): Promise<Application[]> {
  return applications.map((application) => ({ ...application }));
}

export async function createApplication(
  input: CreateApplicationInput,
): Promise<Application> {
  const application: Application = {
    id: crypto.randomUUID(),
    company: input.company.trim(),
    position: input.position.trim(),
    status: 'wishlist',
    createdAt: new Date().toISOString(),
  };

  applications = [...applications, application];

  return { ...application };
}

export async function updateApplication(
  id: string,
  input: UpdateApplicationInput,
): Promise<Application> {
  const application = applications.find((current) => current.id === id);

  if (!application) {
    throw new Error('Application not found.');
  }

  const updatedApplication: Application = {
    ...application,
    company: input.company.trim(),
    position: input.position.trim(),
    status: input.status ?? application.status,
  };

  applications = applications.map((current) =>
    current.id === id ? updatedApplication : current,
  );

  return { ...updatedApplication };
}

export async function deleteApplication(id: string): Promise<void> {
  const applicationExists = applications.some(
    (application) => application.id === id,
  );

  if (!applicationExists) {
    throw new Error('Application not found.');
  }

  applications = applications.filter((application) => application.id !== id);
}
