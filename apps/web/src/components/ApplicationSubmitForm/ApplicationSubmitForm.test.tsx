import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import ApplicationSubmitForm from '.';

function renderForm(onSubmit: (application: { company: string; position: string }) => Promise<void>) {
    function FormHarness() {
        const [isSubmitting, setIsSubmitting] = useState(false);

        return (
            <ApplicationSubmitForm
                onSubmit={onSubmit}
                isSubmitting={isSubmitting}
                onSubmittingChange={setIsSubmitting}
            />
        );
    }

    return render(<FormHarness />);
}

test('displays loading state while submitting the form', async () => {
    const submitForm = jest.fn(() => new Promise<void>(() => {}))

    renderForm(submitForm)

    const user = userEvent.setup();

    const companyInput = screen.getByLabelText('Company Name');
    const positionInput = screen.getByLabelText('Position');
    const submitButton = screen.getByRole('button', {
        name: 'Save Application',
    });

    expect(companyInput).toBeInTheDocument();
    expect(positionInput).toBeInTheDocument();
    expect(submitButton).toBeInTheDocument();

    await user.type(companyInput, 'OpenAI');
    await user.type(positionInput, 'Frontend Developer');

    await user.click(submitButton);

    expect(submitForm).toHaveBeenCalledTimes(1);

    expect(submitForm).toHaveBeenCalledWith(defaultPayload());

    expect(
        screen.getByText('Saving...')
    ).toBeInTheDocument();

    expect(submitButton).toBeDisabled();
})

test('displays success when submit the form', async () => {
    const submitForm = jest.fn().mockResolvedValue(undefined);

    renderForm(submitForm)
    const user = userEvent.setup();

    const companyInput = screen.getByLabelText('Company Name');
    const positionInput = screen.getByLabelText('Position');
    const submitButton = screen.getByRole('button', {
        name: 'Save Application',
    });

    expect(companyInput).toBeInTheDocument();
    expect(positionInput).toBeInTheDocument();
    expect(submitButton).toBeInTheDocument();

    await user.type(companyInput, 'OpenAI');
    await user.type(positionInput, 'Frontend Developer');

    await user.click(submitButton);

    expect(submitForm).toHaveBeenCalledTimes(1);

    expect(submitForm).toHaveBeenCalledWith(defaultPayload());

    expect(await screen.findByText('Application submitted successfully!')).toBeInTheDocument();

    expect(companyInput).toHaveValue('OpenAI');
    expect(positionInput).toHaveValue('Frontend Developer');

    const submitButtonAfterSuccess = screen.getByRole('button', {
        name: 'Save Application',
    });

    expect(submitButtonAfterSuccess).toBeEnabled();
})

test('displays an error when submit the form', async () => {
    const submitForm = jest.fn().mockRejectedValue(new Error('Network error'));

    renderForm(submitForm)
    const user = userEvent.setup();

    const companyInput = screen.getByLabelText('Company Name');
    const positionInput = screen.getByLabelText('Position');
    const submitButton = screen.getByRole('button', {
        name: 'Save Application',
    });

    expect(companyInput).toBeInTheDocument();
    expect(positionInput).toBeInTheDocument();
    expect(submitButton).toBeInTheDocument();

    await user.type(companyInput, 'OpenAI');
    await user.type(positionInput, 'Frontend Developer');

    await user.click(submitButton);

    expect(submitForm).toHaveBeenCalledTimes(1);

    expect(submitForm).toHaveBeenCalledWith(defaultPayload());

    expect(await screen.findByText('Unable to submit application.')).toBeInTheDocument();

    expect(companyInput).toHaveValue('OpenAI');
    expect(positionInput).toHaveValue('Frontend Developer');

    const submitButtonAfterError = screen.getByRole('button', {
        name: 'Save Application',
    });

    expect(submitButtonAfterError).toBeEnabled();
})


