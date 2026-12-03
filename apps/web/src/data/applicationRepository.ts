import type {
  Application,
  ApplicationStatus,
  CreateApplicationInput,
  SalaryExpectation,
  UpdateApplicationInput,
} from '../types/application';

const submittedStatuses: ApplicationStatus[] = [
  'applied',
  'interviewing',
  'offer',
  'rejected',
];

let applications: Application[] = [
  {
    id: 'application-1',
    company: 'Northstar Analytics',
    companyWebsite: null,
    jobUrl: null,
    position: 'Frontend Engineer',
    employmentType: null,
    salaryExpectation: null,
    status: 'applied',
    appliedAt: null,
    createdAt: '2026-11-28T09:00:00.000Z',
  },
  {
    id: 'application-2',
    company: 'Greenfield Labs',
    companyWebsite: null,
    jobUrl: null,
    position: 'Product Designer',
    employmentType: null,
    salaryExpectation: null,
    status: 'interviewing',
    appliedAt: null,
    createdAt: '2026-11-30T09:00:00.000Z',
  },
  {
    id: 'application-3',
    company: 'Summit Cloud',
    companyWebsite: null,
    jobUrl: null,
    position: 'Backend Developer',
    employmentType: null,
    salaryExpectation: null,
    status: 'rejected',
    appliedAt: null,
    createdAt: '2026-11-29T09:00:00.000Z',
  },
];

function cloneSalaryExpectation(
  salaryExpectation: SalaryExpectation | null,
): SalaryExpectation | null {
  return salaryExpectation ? { ...salaryExpectation } : null;
}

function cloneApplication(application: Application): Application {
  return {
    ...application,
    salaryExpectation: cloneSalaryExpectation(application.salaryExpectation),
  };
}

function isSubmittedStatus(status: ApplicationStatus): boolean {
  return submittedStatuses.includes(status);
}

export async function getApplications(): Promise<Application[]> {
  return applications.map(cloneApplication);
}

export async function createApplication(
  input: CreateApplicationInput,
): Promise<Application> {
  const status = input.status ?? 'wishlist';
  const application: Application = {
    id: crypto.randomUUID(),
    company: input.company.trim(),
    companyWebsite: input.companyWebsite?.trim() ?? null,
    jobUrl: input.jobUrl?.trim() ?? null,
    position: input.position.trim(),
    employmentType: input.employmentType ?? null,
    salaryExpectation: cloneSalaryExpectation(input.salaryExpectation ?? null),
    status,
    appliedAt:
      status === 'wishlist'
        ? null
        : input.appliedAt !== undefined
          ? input.appliedAt
          : new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  applications = [...applications, application];

  return cloneApplication(application);
}

export async function updateApplication(
  id: string,
  input: UpdateApplicationInput,
): Promise<Application> {
  const application = applications.find((current) => current.id === id);

  if (!application) {
    throw new Error('Application not found.');
  }

  const status = input.status ?? application.status;
  let appliedAt = application.appliedAt;

  if (input.status !== undefined && input.status !== application.status) {
    if (status === 'wishlist') {
      appliedAt = null;
    } else if (
      application.status === 'wishlist' &&
      isSubmittedStatus(status)
    ) {
      appliedAt = new Date().toISOString();
    }
  } else if (status === 'wishlist') {
    appliedAt = null;
  } else if (input.appliedAt !== undefined) {
    appliedAt = input.appliedAt;
  }

  const updatedApplication: Application = {
    ...application,
    company: input.company.trim(),
    companyWebsite:
      input.companyWebsite === undefined
        ? application.companyWebsite
        : input.companyWebsite?.trim() ?? null,
    jobUrl:
      input.jobUrl === undefined
        ? application.jobUrl
        : input.jobUrl?.trim() ?? null,
    position: input.position.trim(),
    employmentType:
      input.employmentType === undefined
        ? application.employmentType
        : input.employmentType,
    salaryExpectation:
      input.salaryExpectation === undefined
        ? cloneSalaryExpectation(application.salaryExpectation)
        : cloneSalaryExpectation(input.salaryExpectation),
    status,
    appliedAt,
  };

  applications = applications.map((current) =>
    current.id === id ? updatedApplication : current,
  );

  return cloneApplication(updatedApplication);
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
