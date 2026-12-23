"use client";

import { useAuth } from "@clerk/nextjs";
import { ConvexProviderWithAuth, ConvexReactClient, useConvexAuth } from "convex/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { retryDelay, withRetries } from "@/lib/retry";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

// Goes up by one each time logging in to Convex has to start again.
const LoginAttempt = createContext(0);

function useClerkForConvex() {
  const { isLoaded, isSignedIn, sessionId, getToken } = useAuth();
  const attempt = useContext(LoginAttempt);

  const latest = useRef(getToken);
  useEffect(() => {
    latest.current = getToken;
  }, [getToken]);

  // Convex logs in again whenever this function changes, so it changes only with the session or the attempt.
  const fetchAccessToken = useCallback(
    ({ forceRefreshToken }: { forceRefreshToken: boolean }) =>
      withRetries(() => latest.current({ template: "convex", skipCache: forceRefreshToken })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sessionId, attempt]
  );

  return useMemo(
    () => ({ isLoading: !isLoaded, isAuthenticated: isSignedIn ?? false, fetchAccessToken }),
    [isLoaded, isSignedIn, fetchAccessToken]
  );
}

/** Convex gives up for good after a failed login. While Clerk says signed in, keep asking. */
function KeepLoggedIn({ onRetry }: { onRetry: () => void }) {
  const { isSignedIn } = useAuth();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const failures = useRef(0);

  useEffect(() => {
    if (isAuthenticated) failures.current = 0;
    if (!isSignedIn || isLoading || isAuthenticated) return;
    const id = setTimeout(onRetry, retryDelay(failures.current++));
    return () => clearTimeout(id);
  }, [isSignedIn, isLoading, isAuthenticated, onRetry]);

  return null;
}

export default function ConvexClientProvider({ children }: { children: React.ReactNode }) {
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return (
    <LoginAttempt.Provider value={attempt}>
      <ConvexProviderWithAuth client={convex} useAuth={useClerkForConvex}>
        <KeepLoggedIn onRetry={retry} />
        {children}
      </ConvexProviderWithAuth>
    </LoginAttempt.Provider>
  );
}
