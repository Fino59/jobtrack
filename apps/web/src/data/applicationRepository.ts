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

function normalizeOptionalText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

function validateSalaryExpectation(
  salaryExpectation: SalaryExpectation | null,
): void {
  if (salaryExpectation === null) {
    return;
  }

  const { min, max } = salaryExpectation;
  const valuesAreFinite =
    (min === null || Number.isFinite(min)) &&
    (max === null || Number.isFinite(max));

  if (!valuesAreFinite || (min !== null && min < 0) || (max !== null && max < 0)) {
    throw new Error('Salary values must be finite non-negative numbers.');
  }

  if (min !== null && max !== null && min > max) {
    throw new Error('Minimum salary cannot be greater than maximum salary.');
  }
}

function normalizeAppliedAtInput(
  value: string | null | undefined,
): string | null | undefined {
  if (value === undefined || value === null) {
    return value;
  }

  return value.trim() === '' ? undefined : value;
}

export async function getApplications(): Promise<Application[]> {
  return applications.map(cloneApplication);
}

export async function createApplication(
  input: CreateApplicationInput,
): Promise<Application> {
  validateSalaryExpectation(input.salaryExpectation ?? null);
  const status = input.status ?? 'wishlist';
  const appliedAtInput = normalizeAppliedAtInput(input.appliedAt);
  const application: Application = {
    id: crypto.randomUUID(),
    company: input.company.trim(),
    companyWebsite: normalizeOptionalText(input.companyWebsite),
    jobUrl: normalizeOptionalText(input.jobUrl),
    position: input.position.trim(),
    employmentType: input.employmentType ?? null,
    salaryExpectation: cloneSalaryExpectation(input.salaryExpectation ?? null),
    status,
    appliedAt:
      status === 'wishlist'
        ? null
        : appliedAtInput ?? new Date().toISOString(),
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

  if (input.salaryExpectation !== undefined) {
    validateSalaryExpectation(input.salaryExpectation);
  }

  const status = input.status ?? application.status;
  const appliedAtInput = normalizeAppliedAtInput(input.appliedAt);
  let appliedAt = application.appliedAt;

  if (input.status !== undefined && input.status !== application.status) {
    if (status === 'wishlist') {
      appliedAt = null;
    } else if (application.status === 'wishlist' && isSubmittedStatus(status)) {
      appliedAt = appliedAtInput ?? new Date().toISOString();
    } else if (appliedAtInput !== undefined) {
      appliedAt = appliedAtInput;
    }
  } else if (status === 'wishlist') {
    appliedAt = null;
  } else if (appliedAtInput !== undefined) {
    appliedAt = appliedAtInput;
  }

  const updatedApplication: Application = {
    ...application,
    company: input.company.trim(),
    companyWebsite:
      input.companyWebsite === undefined
        ? application.companyWebsite
        : normalizeOptionalText(input.companyWebsite),
    jobUrl:
      input.jobUrl === undefined
        ? application.jobUrl
        : normalizeOptionalText(input.jobUrl),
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
