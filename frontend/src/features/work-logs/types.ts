export type WorkType = {
  id: number;
  name: string;
  defaultUnit: string;
};

export type WorkTypeListResponse = {
  data: WorkType[];
};

export type WorkLog = {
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
  data: WorkLog[];
};

export type WorkLogFilters = {
  dateFrom?: string;
  dateTo?: string;
  sort: 'asc' | 'desc';
};

export type CreateWorkLogRequest = {
  workDate: string;
  workTypeId: number;
  quantity: string;
  unit: string;
  executorName: string;
};
