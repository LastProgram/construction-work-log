import { Prisma } from '@prisma/client';

export const workLogSelect = {
  id: true,
  workDate: true,
  quantity: true,
  unit: true,
  executorName: true,
  createdAt: true,
  updatedAt: true,
  workType: {
    select: {
      id: true,
      name: true
    }
  }
} satisfies Prisma.WorkLogSelect;

type WorkLogRecord = Prisma.WorkLogGetPayload<{
  select: typeof workLogSelect;
}>;

export type WorkLogResponse = {
  id: number;
  workDate: string;
  workType: {
    id: number;
    name: string;
  };
  quantity: string;
  unit: string;
  executorName: string;
  createdAt: string;
  updatedAt: string;
};

export type WorkLogListResponse = {
  data: WorkLogResponse[];
};

export function mapWorkLogToResponse(entry: WorkLogRecord): WorkLogResponse {
  return {
    id: entry.id,
    // Avoid timezone shifts in the UI by returning date-only values.
    workDate: entry.workDate.toISOString().slice(0, 10),
    workType: entry.workType,
    // Keep decimal values as strings at the API boundary.
    quantity: entry.quantity.toString(),
    unit: entry.unit,
    executorName: entry.executorName,
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString()
  };
}
