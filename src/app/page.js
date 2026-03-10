"use client";
import Dashboard from "@/components/Dashboard";
import { useQuickEntry } from "@/context/QuickEntryContext";

export default function Home() {
  const { activeForm } = useQuickEntry();

  return (
    <main>
      {!activeForm && <Dashboard />}
    </main>
  );
}
