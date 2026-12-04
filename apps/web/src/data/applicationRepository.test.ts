import {
  createApplication,
  deleteApplication,
  updateApplication,
} from './applicationRepository';

const fixedDate = '2026-12-01T10:00:00.000Z';

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(fixedDate));
});

afterEach(() => {
  jest.useRealTimers();
});

async function removeApplication(id: string) {
  await deleteApplication(id);
}

test('creates an application with default values', async () => {
  const application = await createApplication({
    company: '  Example  ',
    position: '  Developer  ',
  });

  expect(application).toMatchObject({
    company: 'Example',
    position: 'Developer',
    companyWebsite: null,
    jobUrl: null,
    employmentType: null,
    salaryExpectation: null,
    status: 'wishlist',
    appliedAt: null,
    createdAt: fixedDate,
  });

  await removeApplication(application.id);
});

test('creates directly with a submitted status and assigns a date when omitted', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
  });

  expect(application).toMatchObject({ status: 'applied', appliedAt: fixedDate });

  await removeApplication(application.id);
});

test('preserves an explicitly supplied application date on creation', async () => {
  const appliedAt = '2026-11-15T08:30:00.000Z';
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
    appliedAt,
  });

  expect(application.appliedAt).toBe(appliedAt);

  await removeApplication(application.id);
});

test.each(['', '   '])('uses the current date when create date is blank: %j', async (appliedAt) => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
    appliedAt,
  });

  expect(application.appliedAt).toBe(fixedDate);
  await removeApplication(application.id);
});

test('assigns a date when moving from wishlist to applied', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
  });

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    status: 'applied',
  });

  expect(updated.appliedAt).toBe(fixedDate);

  await removeApplication(application.id);
});

test.each(['', '   '])('uses the current date when wishlist transition date is blank: %j', async (appliedAt) => {
  const application = await createApplication({ company: 'Example', position: 'Developer' });

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    status: 'applied',
    appliedAt,
  });

  expect(updated.appliedAt).toBe(fixedDate);
  await removeApplication(application.id);
});

test('preserves an explicit historical date when moving from wishlist to submitted', async () => {
  const application = await createApplication({ company: 'Example', position: 'Developer' });
  const historicalDate = '2026-10-15T10:00:00.000Z';

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    status: 'applied',
    appliedAt: historicalDate,
  });

  expect(updated.appliedAt).toBe(historicalDate);
  await removeApplication(application.id);
});

test('preserves the date when moving between submitted statuses', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
    appliedAt: '2026-11-15T08:30:00.000Z',
  });

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    status: 'interviewing',
  });

  expect(updated.appliedAt).toBe('2026-11-15T08:30:00.000Z');

  await removeApplication(application.id);
});

test('updates the date when the submitted status remains unchanged', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
    appliedAt: '2026-11-15T08:30:00.000Z',
  });
  const newAppliedAt = '2026-11-20T08:30:00.000Z';

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    status: application.status,
    appliedAt: newAppliedAt,
  });

  expect(updated.appliedAt).toBe(newAppliedAt);

  const stored = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
  });
  expect(stored.appliedAt).toBe(newAppliedAt);

  await removeApplication(application.id);
});

test('updates or explicitly clears the date between submitted statuses', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
    appliedAt: '2026-11-15T08:30:00.000Z',
  });

  const changed = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    status: 'interviewing',
    appliedAt: '2026-11-20T08:30:00.000Z',
  });
  expect(changed.appliedAt).toBe('2026-11-20T08:30:00.000Z');

  const cleared = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    status: 'offer',
    appliedAt: null,
  });
  expect(cleared.appliedAt).toBeNull();

  await removeApplication(application.id);
});

test.each(['', '   '])('preserves the existing date when submitted update date is blank: %j', async (appliedAt) => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
    appliedAt: '2026-11-15T08:30:00.000Z',
  });

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    appliedAt,
  });

  expect(updated.appliedAt).toBe('2026-11-15T08:30:00.000Z');
  await removeApplication(application.id);
});

test('clears the date when returning to wishlist', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
  });

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    status: 'wishlist',
  });

  expect(updated.appliedAt).toBeNull();

  await removeApplication(application.id);
});

