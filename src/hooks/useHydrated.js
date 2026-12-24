import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// Portal hedefi olan document.body sunucuda yoktur.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
