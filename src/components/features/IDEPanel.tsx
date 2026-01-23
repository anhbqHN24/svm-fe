import { useState } from "react";
import { svmApi } from "@/lib/api";
import { toast } from "sonner";
import { AccountView, Address, APIResponse } from "@/types";
import {
  FileCog,
  Code2,
  Loader2,
  Hammer,
  Database,
  Upload,
} from "lucide-react";
import axious, { AxiosError } from "axios";
import EasyProgramBuilder from "./EasyProgramBuilder";

interface IDEPanelProps {
  onAccountUpdate: (addr: Address, acc: AccountView) => void;
}

type AccountType = "PROGRAM" | "DATA" | "DEPLOY";

export default function IDEPanel({ onAccountUpdate }: IDEPanelProps) {
  // State quản lý loại account
  const [accountType, setAccountType] = useState<AccountType>("PROGRAM");

  // Nội dung editor (dùng chung cho cả Code và Data)
  const [content, setContent] = useState<string>(
    "// Write your SVM Assembly here...\n// Example: LOAD_IMM R0 10\n",
  );

  const [showBuilder, setShowBuilder] = useState(false);
  const [loading, setLoading] = useState(false);
  const [owner, setOwner] = useState("");
  const [deployFile, setDeployFile] = useState<File | null>(null);

  // Hàm chuyển đổi chế độ sẽ cập nhật placeholder mẫu
  const handleSwitchType = (type: AccountType) => {
    setAccountType(type);
    if (type === "PROGRAM") {
      setContent(
        "// Write your SVM Assembly here...\n// Example: LOAD_IMM R0 10\n",
      );
      setShowBuilder(false);
    } else if (type === "DATA") {
      setContent('{\n  "info": "Initial State",\n  "value": 100\n}');
      setShowBuilder(false); // Data không dùng builder
    } else {
      setShowBuilder(false);
    }
  };

  const handleCompile = async () => {
    setLoading(true);
    try {
      const blob = await svmApi.compile(content);

      // KIỂM TRA: Nếu Blob là JSON (thường server trả về application/json khi có lỗi)
      if (blob.type === "application/json") {
        // Đọc nội dung Blob để lấy message lỗi
        const text = await blob.text();
        const errorData = JSON.parse(text) as APIResponse<unknown>;
        console.error("Server Error:", errorData.message);
        alert(`Lỗi: ${errorData.message}`);
        return;
      }

      // NẾU LÀ FILE BINARY (application/octet-stream)
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "program.bin");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      if (axious.isAxiosError(e)) {
        const axiosError = e as AxiosError;
        console.error("Axios error:", axiosError.message);
        if (axiosError.response) {
          const errorMessage =
            (axiosError.response?.data as Record<string, unknown>)?.message ||
            "Unknown error";
          toast.error("Action Failed: " + errorMessage);
        } else {
          console.error("Error details:", axiosError.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeploy = async () => {
    if (!deployFile || !owner) return toast.error("Missing inputs");
    setLoading(true);
    try {
      const buffer = await deployFile.arrayBuffer();
      const hex = Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");

      const res = await svmApi.write({
        owner: owner,
        executable: true,
        data: hex,
      });

      if (res.data) {
        onAccountUpdate(res.data.key, res.data);
        toast.success(`Deployed! Address: ${res.data.key.slice(0, 8)}...`);
      }
    } catch (e) {
      if (axious.isAxiosError(e)) {
        const axiosError = e as AxiosError;
        console.error("Axios error:", axiosError.message);
        if (axiosError.response) {
          const errorMessage =
            (axiosError.response?.data as Record<string, unknown>)?.message ||
            "Unknown error";
          toast.error("Action Failed: " + errorMessage);
        } else {
          console.error("Error details:", axiosError.message);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] gap-4 animate-in fade-in zoom-in-95 duration-300">
      {/* TOOLBAR */}
      <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl flex flex-wrap gap-4 items-center justify-between shadow-lg">
        {/* LEFT: Title & Type Switcher */}
        <div className="flex items-center gap-4">
          <div
            className={`p-2 rounded-lg transition-colors ${accountType === "PROGRAM" ? "bg-purple-500/20 text-purple-400" : accountType === "DATA" ? "bg-teal-500/20 text-teal-400" : "bg-blue-500/20 text-blue-400"}`}
          >
            {accountType === "PROGRAM" ? (
              <Code2 size={24} />
            ) : accountType === "DATA" ? (
              <Database size={24} />
            ) : (
              <Upload size={24} />
            )}
          </div>

          <div className="flex flex-col gap-1">
            <h2 className="font-bold text-white text-lg leading-none">
              {accountType === "PROGRAM"
                ? "Program Editor"
                : accountType === "DATA"
                  ? "Data Initializer"
                  : "Deployer"}
            </h2>
            <div className="flex bg-slate-950 rounded p-0.5 border border-slate-800 mt-1">
              <button
                onClick={() => handleSwitchType("PROGRAM")}
                className={`text-[10px] px-3 py-1 rounded font-bold transition-all ${accountType === "PROGRAM" ? "bg-purple-600 text-white" : "text-slate-500 hover:text-slate-300"}`}
              >
                PROGRAM
              </button>
              <button
                onClick={() => handleSwitchType("DATA")}
                className={`text-[10px] px-3 py-1 rounded font-bold transition-all ${accountType === "DATA" ? "bg-teal-600 text-white" : "text-slate-500 hover:text-slate-300"}`}
              >
                DATA
              </button>
              <button
                onClick={() => handleSwitchType("DEPLOY")}
                className={`text-[10px] px-3 py-1 rounded font-bold transition-all ${accountType === "DEPLOY" ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-300"}`}
              >
                DEPLOY
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Tools */}
        {/* Visual Builder chỉ hiện khi ở chế độ PROGRAM */}
        {accountType === "PROGRAM" && (
          <button
            onClick={() => setShowBuilder(!showBuilder)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-xs transition-colors border ${showBuilder ? "bg-teal-500/10 border-teal-500 text-teal-400" : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white"}`}
          >
            <Hammer size={14} />{" "}
            {showBuilder ? "Close Builder" : "Visual Builder"}
          </button>
        )}
      </div>

      <div className="flex-1 flex gap-4 min-h-0">
        {/* VISUAL BUILDER PANE (Conditional) */}
        {showBuilder && accountType === "PROGRAM" && (
          <div className="w-4/9 min-w-[350px] animate-in slide-in-from-left-4 duration-200">
            <EasyProgramBuilder
              onGenerate={(code) => setContent((prev) => prev + "\n" + code)}
            />
          </div>
        )}

        {/* MAIN EDITOR PANE */}
        <div className="flex-1 flex flex-col gap-4">
          {accountType === "DEPLOY" ? (
            <div className="flex-1 bg-slate-950 border border-slate-700 rounded-xl p-8 flex flex-col gap-6 justify-center items-center animate-in fade-in duration-300">
              <div className="w-full max-w-md space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase">
                  Owner Address
                </label>
                <input
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="Enter Owner Address..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white outline-none focus:border-blue-500 transition-colors font-mono"
                />
              </div>

              <div
                className={`w-full max-w-md border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 transition-all cursor-pointer ${
                  deployFile
                    ? "border-blue-500/50 bg-blue-500/10 text-blue-400"
                    : "border-slate-700 hover:border-slate-500 hover:bg-slate-900"
                }`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files?.[0])
                    setDeployFile(e.dataTransfer.files[0]);
                }}
                onClick={() => document.getElementById("file-upload")?.click()}
              >
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  onChange={(e) =>
                    e.target.files?.[0] && setDeployFile(e.target.files[0])
                  }
                />
                <Upload size={40} className="mb-4 opacity-80" />
                <p className="text-sm font-medium">
                  {deployFile
                    ? deployFile.name
                    : "Click or Drag .bin file here"}
                </p>
                {deployFile && (
                  <p className="text-xs opacity-70 mt-1">
                    {(deployFile.size / 1024).toFixed(2)} KB
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 relative group">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className={`w-full h-full bg-slate-950 border border-slate-700 rounded-xl p-6 font-mono text-sm leading-relaxed outline-none focus:border-opacity-50 resize-none shadow-inner selection:bg-opacity-30 ${
                  accountType === "PROGRAM"
                    ? "text-green-400 focus:border-purple-500 selection:bg-purple-500"
                    : "text-yellow-200 focus:border-teal-500 selection:bg-teal-500"
                }`}
                spellCheck={false}
                placeholder={
                  accountType === "DATA"
                    ? "Enter raw text, JSON, or any data string here..."
                    : ""
                }
              />
              <div className="absolute top-4 right-4 text-xs text-slate-600 pointer-events-none font-bold uppercase">
                {accountType} Mode
              </div>
            </div>
          )}

          {/* ACTION BAR */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-end">
            <button
              onClick={() => {
                if (accountType === "PROGRAM") handleCompile();
                else if (accountType === "DATA") handleDeploy();
                else handleDeploy();
              }}
              disabled={
                loading || (accountType === "DEPLOY" && (!owner || !deployFile))
              }
              className={`flex items-center gap-3 px-8 py-3 rounded-xl font-bold shadow-lg transform transition active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-white
                        ${
                          accountType === "PROGRAM"
                            ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 shadow-purple-900/30"
                            : accountType === "DATA"
                              ? "bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 shadow-teal-900/30"
                              : "bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 shadow-blue-900/30"
                        }`}
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : accountType === "PROGRAM" ? (
                <FileCog size={20} />
              ) : accountType === "DATA" ? (
                <Database size={20} />
              ) : (
                <Upload size={20} />
              )}
              {accountType === "PROGRAM"
                ? "COMPILE PROGRAM"
                : accountType === "DATA"
                  ? "CREATE DATA ACCOUNT"
                  : "DEPLOY PROGRAM ACCOUNT"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
