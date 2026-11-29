import { Suspense } from "react";
import { UserDetail, UserDetailSkeleton } from "@/components/user-detail";

export default function UserPage({ params }: PageProps<"/users/[userId]">) {
  return (
    <Suspense fallback={<UserDetailSkeleton />}>
      {params.then(({ userId }) => (
        <UserDetail userId={Number(userId)} />
      ))}
    </Suspense>
  );
}
