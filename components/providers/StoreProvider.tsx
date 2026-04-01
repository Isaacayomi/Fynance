"use client";

import {
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/lib/store/store";

export default function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Keep the server and first client render aligned, then hydrate from storage.
  const store = useMemo(
    () => (isHydrated ? makeStore() : null),
    [isHydrated],
  );

  if (!store) {
    return null;
  }

  return <Provider store={store}>{children}</Provider>;
}
