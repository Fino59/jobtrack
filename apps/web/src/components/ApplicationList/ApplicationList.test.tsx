import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ApplicationList from '.';
import type { Application } from '../../types/application';

const applications: Application[] = [
  {
    id: 'app-001',
    company: 'OpenAI',
    companyWebsite: null,
    jobUrl: null,
    position: 'Frontend Developer',
    employmentType: null,
    salaryExpectation: null,
    status: 'applied',
    appliedAt: null,
    createdAt: '2026-11-28T09:00:00.000Z',
  },
  {
    id: 'app-002',
    company: 'GitHub',
    companyWebsite: null,
    jobUrl: null,
    position: 'Software Engineer',
    employmentType: null,
    salaryExpectation: null,
    status: 'interviewing',
    appliedAt: null,
    createdAt: '2026-11-30T09:00:00.000Z',
  },
];

const defaultProps = {
  applications,
  isLoading: false,
  hasError: false,
  onEdit: jest.fn(),
  onDelete: jest.fn().mockResolvedValue(undefined),
};

test('shows loading state while applications are loading', () => {
  render(
    <ApplicationList
      {...defaultProps}
      applications={[]}
      isLoading
    />,
  );

  expect(screen.getByText('Loading applications...')).toBeInTheDocument();
});

test('shows error state when applications cannot be loaded', () => {
  render(
    <ApplicationList
      {...defaultProps}
      applications={[]}
      hasError
    />,
  );

  expect(screen.getByText('Unable to load applications.')).toBeInTheDocument();
});

test('shows empty state when there are no applications', () => {
  render(
    <ApplicationList
      {...defaultProps}
      applications={[]}
    />,
  );

  expect(screen.getByText('No applications found.')).toBeInTheDocument();
});

test('renders multiple applications with their company, position, and status', () => {
  render(<ApplicationList {...defaultProps} />);

  expect(screen.getByText('OpenAI')).toBeInTheDocument();
  expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
  expect(screen.getByText('Applied')).toBeInTheDocument();
  expect(screen.getByText('GitHub')).toBeInTheDocument();
  expect(screen.getByText('Software Engineer')).toBeInTheDocument();
  expect(screen.getByText('Interviewing')).toBeInTheDocument();
});

test('calls onEdit with the selected application', async () => {
  const user = userEvent.setup();
  const onEdit = jest.fn();

  render(<ApplicationList {...defaultProps} onEdit={onEdit} />);

  await user.click(screen.getAllByRole('button', { name: 'Edit' })[0]!);

  expect(onEdit).toHaveBeenCalledWith(applications[0]);
});

test('calls onDelete with the selected application ID', async () => {
  const user = userEvent.setup();
  const onDelete = jest.fn().mockResolvedValue(undefined);

  render(<ApplicationList {...defaultProps} onDelete={onDelete} />);

  await user.click(screen.getAllByRole('button', { name: 'Delete' })[1]!);

  expect(onDelete).toHaveBeenCalledWith('app-002');
});
