"use client";
import { useEffect, useState } from "react";
import { AccountView, Address } from "@/types";
import { Toaster } from "sonner";
import { svmApi } from "@/lib/api";
import { Code2, Globe, Laptop2 } from "lucide-react";

// Components
import IDEPanel from "@/components/features/IDEPanel";
import RuntimePanel from "@/components/features/RuntimePanel";

type Mode = "IDE" | "RUNTIME";

export default function Home() {
  const [mode, setMode] = useState<Mode>("RUNTIME");
  const [knownAccounts, setKnownAccounts] = useState<
    Record<Address, AccountView>
  >({});

  const updateAccount = (addr: Address, acc: AccountView) => {
    setKnownAccounts((prev) => ({ ...prev, [addr]: acc }));
  };

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const res = await svmApi.getAll();
        if (res.data) {
          setKnownAccounts(
            res.data.reduce(
              (acc, account) => {
                acc[account.key] = account;
                return acc;
              },
              {} as Record<Address, AccountView>,
            ),
          );
        }
      } catch {
        console.error("Failed to load initial accounts");
      }
    };
    loadAccounts();
  }, []);

  return (
    <main className="h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans selection:bg-teal-500/30 flex flex-col">
      <Toaster position="top-right" theme="dark" />

      {/* HEADER & NAV */}
      <header className="py-2 border-b border-slate-800 bg-slate-900/50 flex flex-col md:flex-row md:items-center md:justify-between px-6 md:shrink-0 backdrop-blur-md z-10">
        <div className="w-fit flex items-center gap-3">
          <div className="bg-gradient-to-br from-teal-400 to-purple-500 p-2 rounded-lg">
            <Laptop2 size={20} className="text-slate-950" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-purple-500">
              SVM Whiteboard
            </h1>
            <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
              Development Environment
            </p>
          </div>
        </div>

        {/* MODE SWITCHER */}
        <div className="w-fit self-center mt-4 md:mt-0 flex bg-slate-950 p-1 rounded-lg border border-slate-800">
          <button
            onClick={() => setMode("RUNTIME")}
            className={`flex items-center gap-2 px-6 py-2 rounded-md text-sm font-bold transition-all ${mode === "RUNTIME" ? "bg-slate-800 text-purple-400 shadow-md" : "text-slate-500 hover:text-slate-300"}`}
          >
            <Globe size={16} /> RUNTIME EXPLORER
          </button>
          <button
            onClick={() => setMode("IDE")}
            className={`flex items-center gap-2 px-6 py-2 rounded-md text-sm font-bold transition-all ${mode === "IDE" ? "bg-slate-800 text-teal-400 shadow-md" : "text-slate-500 hover:text-slate-300"}`}
          >
            <Code2 size={16} /> PROGRAM EDITOR
          </button>
        </div>

        <div className="text-xs text-slate-600 font-mono hidden md:block">
          v2.0.0
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 p-6 overflow-y-auto relative">
        {mode === "IDE" ? (
          <IDEPanel onAccountUpdate={updateAccount} />
        ) : (
          <RuntimePanel
            knownAccounts={knownAccounts}
            onAccountUpdate={updateAccount}
          />
        )}
      </div>
    </main>
  );
}
