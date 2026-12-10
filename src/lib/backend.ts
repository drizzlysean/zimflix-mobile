import { isSupabaseConfigured, supabase } from './supabase';

export type BackendHealth = 'unconfigured' | 'unreachable' | 'schema' | 'online';

export type BackendCheck = {
  status: BackendHealth;
  message: string;
  checkedAt: string;
};

function classifyError(error: { code?: string; message?: string; status?: number }): BackendHealth {
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();

  if (code === '42P01' || code === 'PGRST205' || message.includes('schema cache')) {
    return 'schema';
  }
  if (
    code === '42501' ||
    message.includes('row-level security') ||
    message.includes('permission denied')
  ) {
    // The server answered. RLS refusing an anonymous read is not a network error.
    return 'online';
  }
  if (
    error.status === 0 ||
    message.includes('network request failed') ||
    message.includes('failed to fetch') ||
    message.includes('fetch failed') ||
    message.includes('name not resolved') ||
    message.includes('enotfound') ||
    message.includes('eai_again') ||
    message.includes('aborted')
  ) {
    return 'unreachable';
  }
  return 'unreachable';
}

/**
 * Read-only probe. Never writes, never assumes the project is active, and
 * distinguishes an unreachable host from a host that is up but lacks the
 * mobile catalogue schema.
 */
export async function checkBackend(): Promise<BackendCheck> {
  const checkedAt = new Date().toISOString();
  if (!isSupabaseConfigured || !supabase) {
    return {
      status: 'unconfigured',
      message: 'No Supabase URL or publishable key is configured in this build.',
      checkedAt,
    };
  }

  try {
    const { error } = await supabase
      .from('titles')
      .select('id', { head: true, count: 'exact' })
      .limit(1);

    if (!error) {
      return {
        status: 'online',
        message: 'The catalogue endpoint responded to a read-only probe.',
        checkedAt,
      };
    }

    const status = classifyError(error);
    return {
      status,
      message:
        status === 'schema'
          ? 'The host responded, but the mobile catalogue tables are not installed.'
          : 'The configured Supabase host did not respond to a read-only probe.',
      checkedAt,
    };
  } catch (error) {
    const status = classifyError(error as { message?: string });
    return {
      status,
      message:
        status === 'schema'
          ? 'The host responded, but the mobile catalogue tables are not installed.'
          : 'The configured Supabase host is unreachable.',
      checkedAt,
    };
  }
}
