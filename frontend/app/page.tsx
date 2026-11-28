import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { UsersView } from "@/components/users-view";

export default function Home() {
  return (
    <div className="flex h-dvh flex-col">
      <Navbar />
      {/* UsersView reads search params, which Next requires inside a Suspense boundary. */}
      <Suspense>
        <UsersView />
      </Suspense>
    </div>
  );
}