test('preserves the application date and createdAt when updating other fields', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    status: 'applied',
    appliedAt: '2026-11-15T08:30:00.000Z',
  });

  const updated = await updateApplication(application.id, {
    company: 'Updated Example',
    position: 'Senior Developer',
    companyWebsite: ' https://example.com ',
  });

  expect(updated).toMatchObject({
    company: 'Updated Example',
    position: 'Senior Developer',
    companyWebsite: 'https://example.com',
    appliedAt: '2026-11-15T08:30:00.000Z',
    createdAt: fixedDate,
  });

  await removeApplication(application.id);
});

test('updates and clears nullable fields', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    companyWebsite: 'https://example.com',
    jobUrl: 'https://example.com/job',
    employmentType: 'clt',
    salaryExpectation: { min: 5000, max: 7000 },
  });

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    companyWebsite: null,
    jobUrl: null,
    employmentType: null,
    salaryExpectation: null,
  });

  expect(updated).toMatchObject({
    companyWebsite: null,
    jobUrl: null,
    employmentType: null,
    salaryExpectation: null,
  });

  await removeApplication(application.id);
});

test('normalizes blank URLs and preserves omitted nullable values', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    companyWebsite: 'https://example.com',
    jobUrl: 'https://example.com/job',
    employmentType: 'clt',
  });

  const updated = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
    companyWebsite: '   ',
    jobUrl: '',
  });

  expect(updated.companyWebsite).toBeNull();
  expect(updated.jobUrl).toBeNull();
  expect(updated.employmentType).toBe('clt');
  await removeApplication(application.id);
});

test.each([
  [{ min: -1, max: null }, 'Salary values must be finite non-negative numbers.'],
  [{ min: NaN, max: null }, 'Salary values must be finite non-negative numbers.'],
  [{ min: Infinity, max: null }, 'Salary values must be finite non-negative numbers.'],
  [{ min: null, max: -Infinity }, 'Salary values must be finite non-negative numbers.'],
  [{ min: 7000, max: 5000 }, 'Minimum salary cannot be greater than maximum salary.'],
])('rejects invalid salary expectation %j', async (salaryExpectation, message) => {
  await expect(createApplication({
    company: 'Example',
    position: 'Developer',
    salaryExpectation,
  })).rejects.toThrow(message);
});

test('accepts zero salary values and rejects invalid salary updates', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    salaryExpectation: { min: 0, max: 0 },
  });

  expect(application.salaryExpectation).toEqual({ min: 0, max: 0 });

  await expect(updateApplication(application.id, {
    company: application.company,
    position: application.position,
    salaryExpectation: { min: 100, max: 10 },
  })).rejects.toThrow('Minimum salary cannot be greater than maximum salary.');

  await removeApplication(application.id);
});

test.each([
  [{ min: -1, max: 7000 }, 'Salary values must be finite non-negative numbers.'],
  [{ min: NaN, max: 7000 }, 'Salary values must be finite non-negative numbers.'],
  [{ min: Infinity, max: 7000 }, 'Salary values must be finite non-negative numbers.'],
  [{ min: 5000, max: -Infinity }, 'Salary values must be finite non-negative numbers.'],
])('rejects invalid salary updates without changing the stored application: %j', async (salaryExpectation, message) => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    salaryExpectation: { min: 5000, max: 7000 },
  });

  await expect(updateApplication(application.id, {
    company: 'Updated Example',
    position: 'Updated Developer',
    salaryExpectation,
  })).rejects.toThrow(message);

  const stored = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
  });
  expect(stored).toMatchObject({
    company: 'Example',
    position: 'Developer',
    salaryExpectation: { min: 5000, max: 7000 },
  });

  await removeApplication(application.id);
});

test('returns independent salary expectation objects', async () => {
  const application = await createApplication({
    company: 'Example',
    position: 'Developer',
    salaryExpectation: { min: 5000, max: 7000 },
  });

  const firstRead = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
  });
  const secondRead = await updateApplication(application.id, {
    company: application.company,
    position: application.position,
  });

  expect(firstRead.salaryExpectation).not.toBe(secondRead.salaryExpectation);

  if (firstRead.salaryExpectation && secondRead.salaryExpectation) {
    firstRead.salaryExpectation.min = 1;
  }

  expect(secondRead.salaryExpectation?.min).toBe(5000);

  await removeApplication(application.id);
});
