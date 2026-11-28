"use client";

import { Suspense, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ViewingDatePicker } from "@/components/viewing-date-picker";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import Link from "next/link";

export function Navbar() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="size-9" aria-hidden="true" />;
  }

  return (
    <header className="flex justify-between items-center border-b-[3px] border-double border-foreground/70 px-6 py-3">
      <Link className="flex flex-col" href="/">
        <h1 className="text-2xl font-semibold [font-variation-settings:'opsz'_96]">
          Entitlements
        </h1>
        <span className="hidden text-[0.7rem] font-semibold uppercase tracking-widest text-brand sm:inline">
          Subscription Admin
        </span>
      </Link>
      <div className="flex items-center gap-4">
        <Suspense>
          <ViewingDatePicker />
        </Suspense>
        {mounted && (
          <AnimatedThemeToggler
            theme={resolvedTheme === "dark" ? "dark" : "light"}
            onThemeChange={setTheme}
            className="flex size-9 items-center cursor-pointer justify-center rounded-full border transition-colors hover:border-foreground/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4"
          />
        )}
      </div>
    </header>
  );
}
