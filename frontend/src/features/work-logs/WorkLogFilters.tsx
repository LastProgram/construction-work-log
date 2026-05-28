'use client';

import { FormEvent, useState } from 'react';

import { WorkLogFilters as WorkLogFiltersValue } from './types';

type WorkLogFiltersProps = {
  filters: WorkLogFiltersValue;
  isLoading: boolean;
  onApply: (filters: WorkLogFiltersValue) => void;
};

export function WorkLogFilters({
  filters,
  isLoading,
  onApply
}: WorkLogFiltersProps) {
  const [draftFilters, setDraftFilters] = useState(filters);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply(draftFilters);
  }

  function handleReset() {
    const resetFilters: WorkLogFiltersValue = {
      sort: 'desc'
    };

    setDraftFilters(resetFilters);
    onApply(resetFilters);
  }

  return (
    <form className="filters-card" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="dateFrom">Дата с</label>
        <input
          id="dateFrom"
          type="date"
          value={draftFilters.dateFrom ?? ''}
          onChange={(event) =>
            setDraftFilters((current) => ({
              ...current,
              dateFrom: event.target.value || undefined
            }))
          }
        />
      </div>

      <div className="field">
        <label htmlFor="dateTo">Дата по</label>
        <input
          id="dateTo"
          type="date"
          value={draftFilters.dateTo ?? ''}
          onChange={(event) =>
            setDraftFilters((current) => ({
              ...current,
              dateTo: event.target.value || undefined
            }))
          }
        />
      </div>

      <div className="field">
        <label htmlFor="sort">Сортировка</label>
        <select
          id="sort"
          value={draftFilters.sort}
          onChange={(event) =>
            setDraftFilters((current) => ({
              ...current,
              sort: event.target.value as WorkLogFiltersValue['sort']
            }))
          }
        >
          <option value="desc">Сначала новые</option>
          <option value="asc">Сначала старые</option>
        </select>
      </div>

      <div className="filter-actions">
        <button className="button button-primary" type="submit" disabled={isLoading}>
          Применить
        </button>
        <button
          className="button button-secondary"
          type="button"
          disabled={isLoading}
          onClick={handleReset}
        >
          Сбросить
        </button>
      </div>
    </form>
  );
}
