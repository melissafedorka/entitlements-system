"use client";

import { useTheme } from "next-themes";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

export function Navbar() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="flex justify-between items-center border-b-[3px] border-double border-foreground/70 px-6 py-1">
      <div className="flex flex-col">
        <h1 className="text-2xl font-semibold [font-variation-settings:'opsz'_96]">
          Entitlements
        </h1>
        <span className="hidden text-[0.7rem] font-semibold uppercase tracking-widest text-brand sm:inline">
          Subscription Admin
        </span>
      </div>
      <AnimatedThemeToggler
        theme={resolvedTheme === "dark" ? "dark" : "light"}
        onThemeChange={setTheme}
        className="flex size-9 items-center cursor-pointer justify-center rounded-full border transition-colors hover:border-foreground/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4"
      />
    </header>
  );
}
