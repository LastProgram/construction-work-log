'use client';

import { useEffect, useState } from 'react';

import {
  createWorkLog,
  deleteWorkLog,
  fetchWorkLogs,
  fetchWorkTypes
} from './api';
import { CreateWorkLogRequest, WorkLog, WorkLogFilters, WorkType } from './types';
import { WorkLogEmptyState } from './WorkLogEmptyState';
import { WorkLogFilters as WorkLogFiltersPanel } from './WorkLogFilters';
import { WorkLogForm } from './WorkLogForm';
import { WorkLogTable } from './WorkLogTable';

const initialFilters: WorkLogFilters = {
  sort: 'desc'
};

type WorkLogPageData = {
  workTypes: WorkType[];
  entries: WorkLog[];
};

export function WorkLogPage() {
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [entries, setEntries] = useState<WorkLog[]>([]);
  const [filters, setFilters] = useState<WorkLogFilters>(initialFilters);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let isCurrentRequest = true;

    fetchPageData(initialFilters)
      .then((pageData) => {
        if (!isCurrentRequest) {
          return;
        }

        setPageError(null);
        setWorkTypes(pageData.workTypes);
        setEntries(pageData.entries);
      })
      .catch((error) => {
        if (isCurrentRequest) {
          setPageError(getRequestErrorMessage(error));
        }
      })
      .finally(() => {
        if (isCurrentRequest) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, []);

  async function reloadPageData(activeFilters: WorkLogFilters) {
    setIsLoading(true);
    setPageError(null);

    try {
      const pageData = await fetchPageData(activeFilters);

      setWorkTypes(pageData.workTypes);
      setEntries(pageData.entries);
    } catch (error) {
      setPageError(getRequestErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreate(input: CreateWorkLogRequest) {
    setIsSubmitting(true);
    setSubmitError(null);
    setSuccessMessage(null);

    try {
      await createWorkLog(input);
      await reloadPageData(filters);
      setSuccessMessage('Запись добавлена.');
    } catch (error) {
      const message = getRequestErrorMessage(error);

      setSubmitError(message);
      // Let the form keep its values when backend submit fails.
      throw error;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    const shouldDelete = window.confirm('Удалить запись журнала?');

    if (!shouldDelete) {
      return;
    }

    setPendingDeleteId(id);
    setPageError(null);
    setSuccessMessage(null);

    try {
      await deleteWorkLog(id);
      await reloadPageData(filters);
      setSuccessMessage('Запись удалена.');
    } catch (error) {
      setPageError(getRequestErrorMessage(error));
    } finally {
      setPendingDeleteId(null);
    }
  }

  async function handleApplyFilters(nextFilters: WorkLogFilters) {
    const appliedFilters = { ...nextFilters };

    setFilters(appliedFilters);
    setSuccessMessage(null);
    setSubmitError(null);

    await reloadPageData(appliedFilters);
  }

  const hasActiveFilters = Boolean(filters.dateFrom || filters.dateTo);

  return (
    <main className="app-shell">
      <section className="page-header">
        <div>
          <h1>Журнал работ</h1>
          <p className="page-header-description">
            Фиксация выполненных работ на строительном объекте.
          </p>
        </div>
      </section>

      <section className="layout-grid">
        <WorkLogForm
          workTypes={workTypes}
          isSubmitting={isSubmitting}
          submitError={submitError}
          onSubmit={handleCreate}
        />

        <section className="journal-card">
          <div className="section-heading">
            <h2>Выполненные работы</h2>
          </div>

          <WorkLogFiltersPanel
            filters={filters}
            isLoading={isLoading}
            onApply={handleApplyFilters}
          />

          {successMessage ? (
            <p className="success-message" role="status">
              {successMessage}
            </p>
          ) : null}

          {pageError ? (
            <p className="page-alert" role="alert">
              {pageError}
            </p>
          ) : null}

          {isLoading ? (
            <div className="loading-state">Загрузка журнала...</div>
          ) : entries.length > 0 ? (
            <WorkLogTable
              entries={entries}
              pendingDeleteId={pendingDeleteId}
              onDelete={handleDelete}
            />
          ) : (
            <WorkLogEmptyState hasActiveFilters={hasActiveFilters} />
          )}
        </section>
      </section>
    </main>
  );
}

async function fetchPageData(filters: WorkLogFilters): Promise<WorkLogPageData> {
  const [workTypesResponse, workLogsResponse] = await Promise.all([
    fetchWorkTypes(),
    fetchWorkLogs(filters)
  ]);

  return {
    workTypes: workTypesResponse.data,
    entries: workLogsResponse.data
  };
}

function getRequestErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Не удалось выполнить действие. Попробуйте ещё раз.';
}
