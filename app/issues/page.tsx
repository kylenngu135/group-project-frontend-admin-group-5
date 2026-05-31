import { auth } from '../../auth';
import { redirect } from 'next/navigation';
import { fetchIssues, type IssueStatus } from '../../lib/api';
import Link from 'next/link';
import IssueFilters from './IssueFilters';
import IssuePagination from './IssuePagination';

const STATUS_STYLE: Record<IssueStatus, string> = {
  Open: 'bg-blue-100 text-blue-700',
  InProgress: 'bg-yellow-100 text-yellow-700',
  Resolved: 'bg-green-100 text-green-700',
  Closed: 'bg-gray-100 text-gray-600',
};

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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Bug Reports</h1>
          <p className="text-gray-500 text-sm mt-1">{data.total} total</p>
        </div>
      </div>

      <IssueFilters currentStatus={status} currentSort={sort} />

      <div className="mt-4 bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left">
              <th className="py-3 px-4 font-semibold text-gray-600 w-12">#</th>
              <th className="py-3 px-4 font-semibold text-gray-600">Title</th>
              <th className="py-3 px-4 font-semibold text-gray-600">Reporter</th>
              <th className="py-3 px-4 font-semibold text-gray-600 w-28">Status</th>
              <th className="py-3 px-4 font-semibold text-gray-600 w-36">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {data.issues.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-gray-400">
                  No issues found
                </td>
              </tr>
            ) : (
              data.issues.map((issue) => (
                <tr key={issue.id} className="border-b last:border-0 hover:bg-gray-50 transition">
                  <td className="py-3 px-4 text-gray-400 font-mono">{issue.id}</td>
                  <td className="py-3 px-4">
                    <Link
                      href={`/issues/${issue.id}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {issue.title}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {issue.reporter ?? <span className="text-gray-300">—</span>}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded-full ${STATUS_STYLE[issue.status]}`}
                    >
                      {issue.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-500">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <IssuePagination page={page} pages={data.pages} status={status} sort={sort} />
    </div>
  );
}
