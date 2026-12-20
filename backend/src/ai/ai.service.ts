import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { normalizePriority } from './ai.utils.js';
import type { ParsedTask } from './interfaces/parsed-task.interface.js';

const DEFAULT_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-20b';

interface ChatMessage {
  role: 'system' | 'user';
  content: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly apiKey: string | undefined;
  private readonly apiUrl: string;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.apiKey = this.config.get<string>('GROQ_API_KEY') || this.config.get<string>('AI_API_KEY');
    this.apiUrl = this.config.get<string>('AI_API_URL') ?? DEFAULT_API_URL;
    this.model = this.config.get<string>('AI_MODEL') ?? DEFAULT_MODEL;
  }

  async chatJson(messages: ChatMessage[]): Promise<unknown> {
    if (!this.apiKey) {
      throw new BadGatewayException('AI_API_KEY belum diset di server');
    }

    let response: Response;
    try {
      response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          response_format: { type: 'json_object' },
          temperature: 0,
        }),
      });
    } catch (err) {
      this.logger.error(
        'Gagal menghubungi layanan AI',
        err instanceof Error ? err.stack : err,
      );
      throw new BadGatewayException('Gagal menghubungi layanan AI');
    }

    if (!response.ok) {
      this.logger.error(`Layanan AI merespons status ${response.status}`);
      throw new BadGatewayException(
        'Layanan AI sedang bermasalah, coba lagi nanti',
      );
    }

    return response.json();
  }

  async parseTask(text: string): Promise<ParsedTask> {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const dayName = now.toLocaleDateString('id-ID', {
      weekday: 'long',
      timeZone: 'UTC',
    });

    const systemPrompt = `Kamu adalah asisten yang mengubah kalimat bebas berbahasa Indonesia menjadi data task terstruktur.
Tanggal hari ini adalah ${dayName}, ${today}. Gunakan ini untuk menghitung tanggal relatif seperti "besok" atau "Jumat depan" dengan tepat.
Balas HANYA dengan JSON, tanpa teks lain, dengan bentuk persis:
{"title": string, "description": string atau null, "dueDate": string ISO 8601 (YYYY-MM-DD) atau null, "priority": "low" | "medium" | "high"}`;

    const body = (await this.chatJson([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: text },
    ])) as { choices?: { message?: { content?: unknown } }[] };

    const rawContent = body?.choices?.[0]?.message?.content;
    if (typeof rawContent !== 'string' || !rawContent) {
      throw new BadGatewayException('Layanan AI tidak mengembalikan hasil');
    }
    return this.normalizeParsedTask(rawContent, text);
  }

  private normalizeParsedTask(rawContent: string, fallbackTitle: string) {
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(rawContent) as Record<string, unknown>;
    } catch {
      this.logger.warn(`AI membalas JSON tidak valid: ${rawContent}`);
      throw new BadGatewayException(
        'Layanan AI membalas format yang tidak terduga',
      );
    }

    const title =
      typeof parsed.title === 'string' && parsed.title.trim().length > 0
        ? parsed.title.trim().slice(0, 200)
        : fallbackTitle.slice(0, 200);

    const description =
      typeof parsed.description === 'string' &&
      parsed.description.trim().length > 0
        ? parsed.description.trim().slice(0, 2000)
        : undefined;

    const dueDate =
      typeof parsed.dueDate === 'string' &&
      !Number.isNaN(Date.parse(parsed.dueDate))
        ? new Date(parsed.dueDate).toISOString()
        : undefined;

    return {
      title,
      description,
      dueDate,
      priority: normalizePriority(parsed.priority),
    } satisfies ParsedTask;
  }
}
