import { useState } from 'react';
import type { FormEvent } from 'react';
import type { CreateTaskInput, Priority } from '../types/task';

interface TaskFormProps {
  onSubmit: (input: CreateTaskInput) => Promise<void>;
  initialValues?: CreateTaskInput;
}

export function TaskForm({ onSubmit, initialValues }: TaskFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [dueDate, setDueDate] = useState(initialValues?.dueDate?.slice(0, 10) ?? '');
  const [priority, setPriority] = useState<Priority>(initialValues?.priority ?? 'medium');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul wajib diisi');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        priority,
      });
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('medium');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card task-form" onSubmit={handleSubmit}>
      <h2>Tambah Task</h2>

      <label htmlFor="title">Judul</label>
      <input
        id="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
        placeholder="Contoh: Kerjakan laporan praktikum"
      />

      <label htmlFor="description">Deskripsi</label>
      <textarea
        id="description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        maxLength={2000}
        rows={3}
        placeholder="Opsional"
      />

      <div className="row">
        <div className="field">
          <label htmlFor="priority">Prioritas</label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="dueDate">Deadline</label>
          <input
            id="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <button type="submit" className="btn primary" disabled={submitting}>
        {submitting ? 'Menyimpan...' : 'Tambah Task'}
      </button>
    </form>
  );
}
