import { auth } from '../../../auth';
import { redirect, notFound } from 'next/navigation';
import { fetchIssue, type IssueStatus } from '../../../lib/api';
import Link from 'next/link';
import StatusUpdateForm from './StatusUpdateForm';

const STATUS_STYLE: Record<IssueStatus, string> = {
  Open: 'bg-blue-100 text-blue-700',
  InProgress: 'bg-yellow-100 text-yellow-700',
  Resolved: 'bg-green-100 text-green-700',
  Closed: 'bg-gray-100 text-gray-600',
};

type PageProps = { params: Promise<{ id: string }> };

export default async function IssueDetailPage({ params }: PageProps) {
  const session = await auth();
  if (!session) redirect('/login');

  const token =
    (session as typeof session & { accessToken?: string }).accessToken ?? '';
  const { id: idStr } = await params;
  const id = parseInt(idStr, 10);
  if (!Number.isInteger(id) || id <= 0) notFound();

  let issue;
  try {
    issue = await fetchIssue(token, id);
  } catch {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <Link href="/issues" className="text-sm text-blue-600 hover:underline mb-4 inline-block">
        ← Back to Issues
      </Link>

      <div className="bg-white rounded-xl shadow-sm p-6 mt-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-gray-400 font-mono mb-1">#{issue.id}</p>
            <h1 className="text-xl font-bold">{issue.title}</h1>
          </div>
          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full shrink-0 ${STATUS_STYLE[issue.status]}`}
          >
            {issue.status}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-gray-600">
          <div>
            <span className="font-medium text-gray-800">Reporter:</span>{' '}
            {issue.reporter ?? <span className="italic text-gray-400">Anonymous</span>}
          </div>
          <div>
            <span className="font-medium text-gray-800">Submitted:</span>{' '}
            {new Date(issue.createdAt).toLocaleString()}
          </div>
          <div>
            <span className="font-medium text-gray-800">Last updated:</span>{' '}
            {new Date(issue.updatedAt).toLocaleString()}
          </div>
        </div>

        <hr className="my-5" />

        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Description
          </h2>
          <p className="text-gray-800 whitespace-pre-wrap">{issue.description}</p>
        </section>

        {issue.reproSteps && (
          <>
            <hr className="my-5" />
            <section>
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Reproduction Steps
              </h2>
              <p className="text-gray-800 whitespace-pre-wrap">{issue.reproSteps}</p>
            </section>
          </>
        )}

        <hr className="my-5" />

        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Update Status
          </h2>
          <StatusUpdateForm id={issue.id} currentStatus={issue.status} />
        </section>
      </div>
    </div>
  );
}
