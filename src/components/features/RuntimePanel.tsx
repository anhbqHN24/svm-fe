"use client";
import { useState } from "react";
import { svmApi } from "@/lib/api";
import { toast } from "sonner";
import { AccountView, Address } from "@/types";
import { Search, Loader2, Play, Terminal, Database } from "lucide-react";
import MemoryGrid from "./MemoryGrid";

import axious, { AxiosError } from "axios";

interface RuntimePanelProps {
  knownAccounts: Record<Address, AccountView>;
  onAccountUpdate: (addr: Address, acc: AccountView) => void;
}

export default function RuntimePanel({
  knownAccounts,
  onAccountUpdate,
}: RuntimePanelProps) {
  // --- READ STATE ---
  const [readAddr, setReadAddr] = useState("");
  const [loadingSearch, setLoadingSearch] = useState(false);

  // --- EXECUTE STATE ---
  const [execProg, setExecProg] = useState("");
  const [execDataAddr, setExecDataAddr] = useState("");
  const [execP1, setExecP1] = useState("");
  const [execP2, setExecP2] = useState("");
  const [loadingExec, setLoadingExec] = useState(false);
  const [logs, setLogs] = useState<{ lines: string[]; cost: number | null }>({
    lines: [],
    cost: null,
  });
  const [displayVisualizer, setDisplayVisualizer] = useState(false);

  const handleRead = async () => {
    if (!readAddr) return toast.error("Enter an address");
    setLoadingSearch(true);
    try {
      const res = await svmApi.read(readAddr);
      if (res.data) {
        onAccountUpdate(res.data.key, res.data); // Update global state
        toast.success("Account loaded into memory");
      }
    } catch {
      toast.error("Account not found");
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleExecute = async () => {
    if (!execProg) return toast.error("Program Address required");
    setLoadingExec(true);
    try {
      const p1 = isNaN(Number(execP1)) ? execP1 : Number(execP1);
      const p2 = isNaN(Number(execP2)) ? execP2 : Number(execP2);

      const res = await svmApi.execute({
        prog_addr: execProg,
        data_addr: execDataAddr || undefined,
        params: { param_1: p1, param_2: p2 },
      });

      if (res.data) {
        setLogs({ lines: res.data.logs, cost: res.data.compute_cost });
        toast.success(`Executed! Cost: ${res.data.compute_cost} CU`);
        if (execDataAddr) {
          const updated = await svmApi.read(execDataAddr);
          if (updated.data) onAccountUpdate(execDataAddr, updated.data);
        }
      }
    } catch (e: unknown) {
      if (axious.isAxiosError(e)) {
        // The error is an Axios error
        const axiosError = e as AxiosError;
        console.error("Axios error:", axiosError.message);

        if (axiosError.response) {
          // The request was made and the server responded with a status code
          // that falls out of the range of 2xx

          const errorMessage =
            (axiosError.response?.data as Record<string, unknown>)?.message ||
            "Unknown error";
          toast.error("Action Failed: " + errorMessage);
        } else if (axiosError.request) {
          // The request was made but no response was received
          console.error("No response received:", axiosError.request);
        } else {
          // Something happened in setting up the request that triggered an Error
          console.error("Error details:", axiosError.message);
        }
      }
    } finally {
      setLoadingExec(false);
    }
  };

  const VisualilzerMemoryGrid = () => {
    return (
      <div className="flex flex-col h-full">
        {/* MOBILE VIEW: POPUP MODAL WITH MEMORY GRID */}
        <div className="p-4 border-b border-slate-800 bg-slate-900 flex justify-between items-center">
          <h3 className="font-bold text-slate-200 flex items-center gap-2">
            <Database size={18} className="text-blue-400" /> Global Memory State
          </h3>
          <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">
            {Object.keys(knownAccounts).length} Accounts Loaded
          </span>
        </div>
        <div className="p-4 bg-slate-950/30 overflow-hidden">
          <MemoryGrid accounts={knownAccounts} />
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-12 gap-6 lg:h-[calc(100vh-140px)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* LEFT COLUMN: CONTROLS (SEARCH & EXECUTE) */}
      <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar">
        {/* BLOCK 1: SEARCH / READ */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-lg">
          <h3 className="text-teal-400 font-bold flex items-center gap-2 mb-4">
            <Search size={18} /> Network Explorer
          </h3>
          <div className="flex gap-2">
            <input
              value={readAddr}
              onChange={(e) => setReadAddr(e.target.value)}
              placeholder="Search Account Address..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 text-sm text-white outline-none focus:border-teal-500"
              onKeyDown={(e) => e.key === "Enter" && handleRead()}
            />
            <button
              onClick={handleRead}
              disabled={loadingSearch}
              className="bg-teal-600 hover:bg-teal-500 text-white p-2 rounded-lg transition-colors"
            >
              {loadingSearch ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <Search size={20} />
              )}
            </button>
          </div>
        </div>

        {/* BLOCK 2: EXECUTION ENGINE */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-lg flex-1 flex flex-col">
          <h3 className="text-purple-400 font-bold flex items-center gap-2 mb-4">
            <Play size={18} /> Execution Engine
          </h3>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-500 font-bold uppercase">
                Program Address
              </label>
              <input
                value={execProg}
                onChange={(e) => setExecProg(e.target.value)}
                placeholder="Program Address (Base58)"
                className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:border-purple-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 font-bold uppercase">
                Data Account (Optional)
              </label>
              <input
                value={execDataAddr}
                onChange={(e) => setExecDataAddr(e.target.value)}
                placeholder="Storage Address"
                className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:border-purple-500 outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 font-bold uppercase">
                  Param 1 (R1)
                </label>
                <input
                  value={execP1}
                  onChange={(e) => setExecP1(e.target.value)}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 font-bold uppercase">
                  Param 2 (R2)
                </label>
                <input
                  value={execP2}
                  onChange={(e) => setExecP2(e.target.value)}
                  className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none"
                />
              </div>
            </div>

            <button
              onClick={handleExecute}
              disabled={loadingExec}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-purple-900/40 transition-all active:scale-95 flex justify-center items-center gap-2 mt-2"
            >
              {loadingExec ? (
                <Loader2 className="animate-spin" />
              ) : (
                "RUN PROGRAM"
              )}
            </button>
          </div>

          {/* CONSOLE OUTPUT */}
          <div className="mt-6 flex-1 flex flex-col bg-black rounded-lg border border-slate-800 p-3 min-h-[150px]">
            <div className="text-xs text-slate-500 border-b border-slate-800 pb-2 mb-2 flex justify-between">
              <span className="flex items-center gap-1">
                <Terminal size={12} /> Console Output
              </span>
              {logs.cost !== null && (
                <span className="text-yellow-500">Cost: {logs.cost} CU</span>
              )}
            </div>
            <div className="font-mono text-xs overflow-y-auto flex-1 text-green-400 space-y-1">
              {logs.lines.length === 0 ? (
                <span className="text-slate-700 italic">
                  Ready for execution...
                </span>
              ) : (
                logs.lines.map((l, i) => <div key={i}>{l}</div>)
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        className="lg:hidden border border-slate-800 p-5 rounded-full fixed bottom-10 right-10 hover:cursor-pointer bg-slate-900/70 backdrop-blur-md text-blue-400 shadow-lg shadow-blue-900/30 transition-all active:scale-95 z-20"
        onClick={() => setDisplayVisualizer(!displayVisualizer)}
      >
        <Database size={24} />
      </div>
      {displayVisualizer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDisplayVisualizer(false)}
          />
          <div className="relative w-full max-w-6xl h-[85vh] flex flex-col bg-black border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
            <VisualilzerMemoryGrid />
          </div>
        </div>
      )}

      {/* RIGHT COLUMN: MEMORY GRID (VISUALIZER) */}
      <div className="hidden lg:inline col-span-12 lg:col-span-8 flex flex-col bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
        <VisualilzerMemoryGrid />
      </div>
    </div>
  );
}
