import { useState } from 'react';
import type { FormEvent } from 'react';
import { api, ApiError } from '../lib/api';
import type { CreateTaskInput } from '../types/task';

interface AiTaskComposerProps {
  onParsed: (draft: CreateTaskInput) => void;
}

export function AiTaskComposer({ onParsed }: AiTaskComposerProps) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 3) return;
    setLoading(true);
    setError(null);
    try {
      const draft = await api.post<CreateTaskInput>('/ai/parse-task', { text });
      onParsed(draft);
      setText('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Gagal memproses dengan AI');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card ai-card" onSubmit={handleSubmit}>
      <h2>Buat Task dari Bahasa Natural</h2>
      <textarea
        aria-label="Kalimat task"
        placeholder="Contoh: besok saya harus belajar Prisma, deadline Jumat, prioritas tinggi"
        value={text}
        maxLength={500}
        rows={2}
        onChange={(e) => setText(e.target.value)}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={loading || text.trim().length < 3}>
        {loading ? 'Memproses...' : 'Buat dengan AI'}
      </button>
    </form>
  );
}
