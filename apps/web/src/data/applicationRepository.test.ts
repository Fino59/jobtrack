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
