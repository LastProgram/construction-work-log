import { getApiErrorMessage } from '@/shared/api/api-error';

import {
  CreateWorkLogRequest,
  WorkLogFilters,
  WorkLogListResponse,
  WorkTypeListResponse
} from './types';

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export async function fetchWorkTypes(): Promise<WorkTypeListResponse> {
  return requestJson<WorkTypeListResponse>('/work-types');
}

export async function fetchWorkLogs(
  filters: WorkLogFilters
): Promise<WorkLogListResponse> {
  const query = buildWorkLogQuery(filters);

  return requestJson<WorkLogListResponse>(`/work-logs${query}`);
}

export async function createWorkLog(
  input: CreateWorkLogRequest
): Promise<void> {
  await requestJson('/work-logs', {
    method: 'POST',
    body: JSON.stringify(input)
  });
}

export async function deleteWorkLog(id: number): Promise<void> {
  await requestJson(`/work-logs/${id}`, {
    method: 'DELETE'
  });
}

async function requestJson<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers
      }
    });
  } catch {
    throw new Error(getApiErrorMessage(null));
  }

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    return getApiErrorMessage(await response.json());
  } catch {
    return getApiErrorMessage(null);
  }
}

function buildWorkLogQuery(filters: WorkLogFilters): string {
  const searchParams = new URLSearchParams();

  if (filters.dateFrom) {
    searchParams.set('dateFrom', filters.dateFrom);
  }

  if (filters.dateTo) {
    searchParams.set('dateTo', filters.dateTo);
  }

  searchParams.set('sort', filters.sort);

  const query = searchParams.toString();

  return query ? `?${query}` : '';
}
