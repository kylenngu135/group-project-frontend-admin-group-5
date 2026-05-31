import Link from 'next/link';

function url(page: number, status?: string, sort?: string) {
  const p = new URLSearchParams();
  p.set('page', String(page));
  if (status) p.set('status', status);
  if (sort && sort !== 'newest') p.set('sort', sort);
  return `/issues?${p}`;
}

export default function IssuePagination({
  page,
  pages,
  status,
  sort,
}: {
  page: number;
  pages: number;
  status?: string;
  sort: string;
}) {
  if (pages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-3 mt-6 text-sm">
      {page > 1 ? (
        <Link
          href={url(page - 1, status, sort)}
          className="px-4 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-100 transition"
        >
          ← Prev
        </Link>
      ) : (
        <span className="px-4 py-2 text-gray-300">← Prev</span>
      )}
      <span className="text-gray-500">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link
          href={url(page + 1, status, sort)}
          className="px-4 py-2 bg-white rounded-lg shadow-sm hover:bg-gray-100 transition"
        >
          Next →
        </Link>
      ) : (
        <span className="px-4 py-2 text-gray-300">Next →</span>
      )}
    </div>
  );
}
