'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Lock, LogIn, ShieldAlert } from 'lucide-react';
import { getBrowserSupabaseClient, isBrowserSupabaseConfigured } from '@/lib/supabase/client';
import { AdminDashboard } from './AdminDashboard';

export function AdminApp() {
  const configured = isBrowserSupabaseConfigured();
  const supabase = useMemo(() => (configured ? getBrowserSupabaseClient() : null), [configured]);

  const [checking, setChecking] = useState(configured);
  const [authorizedEmail, setAuthorizedEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const verifyCurrentSession = useCallback(async () => {
    if (!supabase) {
      setChecking(false);
      return;
    }

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      setAuthorizedEmail(null);
      setChecking(false);
      return;
    }

    const { data: isAdmin, error } = await supabase.rpc('is_admin');
    if (error || isAdmin !== true) {
      await supabase.auth.signOut();
      setAuthorizedEmail(null);
      setAuthError('Access denied');
      setChecking(false);
      return;
    }

    setAuthError('');
    setAuthorizedEmail(session.user.email ?? 'Admin');
    setChecking(false);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    (async () => {
      await verifyCurrentSession();
    })();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT' || !session) {
        setAuthorizedEmail(null);
        setChecking(false);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
        const { data: isAdmin, error } = await supabase.rpc('is_admin');
        if (!mounted) return;
        if (error || isAdmin !== true) {
          await supabase.auth.signOut();
          setAuthorizedEmail(null);
          setAuthError('Access denied');
          setChecking(false);
          return;
        }
        setAuthError('');
        setAuthorizedEmail(session.user.email ?? 'Admin');
        setChecking(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, verifyCurrentSession]);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setIsSubmitting(true);
    setAuthError('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.session) {
      setIsSubmitting(false);
      setAuthError('Invalid email or password.');
      return;
    }

    const { data: isAdmin, error: rpcError } = await supabase.rpc('is_admin');
    if (rpcError || isAdmin !== true) {
      await supabase.auth.signOut();
      setAuthorizedEmail(null);
      setAuthError('Access denied');
      setIsSubmitting(false);
      return;
    }

    setAuthorizedEmail(data.session.user.email ?? email.trim());
    setIsSubmitting(false);
  };

  const handleGoogleSignIn = async () => {
    if (!supabase) return;
    setAuthError('');
    setIsSubmitting(true);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/admin`,
      },
    });

    if (error) {
      setIsSubmitting(false);
      setAuthError('Unable to start Google sign-in.');
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthorizedEmail(null);
    setAuthError('');
  };

  if (!configured || !supabase) {
    return (
      <main className="flex min-h-[100svh] items-center justify-center bg-espresso px-4 py-12 text-cream">
        <div className="w-full max-w-md rounded-[4px] border border-gold/40 bg-cream p-8 text-espresso">
          <p className="text-xs font-bold tracking-[0.14em] text-espresso/70 uppercase">
            Configuration Required
          </p>
          <h1 className="mt-2 text-3xl text-espresso">Export Desk Admin</h1>
          <p className="mt-4 text-sm leading-relaxed text-espresso/85">
            Set <code className="font-mono font-bold">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code className="font-mono font-bold">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in your
            environment configuration to sign in.
          </p>
        </div>
      </main>
    );
  }

  if (checking) {
    return (
      <main className="flex min-h-[100svh] items-center justify-center bg-espresso px-4 text-cream">
        <p className="text-base font-semibold text-cream/85">Verifying admin session...</p>
      </main>
    );
  }

  if (authorizedEmail) {
    return (
      <AdminDashboard
        supabase={supabase}
        userEmail={authorizedEmail}
        onSignOut={handleSignOut}
      />
    );
  }

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-espresso px-4 py-12 text-cream">
      <div className="w-full max-w-md rounded-[4px] border border-gold/35 bg-cream p-7 text-espresso sm:p-9">
        <div className="flex items-center gap-2.5 text-espresso">
          <Lock className="h-5 w-5 text-espresso" aria-hidden="true" />
          <p className="text-xs font-bold tracking-[0.14em] text-espresso/75 uppercase">
            Buna Ridge Coffee Export
          </p>
        </div>

        <h1 className="mt-3 text-3xl text-espresso sm:text-4xl">Admin Sign In</h1>
        <p className="mt-2 text-sm text-espresso/80">
          Authorized export desk personnel only.
        </p>

        {authError && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2.5 rounded-[4px] border-2 border-espresso bg-gold/25 px-4 py-3 text-sm font-bold text-espresso"
          >
            <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handlePasswordSignIn} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-bold text-espresso">
              Email address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-sm font-bold text-espresso">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[48px] w-full rounded-[4px] border border-espresso/30 bg-cream px-3.5 py-2.5 text-base text-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[4px] border-2 border-gold bg-gold px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-gold/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? 'Signing in...' : 'Sign in'}</span>
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs font-bold tracking-[0.08em] text-espresso/50 uppercase">
          <span className="h-px flex-1 bg-espresso/20" />
          <span>or</span>
          <span className="h-px flex-1 bg-espresso/20" />
        </div>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleGoogleSignIn}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[4px] border-2 border-espresso bg-cream px-6 py-3 text-base font-bold text-espresso transition-colors duration-150 hover:bg-espresso hover:text-cream disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-espresso"
        >
          <span>Continue with Google</span>
        </button>
      </div>
    </main>
  );
}
