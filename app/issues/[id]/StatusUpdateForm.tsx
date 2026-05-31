'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { updateStatus } from './actions';
import type { IssueStatus } from '../../../lib/api';

const STATUSES: IssueStatus[] = ['Open', 'InProgress', 'Resolved', 'Closed'];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
    >
      {pending ? 'Saving…' : 'Save'}
    </button>
  );
}

export default function StatusUpdateForm({
  id,
  currentStatus,
}: {
  id: number;
  currentStatus: IssueStatus;
}) {
  const [state, formAction] = useActionState(updateStatus.bind(null, id), {});

  return (
    <form action={formAction} className="flex items-center gap-3">
      <select
        name="status"
        defaultValue={currentStatus}
        className="border rounded-lg px-3 py-1.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <SubmitButton />
      {state.success && <span className="text-green-600 text-sm">Saved!</span>}
      {state.error && <span className="text-red-600 text-sm">{state.error}</span>}
    </form>
  );
}
