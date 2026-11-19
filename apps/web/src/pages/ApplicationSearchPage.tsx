import { useState } from 'react';
import ApplicationSearch, { type SearchApplication } from '../components/ApplicationSearch';

export type ApplicationSearchPageProps = {
  onSearch: (query: string) => Promise<SearchApplication[]>;
};

export default function ApplicationSearchPage({ onSearch }: ApplicationSearchPageProps) {
  const [lastSearch, setLastSearch] = useState<string | null>(null);

  async function handleSearch(query: string): Promise<SearchApplication[]> {
    const applications = await onSearch(query);
    setLastSearch(query);
    return applications;
  }

  return (
    <main className="space-y-4 p-8">
      <ApplicationSearch onSearch={handleSearch} />
      {lastSearch !== null && <p>Last search: {lastSearch}</p>}
    </main>
  );
}
