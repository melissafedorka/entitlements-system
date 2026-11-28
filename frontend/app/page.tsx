import { Navbar } from "@/components/navbar";
import { UsersSidebar } from "@/components/users-sidebar";

export default function Home() {
  return (
    <div className="flex h-dvh flex-col">
      <Navbar />
      <div className="flex min-h-0 flex-1">
        <UsersSidebar />
      </div>
    </div>
  );
}
