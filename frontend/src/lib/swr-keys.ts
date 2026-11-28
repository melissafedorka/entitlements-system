export function isUsersListKey(key: unknown) {
  return Array.isArray(key) && key[0] === "users" && key.length === 2;
}
