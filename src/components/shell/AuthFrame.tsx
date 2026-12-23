import Link from "next/link";
import { Logo } from "./Logo";

export function AuthFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col justify-between gap-10 border-line p-6 sm:p-10 lg:border-r">
        <Link href="/" aria-label="CodeSync front page" className="w-fit">
          <Logo />
        </Link>
        <div className="hidden lg:block">
          <p className="display max-w-md text-5xl leading-none">Bring the problem. The room is ready.</p>
          <div className="ticks draw-in mt-10 h-6 border-b border-line" />
        </div>
        <p className="hidden text-sm text-muted-foreground lg:block">
          You only ever see interviews and assignments you are part of.
        </p>
      </div>
      <main className="grid place-items-start justify-center p-6 lg:place-items-center">{children}</main>
    </div>
  );
}