test('check submit dupplicate click from user', async () => {
    const submitForm = jest.fn(() => new Promise<void>(() => { }))

    renderForm(submitForm)

    const user = userEvent.setup();

    const companyInput = screen.getByLabelText('Company Name');
    const positionInput = screen.getByLabelText('Position');
    const submitButton = screen.getByRole('button', {
        name: 'Save Application',
    });

    expect(companyInput).toBeInTheDocument();
    expect(positionInput).toBeInTheDocument();
    expect(submitButton).toBeInTheDocument();

    await user.type(companyInput, 'OpenAI');
    await user.type(positionInput, 'Frontend Developer');

    await user.click(submitButton);
    
    expect(submitForm).toHaveBeenCalledTimes(1);
    
    expect(submitForm).toHaveBeenCalledWith(defaultPayload());

    expect(
        screen.getByText('Saving...')
    ).toBeInTheDocument();

    expect(submitButton).toBeDisabled();

    await user.click(submitButton);
    
    expect(submitForm).toHaveBeenCalledTimes(1);
})

function defaultPayload() {
    return {
        company: 'OpenAI',
        position: 'Frontend Developer',
        companyWebsite: null,
        jobUrl: null,
        employmentType: null,
        salaryExpectation: null,
        appliedAt: null,
        status: 'wishlist' as const,
    };
}

test('renders all fields with create-mode defaults', () => {
    renderForm(jest.fn().mockResolvedValue(undefined));

    expect(screen.getByLabelText('Company Name')).toHaveValue('');
    expect(screen.getByLabelText('Position')).toHaveValue('');
    expect(screen.getByLabelText('Company Website')).toHaveValue('');
    expect(screen.getByLabelText('Job Listing URL')).toHaveValue('');
    expect(screen.getByLabelText('Employment Type')).toHaveValue('');
    expect(screen.getByLabelText('Minimum')).toHaveValue(null);
    expect(screen.getByLabelText('Maximum')).toHaveValue(null);
    expect(screen.getByLabelText('Application Date')).toBeDisabled();
    expect(screen.getByLabelText('Status')).toHaveValue('wishlist');
});

test('initializes every field when editing an application', () => {
    const application = {
        id: 'application-1',
        company: 'OpenAI',
        companyWebsite: 'https://openai.com',
        jobUrl: 'https://openai.com/jobs/1',
        position: 'Frontend Developer',
        employmentType: 'clt' as const,
        salaryExpectation: { min: 5000, max: 7000 },
        status: 'interviewing' as const,
        appliedAt: '2026-12-01T12:00:00.000Z',
        createdAt: '2026-11-01T12:00:00.000Z',
    };

    render(
        <ApplicationSubmitForm
            editingApplication={application}
            isSubmitting={false}
            onSubmittingChange={() => {}}
            onSubmit={jest.fn().mockResolvedValue(undefined)}
        />,
    );

    expect(screen.getByLabelText('Company Name')).toHaveValue('OpenAI');
    expect(screen.getByLabelText('Position')).toHaveValue('Frontend Developer');
    expect(screen.getByLabelText('Company Website')).toHaveValue('https://openai.com');
    expect(screen.getByLabelText('Job Listing URL')).toHaveValue('https://openai.com/jobs/1');
    expect(screen.getByLabelText('Employment Type')).toHaveValue('clt');
    expect(screen.getByLabelText('Minimum')).toHaveValue(5000);
    expect(screen.getByLabelText('Maximum')).toHaveValue(7000);
    expect(screen.getByLabelText('Application Date')).toHaveValue('2026-12-01');
    expect(screen.getByLabelText('Status')).toHaveValue('interviewing');
});

test('submits normalized URLs, employment type, salary, date, and status', async () => {
    const submitForm = jest.fn().mockResolvedValue(undefined);
    renderForm(submitForm);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Company Name'), '  OpenAI  ');
    await user.type(screen.getByLabelText('Position'), '  Frontend Developer  ');
    await user.type(screen.getByLabelText('Company Website'), 'https://openai.com');
    await user.type(screen.getByLabelText('Job Listing URL'), 'https://openai.com/jobs/1');
    await user.selectOptions(screen.getByLabelText('Employment Type'), 'clt');
    await user.type(screen.getByLabelText('Minimum'), '5000');
    await user.type(screen.getByLabelText('Maximum'), '7000');
    await user.selectOptions(screen.getByLabelText('Status'), 'applied');
    await user.type(screen.getByLabelText('Application Date'), '2026-12-01');
    await user.click(screen.getByRole('button', { name: 'Save Application' }));

    expect(submitForm).toHaveBeenCalledWith({
        company: 'OpenAI',
        position: 'Frontend Developer',
        companyWebsite: 'https://openai.com',
        jobUrl: 'https://openai.com/jobs/1',
        employmentType: 'clt',
        salaryExpectation: { min: 5000, max: 7000 },
        appliedAt: new Date(2026, 11, 1).toISOString(),
        status: 'applied',
    });
});

