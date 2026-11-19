import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ApplicationSearchPage from './ApplicationSearchPage';

test('test for search success', async () => {
   const submitSearch = jest.fn().mockResolvedValue([]);
   
    render(<ApplicationSearchPage onSearch={submitSearch} />) 

    const user = userEvent.setup();

    const searchInput = screen.getByLabelText('Search applications');
    const searchButton = screen.getByRole('button', {
        name: 'Search',
    });

    expect(
        screen.queryByText('Last search')
    ).not.toBeInTheDocument();

    await user.type(searchInput, 'OpenAI');
    await user.click(searchButton);

    expect(submitSearch).toHaveBeenCalledTimes(1);
    expect(submitSearch).toHaveBeenCalledWith('OpenAI');

    expect(await screen.findByText('Last search: OpenAI')).toBeInTheDocument();
})

test('test for failed search', async () => {
    const submitSearch = jest.fn().mockRejectedValue(new Error('Network error'));

    render(<ApplicationSearchPage onSearch={submitSearch} />)

    const user = userEvent.setup();

    const searchInput = screen.getByLabelText('Search applications');
    const searchButton = screen.getByRole('button', {
        name: 'Search',
    });

    expect(
        screen.queryByText('Last search')
    ).not.toBeInTheDocument();

    await user.type(searchInput, 'OpenAI');
    await user.click(searchButton);

    expect(submitSearch).toHaveBeenCalledTimes(1);
    expect(submitSearch).toHaveBeenCalledWith('OpenAI');

    expect(await screen.findByText('Unable to search applications.')).toBeInTheDocument();

    expect(screen.queryByText('Last search: OpenAI')).not.toBeInTheDocument();
})