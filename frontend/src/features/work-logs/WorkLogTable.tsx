import { WorkLog } from './types';

type WorkLogTableProps = {
  entries: WorkLog[];
  pendingDeleteId: number | null;
  onDelete: (id: number) => void;
};

export function WorkLogTable({
  entries,
  pendingDeleteId,
  onDelete
}: WorkLogTableProps) {
  return (
    <div className="table-wrap">
      <table className="work-log-table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Вид работ</th>
            <th>Объём</th>
            <th>Исполнитель</th>
            <th aria-label="Действия" />
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id}>
              <td>{entry.workDate}</td>
              <td>{entry.workType.name}</td>
              <td>
                {entry.quantity} {entry.unit}
              </td>
              <td>{entry.executorName}</td>
              <td className="table-actions">
                <button
                  className="button button-danger"
                  type="button"
                  disabled={pendingDeleteId === entry.id}
                  onClick={() => onDelete(entry.id)}
                >
                  {pendingDeleteId === entry.id ? 'Удаление...' : 'Удалить'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
