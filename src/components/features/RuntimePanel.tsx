"use client";
import { useState } from "react";
import { svmApi } from "@/lib/api";
import { toast } from "sonner";
import { AccountView, Address } from "@/types";
import {
  Search,
  Loader2,
  Play,
  Terminal,
  Database,
  FileCode,
  Cpu,
  Wallet,
  X,
} from "lucide-react";
import MemoryGrid from "./MemoryGrid";

import axious, { AxiosError } from "axios";
import { ParamType } from "@/types/constant";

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
  const [searchResult, setSearchResult] = useState<AccountView | null>(null);

  // --- EXECUTE STATE ---
  const [execProg, setExecProg] = useState("");
  const [p1Data, setP1Data] = useState({ value: "", type: 0 });
  const [p2Data, setP2Data] = useState({ value: "", type: 0 });
  const [loadingExec, setLoadingExec] = useState(false);
  const [logs, setLogs] = useState<{ lines: string[]; cost: number | null }>({
    lines: [],
    cost: null,
  });
  const [displayVisualizer, setDisplayVisualizer] = useState(false);

  const handleRead = async () => {
    if (!readAddr) return toast.error("Enter an address");
    setLoadingSearch(true);
    setSearchResult(null);
    try {
      const res = await svmApi.read(readAddr);
      if (res.data) {
        setSearchResult(res.data);
        toast.success("Found account data");
      }
    } catch {
      toast.error("Account not found");
      setSearchResult(null);
    } finally {
      setLoadingSearch(false);
    }
  };

  const handleExecute = async () => {
    if (!execProg) return toast.error("Program Address required");
    setLoadingExec(true);
    try {
      const parseVal = (val: string) =>
        isNaN(Number(val)) || val === "" ? val : Number(val);

      const res = await svmApi.execute({
        prog_addr: execProg,
        params: {
          param_1: {
            value:
              p1Data.type === ParamType.Primitive
                ? parseVal(p1Data.value)
                : p1Data.value,
            type: p1Data.type,
          },
          param_2: {
            value:
              p2Data.type === ParamType.Primitive
                ? parseVal(p2Data.value)
                : p2Data.value,
            type: p2Data.type,
          },
        },
      });

      if (res.data) {
        setLogs({ lines: res.data.logs, cost: res.data.compute_cost });
        toast.success(`Executed! Cost: ${res.data.compute_cost} CU`);
        if (p1Data.type === ParamType.Address) {
          const updated = await svmApi.read(p1Data.value);
          if (updated.data) onAccountUpdate(p1Data.value, updated.data);
        }
        if (p2Data.type === ParamType.Address) {
          const updated = await svmApi.read(p2Data.value);
          if (updated.data) onAccountUpdate(p2Data.value, updated.data);
        }
      }
    } catch (e: unknown) {
      if (axious.isAxiosError(e)) {
        // The error is an Axios error
        const axiosError = e as AxiosError;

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
          <div className="flex gap-2 mb-4">
            <input
              value={readAddr}
              onChange={(e) => setReadAddr(e.target.value)}
              placeholder="Search Address..."
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-teal-500 font-mono"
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

          {/* SEARCH RESULT DISPLAY */}
          {searchResult && (
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 relative animate-in fade-in zoom-in-95 duration-200">
              <button
                onClick={() => setSearchResult(null)}
                className="absolute top-3 right-3 text-slate-600 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>

              <div className="space-y-3">
                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                    <Wallet size={10} /> Address
                  </label>
                  <div className="font-mono text-xs text-teal-300 break-all select-all">
                    {searchResult.key}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">
                      Lamports
                    </label>
                    <div className="font-mono text-xs text-white">
                      {searchResult.lamports.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                      <Cpu size={10} /> Executable
                    </label>
                    <div
                      className={`font-mono text-xs font-bold ${searchResult.executable ? "text-green-400" : "text-slate-400"}`}
                    >
                      {searchResult.executable ? "YES" : "NO"}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">
                    Owner
                  </label>
                  <div className="font-mono text-xs text-slate-300 break-all">
                    {searchResult.owner || "System"}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                    <FileCode size={10} /> Data (Hex)
                  </label>
                  <div className="bg-black/50 border border-slate-800 rounded p-2">
                    <p className="font-mono text-[10px] text-slate-400 break-all max-h-32 overflow-y-auto custom-scrollbar leading-relaxed">
                      {searchResult.data_hex || (
                        <span className="italic opacity-50">Empty data</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* BLOCK 2: EXECUTION ENGINE */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-lg flex-1 flex flex-col">
          <h3 className="text-purple-400 font-bold flex items-center gap-2 mb-4">
            <Play size={18} /> Execution Engine
          </h3>

          <div className="space-y-5">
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

            {/* Render 2 new Param Inputs */}
            <ParamInput
              label="Param 1 (param_1)"
              data={p1Data}
              setData={setP1Data}
            />
            <ParamInput
              label="Param 2 (param_2)"
              data={p2Data}
              setData={setP2Data}
            />

            <button
              onClick={handleExecute}
              disabled={loadingExec}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all active:scale-95 flex justify-center items-center gap-2 mt-2"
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

const ParamInput = ({
  label,
  data,
  setData,
}: {
  label: string;
  data: { value: string; type: number };
  setData: React.Dispatch<
    React.SetStateAction<{ value: string; type: number }>
  >;
}) => (
  <div className="space-y-2">
    <div className="flex justify-between items-end">
      <label className="text-xs text-slate-500 font-bold uppercase">
        {label}
      </label>
      <div className="flex bg-slate-950 border border-slate-800 rounded-lg p-0.5">
        <button
          onClick={() => setData({ ...data, type: 0 })}
          className={`px-2 py-1 text-[10px] rounded-md transition-all ${data.type === ParamType.Primitive ? "bg-purple-600 text-white shadow-sm" : "text-slate-500"}`}
        >
          PRIMITIVE
        </button>
        <button
          onClick={() => setData({ ...data, type: 1 })}
          className={`px-2 py-1 text-[10px] rounded-md transition-all ${data.type === ParamType.Address ? "bg-blue-600 text-white shadow-sm" : "text-slate-500"}`}
        >
          ADDRESS
        </button>
      </div>
    </div>
    <input
      value={data.value}
      onChange={(e) => setData({ ...data, value: e.target.value })}
      placeholder={
        data.type === ParamType.Primitive
          ? "Value (123 or 'abc')"
          : "Account Address"
      }
      className={`w-full bg-slate-950 border rounded-lg px-3 py-2 text-sm text-white font-mono outline-none transition-colors ${data.type === ParamType.Address ? "border-blue-900 focus:border-blue-500" : "border-slate-700 focus:border-purple-500"}`}
    />
  </div>
);
