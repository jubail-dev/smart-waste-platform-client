"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

type VerifiedSession = Awaited<ReturnType<typeof authClient.getSession>>["data"];

type VerifiedSessionState = {
  session: VerifiedSession;
  isPending: boolean;
  error: unknown;
};

/**
 * Loads the session directly from Better Auth with cookie cache disabled.
 *
 * `useSession()` reads a shared client-side atom that can still hold a stale
 * `null` value immediately after sign-in, causing protected layout guards to
 * redirect to /login before the atom's deferred refresh completes.
 */
export function useVerifiedSession(): VerifiedSessionState {
  const [state, setState] = useState<VerifiedSessionState>({
    session: null,
    isPending: true,
    error: null,
  });

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const result = await authClient.getSession({
          query: { disableCookieCache: true },
        });
        if (!active) return;
        setState({
          session: result.data ?? null,
          isPending: false,
          error: result.error ?? null,
        });
      } catch (error) {
        if (!active) return;
        setState({ session: null, isPending: false, error });
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
