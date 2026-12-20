import { useEffect, useState } from 'react';
import { AiTaskComposer } from '../components/AiTaskComposer';
import { TaskForm } from '../components/TaskForm';
import { TaskItem } from '../components/TaskItem';
import { api, ApiError } from '../lib/api';
import type { AuthUser, CreateTaskInput, Task } from '../types/task';

interface TasksPageProps {
  user: AuthUser;
  onLogout: () => void;
}

export function TasksPage({ user, onLogout }: TasksPageProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiDraft, setAiDraft] = useState<CreateTaskInput | null>(null);

  useEffect(() => {
    api
      .get<Task[]>('/tasks?take=100')
      .then(setTasks)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Gagal memuat task'))
      .finally(() => setLoading(false));
  }, []);

  const createTask = async (input: CreateTaskInput) => {
    const created = await api.post<Task>('/tasks', input);
    setTasks((prev) => [created, ...prev]);
    setAiDraft(null);
  };

  const toggleTask = async (task: Task) => {
    try {
      const updated = await api.patch<Task>(`/tasks/${task.id}`, { done: !task.done });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memperbarui task');
    }
  };

  const deleteTask = async (task: Task) => {
    try {
      await api.delete(`/tasks/${task.id}`);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal menghapus task');
    }
  };

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <div className="layout">
      <header className="topbar">
        <h1>Task Manager</h1>
        <div className="user">
          <span className="muted">{user.email}</span>
          <button className="btn small" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="content">
        <section className="left">
          <AiTaskComposer onParsed={setAiDraft} />
          <TaskForm
            key={aiDraft ? JSON.stringify(aiDraft) : 'empty'}
            onSubmit={createTask}
            initialValues={aiDraft ?? undefined}
          />
        </section>

        <section className="card right">
          <div className="list-head">
            <h2>Daftar Task</h2>
            <span className="muted">
              {remaining} belum selesai dari {tasks.length}
            </span>
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {loading ? (
            <p className="muted">Memuat...</p>
          ) : tasks.length === 0 ? (
            <p className="muted empty">Belum ada task. Tambahkan task pertama Anda.</p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <TaskItem key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
