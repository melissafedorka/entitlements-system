import { api, unwrap } from "@/lib/api";
import { isUsersListKey } from "@/lib/swr-keys";
import type { UserCreate, UserRead } from "@/types";
import { useSWRConfig } from "swr";

export function useCreateUser() {
  const { mutate } = useSWRConfig();

  return async function createUser(body: UserCreate): Promise<UserRead> {
    const user = unwrap(await api.POST("/users", { body }));
    await mutate(isUsersListKey);
    return user;
  };
}
