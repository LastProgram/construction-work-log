type WorkLogEmptyStateProps = {
  hasActiveFilters: boolean;
};

export function WorkLogEmptyState({
  hasActiveFilters
}: WorkLogEmptyStateProps) {
  return (
    <div className="empty-state">
      <h2>{hasActiveFilters ? 'Записи не найдены' : 'Журнал пока пуст'}</h2>
      <p>
        {hasActiveFilters
          ? 'Измените период или сбросьте фильтр.'
          : 'Добавьте первую запись о выполненных работах.'}
      </p>
    </div>
  );
}
