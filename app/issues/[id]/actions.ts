'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '../../../auth';
import { patchIssueStatus, type IssueStatus } from '../../../lib/api';

type State = { error?: string; success?: boolean };

export async function updateStatus(issueId: number, _prev: State, formData: FormData): Promise<State> {
  const session = await auth();
  if (!session) return { error: 'Not authenticated' };

  const token = (session as typeof session & { accessToken?: string }).accessToken ?? '';
  const status = formData.get('status') as IssueStatus;

  try {
    await patchIssueStatus(token, issueId, status);
    revalidatePath(`/issues/${issueId}`);
    return { success: true };
  } catch {
    return { error: 'Failed to update status' };
  }
}
