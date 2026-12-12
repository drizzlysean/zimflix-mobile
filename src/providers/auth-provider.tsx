import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import type { Session, User } from '@supabase/supabase-js';

import { normaliseError } from '@/lib/format';
import { queryClient } from '@/lib/query-client';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/app-store';

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'anonymous'
  | 'unconfigured'
  | 'error';

export type AuthResult = { error: string | null; needsConfirmation?: boolean };

type AuthContextValue = {
  status: AuthStatus;
  session: Session | null;
  user: User | null;
  isConfigured: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signUp: (email: string, password: string, displayName: string) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  resetPassword: (email: string) => Promise<AuthResult>;
  resendVerification: (email: string) => Promise<AuthResult>;
  updateDisplayName: (displayName: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  exchangeCode: (code: string) => Promise<AuthResult>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function friendlyAuthError(error: unknown, fallback = 'We could not complete that request.') {
  const message = normaliseError(error, fallback);
  const normalised = message.toLowerCase();

  if (normalised.includes('invalid login credentials')) {
    return 'That email and password combination is not correct.';
  }
  if (normalised.includes('email not confirmed')) {
    return 'Confirm your email address before signing in.';
  }
  if (normalised.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (normalised.includes('password should be at least')) {
    return 'Use a password with at least 8 characters.';
  }
  if (normalised.includes('rate limit') || normalised.includes('too many')) {
    return 'Too many attempts. Wait a moment and try again.';
  }
  if (
    normalised.includes('fetch') ||
    normalised.includes('network') ||
    normalised.includes('aborted')
  ) {
    return 'The authentication service is unreachable. Your Supabase project may still be inactive.';
  }
  return message;
}

function redirectUrl(path: 'verify-email' | 'reset-password') {
  return Linking.createURL(path);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>(
    isSupabaseConfigured ? 'loading' : 'unconfigured',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!mounted) return;
        if (sessionError) {
          setError(friendlyAuthError(sessionError));
          setStatus('error');
          return;
        }
        setSession(data.session);
        setStatus(data.session ? 'authenticated' : 'anonymous');
      })
      .catch((sessionError) => {
        if (!mounted) return;
        setError(friendlyAuthError(sessionError));
        setStatus('error');
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      setStatus(nextSession ? 'authenticated' : 'anonymous');
      if (event === 'SIGNED_OUT') {
        queryClient.clear();
      }
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && nextSession?.user && supabase) {
        // Best-effort shared-profile sync (platform_core): ensure a preferences
        // row exists with the on-device language. Never overwrites web choices
        // (ignoreDuplicates) and never blocks auth on failure.
        const client = supabase;
        void client
          .from('user_preferences')
          .upsert(
            { user_id: nextSession.user.id, language: useAppStore.getState().language },
            { onConflict: 'user_id', ignoreDuplicates: true },
          )
          .then(() => undefined, () => undefined);
      }
      if (event === 'PASSWORD_RECOVERY') {
        router.push('/(auth)/reset-password');
      }
    });

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;

    const handleAppState = (state: AppStateStatus) => {
      if (state === 'active') {
        void client.auth.startAutoRefresh();
      } else {
        void client.auth.stopAutoRefresh();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) {
      return {
        error:
          'Supabase is not configured in this build. Add the project URL and publishable key to enable authentication.',
      };
    }

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      return { error: friendlyAuthError(authError) };
    }
    return { error: null };
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, displayName: string): Promise<AuthResult> => {
      if (!supabase) {
        return {
          error:
            'Supabase is not configured in this build. Add the project URL and publishable key to enable registration.',
        };
      }

      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          // Keys read by platform_core handle_new_user trigger: full_name + language.
          data: {
            display_name: displayName.trim(),
            full_name: displayName.trim(),
            language: useAppStore.getState().language,
          },
          emailRedirectTo: redirectUrl('verify-email'),
        },
      });

      if (authError) {
        return { error: friendlyAuthError(authError) };
      }

      return {
        error: null,
        needsConfirmation: Boolean(data.user && !data.session),
      };
    },
    [],
  );

  const signOut = useCallback(async (): Promise<AuthResult> => {
    if (!supabase) return { error: null };
    const { error: authError } = await supabase.auth.signOut();
    return { error: authError ? friendlyAuthError(authError) : null };
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) {
      return {
        error:
          'Password reset needs a configured Supabase project and mail provider. Nothing was sent.',
      };
    }

    const { error: authError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: redirectUrl('reset-password'),
    });

    if (authError) {
      return { error: friendlyAuthError(authError) };
    }
    return { error: null };
  }, []);

  const resendVerification = useCallback(async (email: string): Promise<AuthResult> => {
    if (!supabase) {
      return { error: 'Email delivery is not configured. Nothing was sent.' };
    }

    const { error: authError } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: redirectUrl('verify-email') },
    });

    if (authError) {
      return { error: friendlyAuthError(authError) };
    }
    return { error: null };
  }, []);

  const updateDisplayName = useCallback(async (displayName: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Sign in with a configured backend to sync your profile.' };

    const trimmed = displayName.trim();
    const { error: authError } = await supabase.auth.updateUser({
      data: { display_name: trimmed, full_name: trimmed },
    });
    if (authError) return { error: friendlyAuthError(authError) };
    // Best-effort shared profile sync (own-row update; role column is not granted).
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('profiles')
        .update({ full_name: trimmed })
        .eq('id', user.id)
        .then(() => undefined, () => undefined);
    }
    return { error: null };
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'Password updates require a configured backend.' };
    const { error: authError } = await supabase.auth.updateUser({ password });
    return { error: authError ? friendlyAuthError(authError) : null };
  }, []);

  const exchangeCode = useCallback(async (code: string): Promise<AuthResult> => {
    if (!supabase) return { error: 'This reset link cannot be used in local preview mode.' };
    const { error: authError } = await supabase.auth.exchangeCodeForSession(code);
    return { error: authError ? friendlyAuthError(authError) : null };
  }, []);

  const refreshSession = useCallback(async () => {
    if (!supabase) return;
    const { data, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      setError(friendlyAuthError(sessionError));
      return;
    }
    setSession(data.session);
    setStatus(data.session ? 'authenticated' : 'anonymous');
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      session,
      user: session?.user ?? null,
      isConfigured: isSupabaseConfigured,
      error,
      signIn,
      signUp,
      signOut,
      resetPassword,
      resendVerification,
      updateDisplayName,
      updatePassword,
      exchangeCode,
      refreshSession,
    }),
    [
      status,
      session,
      error,
      signIn,
      signUp,
      signOut,
      resetPassword,
      resendVerification,
      updateDisplayName,
      updatePassword,
      exchangeCode,
      refreshSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}

export function useSessionUser() {
  return useAuth().user;
}
