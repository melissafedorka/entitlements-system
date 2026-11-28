import { useViewingDate } from "@/hooks/use-viewing-date";
import { api, SWR_KEYS, unwrap } from "@/lib/api";
import type { UserCreate, UserRead } from "@/types";
import { useSWRConfig } from "swr";

export function useCreateUser() {
  const { mutate } = useSWRConfig();
  const { asOfParam } = useViewingDate();

  return async function createUser(body: UserCreate): Promise<UserRead> {
    const user = unwrap(await api.POST("/users", { body }));
    await mutate(SWR_KEYS.users(asOfParam));
    return user;
  };
}
