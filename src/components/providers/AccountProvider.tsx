"use client";

import { useConvexAuth, useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { api } from "../../../convex/_generated/api";

export type Account = NonNullable<FunctionReturnType<typeof api.users.me>>;

const AccountContext = createContext<Account | null>(null);

export function useAccount() {
  const account = useContext(AccountContext);
  if (!account) throw new Error("useAccount must be used inside AccountProvider");
  return account;
}

/**
 * Holds the page back until the person's record exists and they have picked a role, so nothing
 * below ever queries on behalf of a half-created account.
 */
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const account = useQuery(api.users.me, isAuthenticated ? {} : "skip");
  const syncMe = useMutation(api.users.syncMe);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) return;
    setFailed(false);
    syncMe({}).catch(() => setFailed(true));
  }, [isAuthenticated, syncMe, attempt]);

  // New invitations are attached by syncMe, so an open page asks again now and then.
  useEffect(() => {
    if (!isAuthenticated) return;
    const again = () => {
      if (document.visibilityState === "visible") syncMe({}).catch(() => {});
    };
    const id = setInterval(again, 60_000);
    document.addEventListener("visibilitychange", again);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", again);
    };
  }, [isAuthenticated, syncMe]);

  // Clerk says signed in (the route is protected) but Convex would not accept the token.
  const [rejected, setRejected] = useState(false);
  useEffect(() => {
    if (isLoading || isAuthenticated) return setRejected(false);
    const id = setTimeout(() => setRejected(true), 6000);
    return () => clearTimeout(id);
  }, [isLoading, isAuthenticated]);

  const needsRole = !!account && !account.role && pathname !== "/welcome";
  useEffect(() => {
    if (needsRole) router.replace(`/welcome?next=${encodeURIComponent(pathname)}`);
  }, [needsRole, pathname, router]);

  if (rejected || (failed && !account)) {
    return (
      <div className="grid min-h-dvh place-items-center p-6">
        <div className="max-w-sm space-y-4">
          <h1 className="display text-2xl">We could not load your account</h1>
          <p className="text-muted-foreground">Check your connection, then try again.</p>
          <Button onClick={() => (rejected ? window.location.reload() : setAttempt((n) => n + 1))}>
            Try again
          </Button>
        </div>
      </div>
    );
  }
  if (!account || needsRole) return <Loading full label="Opening your workspace" />;
  return <AccountContext.Provider value={account}>{children}</AccountContext.Provider>;
}