test.each([
    ['negative', '-1', '', 'Salary values must be valid non-negative numbers.'],
    ['reversed', '7000', '5000', 'Minimum salary cannot be greater than maximum salary.'],
])('rejects %s salary input', async (_name, min, max, message) => {
    const submitForm = jest.fn().mockResolvedValue(undefined);
    renderForm(submitForm);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Company Name'), 'OpenAI');
    await user.type(screen.getByLabelText('Position'), 'Developer');
    fireEvent.change(screen.getByLabelText('Minimum'), { target: { value: min } });
    fireEvent.change(screen.getByLabelText('Maximum'), { target: { value: max } });
    await user.click(screen.getByRole('button', { name: 'Save Application' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(message);
    expect(submitForm).not.toHaveBeenCalled();
});

test('allows minimum-only and maximum-only salary values', async () => {
    const submitForm = jest.fn().mockResolvedValue(undefined);
    const rendered = renderForm(submitForm);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Company Name'), 'OpenAI');
    await user.type(screen.getByLabelText('Position'), 'Developer');
    await user.type(screen.getByLabelText('Minimum'), '5000');
    await user.click(screen.getByRole('button', { name: 'Save Application' }));
    expect(submitForm).toHaveBeenCalledWith(expect.objectContaining({ salaryExpectation: { min: 5000, max: null } }));

    rendered.unmount();
    renderForm(submitForm);
    await user.type(screen.getByLabelText('Company Name'), 'OpenAI');
    await user.type(screen.getByLabelText('Position'), 'Developer');
    await user.type(screen.getByLabelText('Maximum'), '7000');
    await user.click(screen.getByRole('button', { name: 'Save Application' }));
    expect(submitForm).toHaveBeenLastCalledWith(expect.objectContaining({ salaryExpectation: { min: null, max: 7000 } }));
});

test('clears the application date and disables it for Wishlist', async () => {
    const submitForm = jest.fn().mockResolvedValue(undefined);
    renderForm(submitForm);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Company Name'), 'OpenAI');
    await user.type(screen.getByLabelText('Position'), 'Developer');
    await user.selectOptions(screen.getByLabelText('Status'), 'applied');
    await user.type(screen.getByLabelText('Application Date'), '2026-12-01');
    await user.selectOptions(screen.getByLabelText('Status'), 'wishlist');

    expect(screen.getByLabelText('Application Date')).toBeDisabled();
    expect(screen.getByLabelText('Application Date')).toHaveValue('');
    await user.selectOptions(screen.getByLabelText('Status'), 'applied');
    expect(screen.getByLabelText('Application Date')).toBeEnabled();
    expect(screen.getByLabelText('Application Date')).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Save Application' }));
    expect(submitForm).toHaveBeenCalledWith(expect.objectContaining({ status: 'applied', appliedAt: null }));
});

test('associates the negative salary error with both salary inputs', async () => {
    const submitForm = jest.fn().mockResolvedValue(undefined);
    renderForm(submitForm);
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Company Name'), 'OpenAI');
    await user.type(screen.getByLabelText('Position'), 'Developer');
    fireEvent.change(screen.getByLabelText('Minimum'), { target: { value: '-1' } });
    await user.click(screen.getByRole('button', { name: 'Save Application' }));

    const error = await screen.findByRole('alert');
    expect(error).toHaveTextContent('Salary values must be valid non-negative numbers.');
    expect(error).toHaveAttribute('id', 'submit-salary-error');
    expect(screen.getByLabelText('Minimum')).toHaveAttribute('aria-describedby', 'submit-salary-error');
    expect(screen.getByLabelText('Maximum')).toHaveAttribute('aria-describedby', 'submit-salary-error');
    expect(submitForm).not.toHaveBeenCalled();
});
