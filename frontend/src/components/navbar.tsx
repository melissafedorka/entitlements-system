"use client";

import { Suspense, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { ViewingDatePicker } from "@/components/viewing-date-picker";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { useViewingDate } from "@/hooks/use-viewing-date";
import Link from "next/link";

function HomeLink() {
  const { withViewingDate } = useViewingDate();

  return (
    <Link className="flex flex-col" href={withViewingDate("/")}>
      <h1 className="text-2xl font-semibold [font-variation-settings:'opsz'_96]">
        Entitlements
      </h1>
      <span className="hidden text-[0.7rem] font-semibold uppercase tracking-widest text-brand sm:inline">
        Subscription Admin
      </span>
    </Link>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Ensure the component is mounted before rendering the theme toggle to avoid hydration mismatch
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="size-9" aria-hidden="true" />;
  }

  return (
    <AnimatedThemeToggler
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      onThemeChange={setTheme}
      className="flex size-9 items-center cursor-pointer justify-center rounded-full border transition-colors hover:border-foreground/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4"
    />
  );
}

export function Navbar() {
  return (
    <header className="flex justify-between items-center border-b-[3px] border-double border-foreground/70 px-6 py-3">
      <Suspense>
        <HomeLink />
      </Suspense>
      <div className="flex items-center gap-4">
        <Suspense>
          <ViewingDatePicker />
        </Suspense>
        <ThemeToggle />
      </div>
    </header>
  );
}
