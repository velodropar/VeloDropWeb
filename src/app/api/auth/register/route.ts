import { proxyAuthRequest } from '@/lib/auth-proxy';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  return proxyAuthRequest('register', request);
}
