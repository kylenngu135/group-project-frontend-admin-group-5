import { auth } from '../../auth';
import { redirect } from 'next/navigation';
import { fetchIssues } from '../../lib/api';
import IssueFilters from './IssueFilters';
import IssuePagination from './IssuePagination';
import IssueTable from './IssueTable';

type PageProps = {
  searchParams: Promise<{ page?: string; status?: string; sort?: string }>;
};

export default async function IssuesPage({ searchParams }: PageProps) {
  const session = await auth();
  if (!session) redirect('/login');

  const token =
    (session as typeof session & { accessToken?: string }).accessToken ?? '';
  const { page: pageStr, status, sort: sortStr } = await searchParams;
  const page = Math.max(1, parseInt(pageStr ?? '1', 10));
  const sort = sortStr === 'oldest' ? 'oldest' : 'newest';

  let data;
  try {
    data = await fetchIssues(token, { page, status, sort, limit: 20 });
  } catch {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <p className="text-red-600">Failed to load issues — check that your account has Admin access.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Bug Reports</h1>
      </div>

      <IssueFilters currentStatus={status} currentSort={sort} />

      <div className="mt-4">
        <IssueTable issues={data.issues} total={data.total} />
      </div>

      <IssuePagination page={page} pages={data.pages} status={status} sort={sort} />
    </div>
  );
}
