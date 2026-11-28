"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { UserDetail } from "@/components/user-detail";
import { UsersSidebar } from "@/components/users-sidebar";

export function UsersView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedId = Number(searchParams.get("user")) || null;

  function selectUser(userId: number) {
    const params = new URLSearchParams(searchParams);
    params.set("user", String(userId));
    router.push(`${pathname}?${params}`, { scroll: false });
  }

  return (
    <div className="flex min-h-0 flex-1">
      <UsersSidebar selectedId={selectedId} onSelect={selectUser} />
      <UserDetail userId={selectedId} />
    </div>
  );
}
