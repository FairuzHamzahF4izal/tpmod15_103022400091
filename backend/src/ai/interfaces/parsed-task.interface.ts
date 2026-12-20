import type { Priority } from '../ai.utils.js';

export interface ParsedTask {
  title: string;
  description?: string;
  dueDate?: string;
  priority: Priority;
}
