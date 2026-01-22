"use client";
import { useState } from "react";
import { svmApi } from "@/lib/api";
import { toast } from "sonner";
import { AccountView, Address } from "@/types";
import {
  Play,
  Search,
  PlusCircle,
  Loader2,
  Code2,
  Terminal,
  Shield,
  Wallet,
  Database,
  FileCode,
  X,
} from "lucide-react";
import EasyProgramBuilder from "./EasyProgramBuilder";
import { AnimatePresence, motion } from "framer-motion";

interface ActionPanelProps {
  onAccountUpdate: (addr: Address, acc: AccountView) => void;
}

type Tab = "READ" | "WRITE" | "EXECUTE";

export default function ActionPanel({ onAccountUpdate }: ActionPanelProps) {
  const [tab, setTab] = useState<Tab>("READ");
  const [loading, setLoading] = useState(false);

  const [logs, setLogs] = useState<{ lines: string[]; cost: number | null }>({
    lines: [],
    cost: null,
  });

  // --- READ STATE ---
  const [readAddr, setReadAddr] = useState("");
  const [searchedAccount, setSearchedAccount] = useState<AccountView | null>(
    null,
  );

  // --- WRITE STATE ---
  const [writeOwner, setWriteOwner] = useState("");
  const [writeData, setWriteData] = useState("[]");
  const [writeExec, setWriteExec] = useState(false); // Default to Data Account
  const [showBuilder, setShowBuilder] = useState(false);

  // --- EXECUTE STATE ---
  const [execProg, setExecProg] = useState("");
  const [execDataAddr, setExecDataAddr] = useState("");
  const [execP1, setExecP1] = useState<string>("");
  const [execP2, setExecP2] = useState<string>("");

  const handleNewLogs = (newLogs: string[], cost: number) => {
    setLogs({ lines: newLogs, cost });
  };

  const handleRead = async () => {
    if (!readAddr) return toast.error("Address required");
    setLoading(true);
    setSearchedAccount(null); // Reset cũ
    try {
      const res = await svmApi.read(readAddr);
      if (res.data) {
        setSearchedAccount(res.data); // Chỉ lưu vào state hiển thị, KHÔNG bắn ra ngoài
        toast.success("Account Found!");
      }
    } catch {
      toast.error("Account not found or Error");
      setSearchedAccount(null);
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchedAccount(null);
    setReadAddr("");
  };

  const handleWrite = async () => {
    setLoading(true);
    try {
      let parsedData;
      try {
        parsedData = JSON.parse(writeData);
      } catch {
        throw new Error("Invalid JSON array format for Data");
      }

      // Giả lập: Vì backend hiện tại chưa trả về Address mới tạo trong body response (dựa trên file code của bạn),
      // nên ở đây ta tạm thời dùng trick hoặc bạn cần sửa backend.
      // Flow đúng: Gọi API -> Nhận về Address mới -> Update UI

      const res = await svmApi.write({
        owner: writeOwner, // Có thể để trống nếu là Genesis
        executable: writeExec,
        data: parsedData,
      });

      if (res.data) {
        onAccountUpdate(res.data.key, res.data);
        toast.success("Transaction submitted!");
      }
    } catch (e: unknown) {
      const error = e as { response?: { data?: { message?: string } } } & Error;
      toast.error(
        "Write Failed: " + (error.response?.data?.message || error.message),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = async () => {
    if (!execProg) return toast.error("Program Address required");
    setLoading(true);
    try {
      // Auto detect number vs string
      const p1 = isNaN(Number(execP1)) ? execP1 : Number(execP1);
      const p2 = isNaN(Number(execP2)) ? execP2 : Number(execP2);

      const res = await svmApi.execute({
        prog_addr: execProg,
        data_addr: execDataAddr || undefined,
        params: { param_1: p1, param_2: p2 },
      });

      if (res.data) {
        handleNewLogs(res.data.logs, res.data.compute_cost);
        toast.success(`Execution Success! Cost: ${res.data.compute_cost} CU`);
        // Nếu có data_addr, fetch lại state mới nhất của nó
        if (execDataAddr) {
          const updated = await svmApi.read(execDataAddr);
          if (updated.data) onAccountUpdate(execDataAddr, updated.data);
        }
      }
    } catch (e: unknown) {
      const error = e as { response?: { data?: { message?: string } } } & Error;
      toast.error(
        "Execution Failed: " + (error.response?.data?.message || error.message),
      );
    } finally {
      setLoading(false);
    }
  };

  // Hàm callback nhận code từ Builder
  const handleBuilderGenerate = (bytecode: string) => {
    setWriteData(bytecode); // Điền vào textarea
    setWriteExec(true); // Auto set Executable = true vì đây là code
    setShowBuilder(false); // Đóng builder cho gọn
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden flex flex-col h-full shadow-2xl">
      {/* Tabs */}
      <div className="flex border-b border-slate-700 bg-slate-950/50">
        {["READ", "WRITE", "EXECUTE"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t as Tab)}
            className={`flex-1 py-3 text-sm font-bold tracking-wider transition-colors ${
              tab === t
                ? "text-teal-400 bg-slate-800 border-b-2 border-teal-400"
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="p-6 flex-1 flex flex-col gap-4">
        {/* READ VIEW */}
        {tab === "READ" && (
          <div className="flex flex-col h-full animate-in fade-in slide-in-from-bottom-2">
            {/* Search Bar */}
            <div className="mb-6">
              <label className="block text-xs uppercase font-bold text-slate-500 mb-2">
                Search Account (Base58)
              </label>
              <div className="flex gap-2 relative">
                <div className="relative flex items-center w-full gap-2 bg-slate-950 border border-slate-700 rounded-lg p-3 text-teal-100 font-mono outline-none focus:border-teal-500 transition-colors">
                  <Search className="text-slate-500" size={18} />

                  <input
                    value={readAddr}
                    onChange={(e) => setReadAddr(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleRead()}
                    className="outline-none flex-1 w-full bg-transparent"
                    placeholder="Enter address..."
                  />

                  {readAddr && (
                    <button
                      onClick={handleClearSearch}
                      className="text-slate-500 hover:text-white"
                    >
                      <X size={18} />
                    </button>
                  )}
                </div>

                <button
                  onClick={handleRead}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-500 text-white px-4 rounded-lg font-bold transition-all shadow-lg shadow-blue-900/20 active:scale-95"
                >
                  {loading ? <Loader2 className="animate-spin" /> : "Search"}
                </button>
              </div>
            </div>

            {/* SEARCH RESULT DISPLAY (The "Passport" View) */}
            <AnimatePresence mode="wait">
              {searchedAccount && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`relative overflow-hidden rounded-xl border-l-4 p-5 shadow-2xl ${
                    searchedAccount.executable
                      ? "bg-purple-900/10 border-purple-500 border-y border-r border-slate-700"
                      : "bg-teal-900/10 border-teal-500 border-y border-r border-slate-700"
                  }`}
                >
                  {/* Watermark Background Icon */}
                  <div className="absolute -right-6 -bottom-6 opacity-5 pointer-events-none">
                    {searchedAccount.executable ? (
                      <FileCode size={150} />
                    ) : (
                      <Database size={150} />
                    )}
                  </div>

                  {/* Header: Type & Status */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={`p-2 rounded-lg ${searchedAccount.executable ? "bg-purple-500/20 text-purple-400" : "bg-teal-500/20 text-teal-400"}`}
                      >
                        {searchedAccount.executable ? (
                          <Code2 size={20} />
                        ) : (
                          <Database size={20} />
                        )}
                      </div>
                      <div>
                        <h3
                          className={`text-lg font-bold ${searchedAccount.executable ? "text-purple-400" : "text-teal-400"}`}
                        >
                          {searchedAccount.executable
                            ? "PROGRAM ACCOUNT"
                            : "DATA ACCOUNT"}
                        </h3>
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                          SVM Object View
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Body: Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    {/* Balance */}
                    <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                      <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                        <Wallet size={12} /> Balance
                      </div>
                      <div className="text-white font-mono font-bold text-lg">
                        {searchedAccount.lamports}{" "}
                        <span className="text-xs text-slate-500 font-sans">
                          lamports
                        </span>
                      </div>
                    </div>

                    {/* Owner */}
                    <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-800">
                      <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                        <Shield size={12} /> Owner
                      </div>
                      <div
                        className="text-slate-300 font-mono text-xs truncate"
                        title={searchedAccount.owner || "System"}
                      >
                        {searchedAccount.owner || "System (Genesis)"}
                      </div>
                    </div>
                  </div>

                  {/* Footer: Data Hex Dump */}
                  <div className="bg-black/40 rounded-lg p-3 border border-slate-800/50">
                    <div className="text-[10px] text-slate-500 uppercase font-bold mb-2 flex justify-between">
                      <span>Raw Data Content</span>
                      <span>
                        {searchedAccount.data_hex
                          ? searchedAccount.data_hex.length / 2
                          : 0}{" "}
                        bytes
                      </span>
                    </div>
                    <div className="font-mono text-xs text-slate-300 break-all max-h-32 overflow-y-auto custom-scrollbar leading-relaxed">
                      {searchedAccount.data_hex || (
                        <span className="text-slate-600 italic">
                          Empty Data
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {!searchedAccount && !loading && (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-700 opacity-50">
                <Search size={48} className="mb-2" />
                <p className="text-sm">Enter address to inspect details</p>
              </div>
            )}
          </div>
        )}

        {/* WRITE VIEW */}
        {tab === "WRITE" && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Owner Address (Optional)
              </label>
              <input
                value={writeOwner}
                onChange={(e) => setWriteOwner(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                placeholder="Owner Program Address"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Executable?
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="radio"
                    checked={writeExec}
                    onChange={() => setWriteExec(true)}
                    className="accent-teal-500"
                  />{" "}
                  Yes (Program)
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="radio"
                    checked={!writeExec}
                    onChange={() => setWriteExec(false)}
                    className="accent-teal-500"
                  />{" "}
                  No (Data)
                </label>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-sm text-slate-400">
                  Data
                  <br />
                  <span className="text-xs text-red-500 bold italic font-normal">
                    (JSON Byte Array for Program Account type)
                  </span>
                </label>

                {/* Toggle Button cho Builder */}
                <button
                  onClick={() => setShowBuilder(!showBuilder)}
                  className="text-xs flex items-center gap-1 text-teal-400 hover:text-teal-300 transition-colors"
                >
                  <Code2 size={14} />
                  {showBuilder ? "Hide Builder" : "Open Visual Builder"}
                </button>
              </div>
              {/* HIỂN THỊ BUILDER NẾU ĐƯỢC BẬT */}
              {showBuilder && (
                <div className="mb-4 animate-in zoom-in-95 duration-200">
                  <EasyProgramBuilder onGenerate={handleBuilderGenerate} />
                </div>
              )}
              <textarea
                value={writeData}
                onChange={(e) => setWriteData(e.target.value)}
                className="w-full h-24 bg-slate-950 border border-slate-700 rounded p-2 text-yellow-200 font-mono text-xs focus:border-teal-500 outline-none transition-colors"
                placeholder="[1, 0, 5...]"
              />
            </div>
            <button
              onClick={handleWrite}
              disabled={loading}
              className="w-full bg-teal-600 hover:bg-teal-500 text-white py-2 rounded font-bold shadow-lg shadow-teal-900/50 transition-all flex justify-center items-center gap-2"
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <PlusCircle size={18} /> Create Account
                </>
              )}
            </button>
          </div>
        )}

        {/* EXECUTE VIEW */}
        {tab === "EXECUTE" && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Program Address <span className="text-red-500">*</span>
              </label>
              <input
                value={execProg}
                onChange={(e) => setExecProg(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                placeholder="Program Address"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Data Account Address (Optional)
              </label>
              <input
                value={execDataAddr}
                onChange={(e) => setExecDataAddr(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                placeholder="State/Data Address"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Param 1
                </label>
                <input
                  value={execP1}
                  onChange={(e) => setExecP1(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Param 2
                </label>
                <input
                  value={execP2}
                  onChange={(e) => setExecP2(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono"
                />
              </div>
            </div>
            <button
              onClick={handleExecute}
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2 rounded font-bold shadow-lg shadow-purple-900/50 transition-all flex justify-center items-center gap-2"
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  <Play size={18} /> Run Program
                </>
              )}
            </button>
            {/* Console Output */}
            <div className="bg-black border border-slate-800 rounded-xl p-4 font-mono text-sm h-64 overflow-y-auto shadow-inner">
              <div className="flex items-center gap-2 text-slate-500 border-b border-slate-800 pb-2 mb-2 sticky top-0 bg-black">
                <Terminal size={14} /> Execution Logs
              </div>
              {logs.cost !== null && (
                <div className="text-yellow-400 mb-2">
                  {" "}
                  Compute Cost: {logs.cost} CU
                </div>
              )}
              {logs.lines.length === 0 ? (
                <div className="text-slate-700 italic">
                  No execution logs yet...
                </div>
              ) : (
                logs.lines.map((line, i) => (
                  <div
                    key={i}
                    className="text-green-400 animate-in fade-in slide-in-from-left-2 mb-1"
                  >
                    {line}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
