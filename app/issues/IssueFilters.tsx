import Link from 'next/link';

const STATUSES = ['Open', 'InProgress', 'Resolved', 'Closed'] as const;

function url(params: { status?: string; sort?: string }) {
  const p = new URLSearchParams();
  if (params.status) p.set('status', params.status);
  if (params.sort && params.sort !== 'newest') p.set('sort', params.sort);
  const s = p.toString();
  return `/issues${s ? `?${s}` : ''}`;
}

export default function IssueFilters({
  currentStatus,
  currentSort,
}: {
  currentStatus?: string;
  currentSort: string;
}) {
  const activeBtn = 'bg-gray-900 text-white';
  const idleBtn = 'bg-white text-gray-600 hover:bg-gray-100';

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-1">
        <Link
          href={url({ sort: currentSort })}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${!currentStatus ? activeBtn : idleBtn}`}
        >
          All
        </Link>
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={url({ status: currentStatus === s ? undefined : s, sort: currentSort })}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${currentStatus === s ? activeBtn : idleBtn}`}
          >
            {s}
          </Link>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-1">
        <Link
          href={url({ status: currentStatus })}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${currentSort !== 'oldest' ? activeBtn : idleBtn}`}
        >
          Newest
        </Link>
        <Link
          href={url({ status: currentStatus, sort: 'oldest' })}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${currentSort === 'oldest' ? activeBtn : idleBtn}`}
        >
          Oldest
        </Link>
      </div>
    </div>
  );
}
