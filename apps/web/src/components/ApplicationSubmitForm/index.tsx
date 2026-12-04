import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import type {
  Application,
  CreateApplicationInput,
  EmploymentType,
} from '../../types/application';

export type ApplicationSubmitFormProps = {
  onSubmit: (application: CreateApplicationInput) => Promise<void>;
  editingApplication?: Application | null;
  isSubmitting: boolean;
  onSubmittingChange: (isSubmitting: boolean) => void;
  onCancel?: () => void;
};

const inputClasses =
  'w-full rounded-md border border-slate-300 px-3 py-2 text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800';

const buttonClasses =
  'rounded-md bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800 disabled:cursor-not-allowed disabled:opacity-60';

export default function ApplicationSubmitForm({
  onSubmit,
  editingApplication = null,
  isSubmitting,
  onSubmittingChange,
  onCancel,
}: ApplicationSubmitFormProps) {
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [employmentType, setEmploymentType] = useState<EmploymentType | ''>('');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [appliedAt, setAppliedAt] = useState('');
  const [status, setStatus] = useState<Application['status']>('wishlist');
  const [message, setMessage] = useState('');
  const [validationMessage, setValidationMessage] = useState('');
  const [hasError, setHasError] = useState(false);
  const isMounted = useRef(true);
  const isEditing = editingApplication !== null;
  const salaryErrorId = 'submit-salary-error';

  useEffect(() => {
    isMounted.current = true;

    return () => {
      isMounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (editingApplication) {
      setCompany(editingApplication.company);
      setPosition(editingApplication.position);
      setCompanyWebsite(editingApplication.companyWebsite ?? '');
      setJobUrl(editingApplication.jobUrl ?? '');
      setEmploymentType(editingApplication.employmentType ?? '');
      setSalaryMin(editingApplication.salaryExpectation?.min?.toString() ?? '');
      setSalaryMax(editingApplication.salaryExpectation?.max?.toString() ?? '');
      setAppliedAt(toDateInputValue(editingApplication.appliedAt));
      setStatus(editingApplication.status);
    } else {
      setCompany('');
      setPosition('');
      setCompanyWebsite('');
      setJobUrl('');
      setEmploymentType('');
      setSalaryMin('');
      setSalaryMax('');
      setAppliedAt('');
      setStatus('wishlist');
    }
    setMessage('');
    setValidationMessage('');
    setHasError(false);
  }, [editingApplication]);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setValidationMessage('');
    setHasError(false);

    const min = parseSalary(salaryMin);
    const max = parseSalary(salaryMax);

    if (min === 'invalid' || max === 'invalid') {
      setValidationMessage('Salary values must be valid non-negative numbers.');
      return;
    }

    if (min !== null && max !== null && min > max) {
      setValidationMessage('Minimum salary cannot be greater than maximum salary.');
      return;
    }

    onSubmittingChange(true);

    try {
      await onSubmit({
        company: company.trim(),
        position: position.trim(),
        companyWebsite: normalizeOptionalText(companyWebsite),
        jobUrl: normalizeOptionalText(jobUrl),
        employmentType: employmentType || null,
        salaryExpectation:
          min === null && max === null ? null : { min, max },
        appliedAt: status === 'wishlist' ? null : toIsoDate(appliedAt),
        status,
      });
      if (!isMounted.current) {
        return;
      }
      setMessage(
        isEditing
          ? 'Application updated successfully!'
          : 'Application submitted successfully!',
      );
    } catch {
      if (!isMounted.current) {
        return;
      }
      setMessage('Unable to submit application.');
      setHasError(true);
    } finally {
      if (isMounted.current) {
        onSubmittingChange(false);
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <div className="space-y-1">
        <label htmlFor="submit-company" className="block text-sm font-medium text-slate-900">
          Company Name
        </label>
        <input
          id="submit-company"
          name="company"
          type="text"
          required
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          className={inputClasses}
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="submit-company-website" className="block text-sm font-medium text-slate-900">
          Company Website
        </label>
        <input id="submit-company-website" name="companyWebsite" type="url" value={companyWebsite} onChange={(event) => setCompanyWebsite(event.target.value)} className={inputClasses} />
      </div>

      <div className="space-y-1">
        <label htmlFor="submit-job-url" className="block text-sm font-medium text-slate-900">
          Job Listing URL
        </label>
        <input id="submit-job-url" name="jobUrl" type="url" value={jobUrl} onChange={(event) => setJobUrl(event.target.value)} className={inputClasses} />
      </div>

      <div className="space-y-1">
        <label htmlFor="submit-employment-type" className="block text-sm font-medium text-slate-900">
          Employment Type
        </label>
        <select id="submit-employment-type" name="employmentType" value={employmentType} onChange={(event) => setEmploymentType(event.target.value as EmploymentType | '')} className={inputClasses}>
          <option value="">Not specified</option>
          <option value="clt">CLT</option>
          <option value="pj">PJ</option>
          <option value="freelance">Freelance</option>
        </select>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-900">Desired Salary (BRL)</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="submit-salary-min" className="block text-sm text-slate-700">Minimum</label>
            <input id="submit-salary-min" name="salaryMin" type="number" step="0.01" value={salaryMin} onChange={(event) => setSalaryMin(event.target.value)} aria-describedby={validationMessage ? salaryErrorId : undefined} className={inputClasses} />
          </div>
          <div className="space-y-1">
            <label htmlFor="submit-salary-max" className="block text-sm text-slate-700">Maximum</label>
            <input id="submit-salary-max" name="salaryMax" type="number" step="0.01" value={salaryMax} onChange={(event) => setSalaryMax(event.target.value)} aria-describedby={validationMessage ? salaryErrorId : undefined} className={inputClasses} />
          </div>
        </div>
      </fieldset>

      {status !== 'wishlist' && (
        <div className="space-y-1">
          <label htmlFor="submit-application-date" className="block text-sm font-medium text-slate-900">
            Application Date
          </label>
          <input id="submit-application-date" name="appliedAt" type="date" value={appliedAt} onChange={(event) => setAppliedAt(event.target.value)} className={inputClasses} />
        </div>
      )}

      <div className="space-y-1">
        <label htmlFor="submit-status" className="block text-sm font-medium text-slate-900">Status</label>
        <select id="submit-status" name="status" value={status} onChange={(event) => {
          const nextStatus = event.target.value as Application['status'];
          setStatus(nextStatus);
          if (nextStatus === 'wishlist') {
            setAppliedAt('');
          }
        }} className={inputClasses}>
          <option value="wishlist">Wishlist</option>
          <option value="applied">Applied</option>
          <option value="interviewing">Interviewing</option>
          <option value="offer">Offer</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="space-y-1">
        <label htmlFor="submit-position" className="block text-sm font-medium text-slate-900">
          Position
        </label>
        <input
          id="submit-position"
          name="position"
          type="text"
          required
          value={position}
          onChange={(event) => setPosition(event.target.value)}
          className={inputClasses}
        />
      </div>

      <button type="submit" disabled={isSubmitting} className={buttonClasses}>
        {isSubmitting
          ? 'Saving...'
          : 'Save Application'}
      </button>

      {onCancel && (
        <button
          type="button"
          className="ml-2 rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
      )}

      {message && (
        <p
          role={hasError ? 'alert' : 'status'}
          className={`text-sm font-medium ${hasError ? 'text-red-700' : 'text-emerald-700'}`}
        >
          {message}
        </p>
      )}
      {validationMessage && (
        <p id={salaryErrorId} role="alert" className="text-sm font-medium text-red-700">
          {validationMessage}
        </p>
      )}
    </form>
  );
}

function normalizeOptionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
}

function parseSalary(value: string): number | null | 'invalid' {
  if (value.trim() === '') {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 'invalid';
}

function toDateInputValue(value: string | null): string {
  if (!value) {
    return '';
  }

  const date = new Date(value);
  const pad = (part: number) => part.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function toIsoDate(value: string): string | null {
  if (!value) {
    return null;
  }

  const [yearValue, monthValue, dayValue] = value.split('-');

  if (yearValue === undefined || monthValue === undefined || dayValue === undefined) {
    return null;
  }

  const year = Number(yearValue);
  const month = Number(monthValue);
  const day = Number(dayValue);
  return new Date(year, month - 1, day).toISOString();
}
