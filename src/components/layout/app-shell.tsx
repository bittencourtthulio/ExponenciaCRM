"use client";

import { Sidebar } from "./sidebar";
import { Header } from "./header";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Sidebar />
      <Header />
      <main className="ml-64 mt-16 flex h-[calc(100vh-4rem)] flex-col bg-gray-50 p-6">
        {children}
      </main>
    </>
  );
}
