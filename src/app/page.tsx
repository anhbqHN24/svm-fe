"use client";
import { useEffect, useState } from "react";
import MemoryGrid from "@/components/features/MemoryGrid";
import ActionPanel from "@/components/features/ActionPanel";
import { AccountView, Address } from "@/types";
import { toast, Toaster } from "sonner";
import { svmApi } from "@/lib/api";

export default function Home() {
  // Vì backend không có API "Get All", ta dùng state client để lưu các account đã biết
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
      } catch (e: unknown) {
        const error = e as {
          response?: { data?: { message?: string } };
        } & Error;
        toast.error(
          "Read Failed: " + (error.response?.data?.message || error.message),
        );
      }
    };
    loadAccounts();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans selection:bg-teal-500/30">
      <Toaster position="top-right" theme="dark" />

      <header className="max-w-7xl mx-auto mb-10 flex flex-col md:flex-row justify-between items-end border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-purple-500">
            SVM Whiteboard
          </h1>
          <p className="text-slate-500 mt-2">
            Interactive Visualization for Solana Virtual Machine Learning
          </p>
        </div>
        <div className="text-right text-xs text-slate-600 font-mono mt-4 md:mt-0">
          Backend Status: <span className="text-green-500">● Live</span> (Port
          :9924)
        </div>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Controls */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <ActionPanel onAccountUpdate={updateAccount} />
        </div>

        {/* RIGHT COLUMN: Visualizer */}
        <div className="lg:col-span-6">
          <MemoryGrid accounts={knownAccounts} />

          {/* Quick Tips */}
          <div className="mt-8 p-4 bg-blue-900/10 border border-blue-900/30 rounded-lg text-sm text-blue-200/70">
            <h4 className="font-bold text-blue-300 mb-1">Quick Guide:</h4>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                Use <b>Read</b> to load the Genesis Account (check your terminal
                for address).
              </li>
              <li>
                Use <b>Write</b> to deploy Programs or create Data Accounts.
              </li>
              <li>
                <b>Execute</b> runs code. Ensure you copy the correct Program
                Address.
              </li>
              <li>
                Data is ephemeral (in-memory only). Restarting backend wipes
                data.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
