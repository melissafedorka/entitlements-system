export function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="border-b border-foreground/70 pb-2 text-2xl font-semibold tracking-tight">
      {children}
    </h3>
  );
}
