'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '../../auth';
import { deleteIssue } from '../../lib/api';

export async function deleteIssues(ids: number[]): Promise<{ error?: string }> {
  const session = await auth();
  if (!session) return { error: 'Not authenticated' };

  const token = (session as typeof session & { accessToken?: string }).accessToken ?? '';

  const results = await Promise.allSettled(ids.map((id) => deleteIssue(token, id)));
  const failed = results.filter((r) => r.status === 'rejected').length;

  revalidatePath('/issues');

  if (failed > 0) {
    return { error: `${failed} of ${ids.length} issues could not be deleted` };
  }
  return {};
}
