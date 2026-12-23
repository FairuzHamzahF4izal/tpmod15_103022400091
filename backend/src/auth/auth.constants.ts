import 'dotenv/config';

const secret = process.env.JWT_SECRET ??
  (process.env.NODE_ENV === 'development' ? 'dev-secret-ganti-di-produksi' : undefined);

if (!secret?.trim()) {
  throw new Error('JWT_SECRET wajib diatur di environment');
}

export const JWT_SECRET = secret;
