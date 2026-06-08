const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? 'https://tcss460-group-5-api.onrender.com';

export type IssueStatus = 'Open' | 'InProgress' | 'Resolved' | 'Closed';

export type Issue = {
  id: number;
  title: string;
  description: string;
  reproSteps: string | null;
  reporter: string | null;
  status: IssueStatus;
  createdAt: string;
  updatedAt: string;
};

export type IssuesResponse = {
  issues: Issue[];
  total: number;
  page: number;
  limit: number;
  pages: number;
};

export async function fetchIssues(
  token: string,
  params: { page?: number; limit?: number; status?: string; sort?: string }
): Promise<IssuesResponse> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.status) qs.set('status', params.status);
  if (params.sort) qs.set('sort', params.sort);

  const res = await fetch(`${BASE_URL}/v1/issues?${qs}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (!res.ok) throw new Error(`Failed to fetch issues: ${res.status}`);
  return res.json() as Promise<IssuesResponse>;
}

export async function fetchIssue(token: string, id: number): Promise<Issue> {
  const res = await fetch(`${BASE_URL}/v1/issues/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (!res.ok) throw new Error(`Failed to fetch issue: ${res.status}`);
  return res.json() as Promise<Issue>;
}

export async function deleteIssue(token: string, id: number): Promise<void> {
  const res = await fetch(`${BASE_URL}/v1/issues/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) throw new Error(`Failed to delete issue: ${res.status}`);
}

export async function patchIssueStatus(
  token: string,
  id: number,
  status: IssueStatus
): Promise<Issue> {
  const res = await fetch(`${BASE_URL}/v1/issues/${id}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) throw new Error(`Failed to update issue: ${res.status}`);
  return res.json() as Promise<Issue>;
}
