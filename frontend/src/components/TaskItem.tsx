import type { Task } from '../types/task';

interface TaskItemProps {
  task: Task;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_LABEL = { low: 'Low', medium: 'Medium', high: 'High' } as const;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  return (
    <li className={`task ${task.done ? 'done' : ''}`}>
      <input
        type="checkbox"
        checked={task.done}
        onChange={() => onToggle(task)}
        aria-label={`Tandai "${task.title}" ${task.done ? 'belum' : 'sudah'} selesai`}
      />
      <div className="task-body">
        <div className="task-title">
          <span>{task.title}</span>
          <span className={`badge ${task.priority}`}>{PRIORITY_LABEL[task.priority]}</span>
        </div>
        {task.description && <p className="task-desc">{task.description}</p>}
        {task.dueDate && <p className="task-meta">Deadline: {formatDate(task.dueDate)}</p>}
      </div>
      <button
        className="btn danger small"
        onClick={() => onDelete(task)}
        aria-label={`Hapus "${task.title}"`}
      >
        Hapus
      </button>
    </li>
  );
}
