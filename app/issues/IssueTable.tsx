'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { type Issue, type IssueStatus } from '../../lib/api';
import { deleteIssues } from './actions';

const STATUS_STYLE: Record<IssueStatus, string> = {
  Open: 'bg-blue-100 text-blue-700',
  InProgress: 'bg-yellow-100 text-yellow-700',
  Resolved: 'bg-green-100 text-green-700',
  Closed: 'bg-gray-100 text-gray-600',
};

export default function IssueTable({ issues, total }: { issues: Issue[]; total: number }) {
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const allChecked = issues.length > 0 && issues.every((i) => selected.has(i.id));
  const someChecked = issues.some((i) => selected.has(i.id));

  function toggleAll() {
    if (allChecked) {
      setSelected(new Set());
    } else {
      setSelected(new Set(issues.map((i) => i.id)));
    }
  }

  function toggle(id: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handleDelete() {
    if (selected.size === 0) return;
    const ids = Array.from(selected);
    const noun = ids.length === 1 ? 'issue' : 'issues';
    if (!confirm(`Delete ${ids.length} ${noun}? This cannot be undone.`)) return;

    setError(null);
    startTransition(async () => {
      const result = await deleteIssues(ids);
      if (result.error) {
        setError(result.error);
      } else {
        setSelected(new Set());
      }
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-gray-500 text-sm">{total} total</p>
        {selected.size > 0 && (
          <button
            onClick={handleDelete}
            disabled={isPending}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition"
          >
            {isPending ? 'Deleting…' : `Delete ${selected.size} selected`}
          </button>
        )}
      </div>

      {error && (
        <p className="mb-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left">
              <th className="py-3 px-4 w-10">
                <input
                  type="checkbox"
                  checked={allChecked}
                  ref={(el) => {
                    if (el) el.indeterminate = someChecked && !allChecked;
                  }}
                  onChange={toggleAll}
                  className="cursor-pointer"
                  aria-label="Select all"
                />
              </th>
              <th className="py-3 px-4 font-semibold text-gray-600 w-12">#</th>
              <th className="py-3 px-4 font-semibold text-gray-600">Title</th>
              <th className="py-3 px-4 font-semibold text-gray-600">Reporter</th>
              <th className="py-3 px-4 font-semibold text-gray-600 w-28">Status</th>
              <th className="py-3 px-4 font-semibold text-gray-600 w-36">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {issues.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-gray-400">
                  No issues found
                </td>
              </tr>
            ) : (
              issues.map((issue) => (
                <tr
                  key={issue.id}
                  className={`border-b last:border-0 transition ${
                    selected.has(issue.id) ? 'bg-red-50' : 'hover:bg-gray-50'
                  }`}
                >
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={selected.has(issue.id)}
                      onChange={() => toggle(issue.id)}
                      className="cursor-pointer"
                      aria-label={`Select issue ${issue.id}`}
                    />
                  </td>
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
    </div>
  );
}
