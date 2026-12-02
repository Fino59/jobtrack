import type { ApplicationStatus } from '../../types/application';

export type ApplicationStatusValue = ApplicationStatus;

type ApplicationStatusProps = {
  status: ApplicationStatus;
};

const statusDetails: Record<
  ApplicationStatus,
  { label: string; colorClasses: string }
> = {
  wishlist: {
    label: 'Wishlist',
    colorClasses: 'bg-slate-100 text-slate-800',
  },
  applied: {
    label: 'Applied',
    colorClasses: 'bg-blue-100 text-blue-800',
  },
  interviewing: {
    label: 'Interviewing',
    colorClasses: 'bg-amber-100 text-amber-900',
  },
  offer: {
    label: 'Offer',
    colorClasses: 'bg-emerald-100 text-emerald-800',
  },
  rejected: {
    label: 'Rejected',
    colorClasses: 'bg-rose-100 text-rose-800',
  },
};

export const applicationStatusOptions: Array<{
  value: ApplicationStatus;
  label: string;
}> = Object.entries(statusDetails).map(([value, details]) => ({
  value: value as ApplicationStatus,
  label: details.label,
}));

export default function ApplicationStatus({ status }: ApplicationStatusProps) {
  const { label, colorClasses } = statusDetails[status];

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full px-2.5 py-1 text-sm font-medium ${colorClasses}`}
    >
      {label}
    </span>
  );
}
