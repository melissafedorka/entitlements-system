import { api, unwrap } from "@/lib/api";
import useSWR from "swr";

export function useUsers() {
  return useSWR("users", async () => unwrap(await api.GET("/users")));
}
