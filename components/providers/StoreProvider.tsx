"use client";

import { useMemo, type ReactNode } from "react";
import { Provider } from "react-redux";

import { makeStore } from "@/lib/store/store";

export default function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const store = useMemo(() => makeStore(), []);

  return <Provider store={store}>{children}</Provider>;
}
