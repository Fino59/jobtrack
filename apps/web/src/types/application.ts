export type ApplicationStatus =
  | 'wishlist'
  | 'applied'
  | 'interviewing'
  | 'offer'
  | 'rejected';

export type EmploymentType = 'clt' | 'pj' | 'freelance';

export type SalaryExpectation = {
  min: number | null;
  max: number | null;
};

export type Application = {
  id: string;
  company: string;
  companyWebsite: string | null;
  jobUrl: string | null;
  position: string;
  employmentType: EmploymentType | null;
  salaryExpectation: SalaryExpectation | null;
  status: ApplicationStatus;
  appliedAt: string | null;
  createdAt: string;
};

export type CreateApplicationInput = {
  company: string;
  position: string;
  companyWebsite?: string | null;
  jobUrl?: string | null;
  employmentType?: EmploymentType | null;
  salaryExpectation?: SalaryExpectation | null;
  appliedAt?: string | null;
  status?: ApplicationStatus;
};

export type UpdateApplicationInput = CreateApplicationInput;
