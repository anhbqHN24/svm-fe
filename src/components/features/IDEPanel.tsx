"use client";

import { useState, useRef } from "react";
import { svmApi } from "@/lib/api";
import { toast } from "sonner";
import { AccountView, Address, APIResponse } from "@/types";
import {
  Rocket,
  Database,
  Code2,
  Cpu,
  Download,
  Upload,
  FileCode,
  BookOpen,
  Info,
} from "lucide-react";
import EasyProgramBuilder from "./EasyProgramBuilder";
import { HUMAN_ACTIONS } from "@/lib/opcodes-human";
import axios, { AxiosError } from "axios";

interface IDEPanelProps {
  onAccountUpdate: (addr: Address, acc: AccountView) => void;
}

type TabMode = "program" | "data";

export default function IDEPanel({ onAccountUpdate }: IDEPanelProps) {
  const [activeTab, setActiveTab] = useState<TabMode>("program");

  // --- EDITOR STATE ---
  const [useVisualBuilder, setUseVisualBuilder] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sourceCode, setSourceCode] = useState<string>("");
  const [isCompiling, setIsCompiling] = useState(false);

  // --- DEPLOYER STATE ---
  const [deployOwner, setDeployOwner] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [binaryHex, setBinaryHex] = useState<string>(""); // Hex string to send to API
  const [deployLoading, setDeployLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- DATA INITIALIZER STATE ---
  const [dataOwner, setDataOwner] = useState("");
  const [dataContent, setDataContent] = useState("");
  const [dataLoading, setDataLoading] = useState(false);

  // ==============================
  // HANDLERS: EDITOR & COMPILER
  // ==============================

  const handleCompileAndDownload = async () => {
    if (!sourceCode.trim()) return toast.error("Source code is empty");
    setIsCompiling(true);
    try {
      // 1. Call Backend to Compile
      const blob = await svmApi.compile(sourceCode);
      // IF IT'S A BINARY FILE (application/octet-stream)
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "program.bin");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Compiled & Downloaded .bin file!");
    } catch (e) {
      handleError(e);
    } finally {
      setIsCompiling(false);
    }
  };

  // ==============================
  // HANDLERS: DEPLOYER (UPLOAD)
  // ==============================

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);

      // Read file as ArrayBuffer -> Convert to Hex String
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const buffer = event.target.result as ArrayBuffer;
          const byteArray = new Uint8Array(buffer);
          const hex = Array.from(byteArray)
            .map((b) => b.toString(16).padStart(2, "0"))
            .join("");
          setBinaryHex(hex);
          toast.success(`Loaded ${file.name} (${byteArray.length} bytes)`);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleDeploy = async () => {
    if (!binaryHex) return toast.error("Please upload a .bin file first");
    if (!deployOwner.trim()) return toast.error("Owner Address is required");

    setDeployLoading(true);
    try {
      const res = await svmApi.write({
        owner: deployOwner,
        data: binaryHex, // Send Hex String
        executable: true, // Mark as Program
      });

      if (res.data) {
        onAccountUpdate(res.data.key, res.data);
        toast.success("Program Deployed Successfully!");

        // Reset state
        setSelectedFile(null);
        setBinaryHex("");
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch (e) {
      handleError(e);
    } finally {
      setDeployLoading(false);
    }
  };

  // ==============================
  // HANDLERS: DATA ACCOUNT
  // ==============================

  const handleCreateData = async () => {
    setDataLoading(true);
    try {
      const res = await svmApi.write({
        owner: dataOwner || "11111111111111111111111111111111",
        data: dataContent,
        executable: false,
      });

      if (res.data) {
        onAccountUpdate(res.data.key, res.data);
        toast.success("Data Account Created!");
      }
    } catch (e) {
      handleError(e);
    } finally {
      setDataLoading(false);
    }
  };

  const handleError = async (e: unknown) => {
    if (axios.isAxiosError(e)) {
      const axiosError = e as AxiosError;
      if (
        (axiosError.response?.data as Record<string, unknown>)?.type ===
        "application/json"
      ) {
        const blob = axiosError.response?.data as Blob;
        // Read Blob content to get error message
        const text = await blob.text();
        const errorData = JSON.parse(text) as APIResponse<unknown>;
        console.error("Compile error:", errorData);
        toast.error(errorData.message);
        return;
      }
      const msg =
        (axiosError.response?.data as Record<string, unknown>)?.message ||
        "Unknown error";
      toast.error("Error: " + msg);
    } else {
      console.error(e);
      toast.error("An unexpected error occurred");
    }
  };

  interface VisualizedCommandReferenceProps {
    isMobile: boolean;
  }

  const VisualizedCommandReference = ({
    isMobile,
  }: VisualizedCommandReferenceProps) => {
    return (
      <div
        className={
          isMobile
            ? "w-full h-full bg-slate-950 border-l border-slate-800 flex flex-col"
            : "hidden w-64 bg-slate-950 border-l border-slate-800 md:flex md:flex-col"
        }
      >
        <div className="p-2 border-b border-slate-800 bg-slate-900 text-xl md:text-sm font-bold text-slate-400 flex items-center gap-2">
          <BookOpen size={14} /> Command Reference
        </div>
        <div className="mb-3 p-2 bg-blue-500/10 border border-blue-500/20 rounded text-base md:text-xs text-blue-300 italic">
          💡 Think of your program as: <br />
          <span className="font-mono text-teal-400">
            function main(param_1, param_2) {"{ ... }"}
          </span>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar overflow-y-auto">
          {HUMAN_ACTIONS.map((action) => (
            <div
              key={action.id}
              className="bg-slate-900/50 p-2 rounded border border-slate-800 hover:border-teal-500/50 transition-colors group"
            >
              <div className="text-teal-400 font-bold text-lg md:text-xs font-mono">
                {action.label.toUpperCase()}
              </div>
              <div className="text-base md:text-[10px] text-slate-500 mt-1">
                {action.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      {/**sidebar */}
      <div
        className="lg:hidden border border-slate-800 p-5 rounded-full fixed bottom-10 right-10 hover:cursor-pointer bg-slate-900/70 backdrop-blur-md text-blue-400 shadow-lg shadow-blue-900/30 transition-all active:scale-95 z-20"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        <Database size={24} />
      </div>
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
          <div className="relative w-full max-w-6xl h-[60vh] flex flex-col bg-black border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
            <VisualizedCommandReference isMobile={true} />
          </div>
        </div>
      )}
      <div className="h-full flex flex-col bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl overflow-auto">
        {/* --- TAB HEADER --- */}
        <div className="flex border-b border-slate-800 bg-slate-950">
          <button
            onClick={() => setActiveTab("program")}
            className={`flex-1 py-4 flex items-center justify-center gap-2 text-sm font-bold transition-all ${
              activeTab === "program"
                ? "bg-slate-900 text-teal-400 border-b-2 border-teal-500"
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/50"
            }`}
          >
            <Code2 size={18} /> Program Workflow
          </button>
          <button
            onClick={() => setActiveTab("data")}
            className={`flex-1 py-4 flex items-center justify-center gap-2 text-sm font-bold transition-all ${
              activeTab === "data"
                ? "bg-slate-900 text-purple-400 border-b-2 border-purple-500"
                : "text-slate-500 hover:text-slate-300 hover:bg-slate-900/50"
            }`}
          >
            <Database size={18} /> Data Storage
          </button>
        </div>

        {/* --- CONTENT AREA --- */}
        <div className="flex-1 overflow-y-auto relative h-full">
          {/* === TAB 1: PROGRAM WORKFLOW === */}
          {activeTab === "program" && (
            <div className="h-full grid grid-cols-1 xl:grid-cols-12 overflow-y-auto">
              {/* --- LEFT: EDITOR ZONE (8 cols) --- */}
              <div className="xl:col-span-8 max-h-100 md:max-h-full min-h-[calc(100vh-200px)] border-b xl:border-b-0 xl:border-r border-slate-800 flex flex-col relative">
                {/* Toolbar */}
                <div className="p-3 border-b border-slate-800 bg-slate-900/80 md:flex md:justify-between items-center">
                  <div className="flex items-center gap-4">
                    <h3 className="text-teal-400 font-bold text-sm flex items-center gap-2">
                      <FileCode size={16} /> Program Editor
                    </h3>
                    {/* Visual Builder Toggle */}
                    {/* <div className="flex items-center gap-2 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800">
                    <span className="text-[10px] uppercase font-bold text-slate-500">
                      Mode:
                    </span>
                    <button
                      onClick={() => setUseVisualBuilder(!useVisualBuilder)}
                      className="flex items-center gap-1 text-xs text-slate-300 hover:text-white transition-colors"
                    >
                      {useVisualBuilder ? (
                        <ToggleRight className="text-teal-500" />
                      ) : (
                        <ToggleLeft className="text-slate-600" />
                      )}
                      {useVisualBuilder ? "Visual Builder" : "Human Code"}
                    </button>
                  </div> */}
                  </div>

                  <button
                    onClick={handleCompileAndDownload}
                    disabled={isCompiling}
                    className="bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all"
                  >
                    {isCompiling ? (
                      <span className="animate-spin">⏳</span>
                    ) : (
                      <Download size={14} />
                    )}
                    Compile & Download .bin
                  </button>
                </div>

                {/* Main Editor Area */}
                <div className="flex-1 flex overflow-hidden">
                  {/* Editor Input */}
                  <div className="flex-1 bg-black relative flex flex-col">
                    {useVisualBuilder ? (
                      <EasyProgramBuilder
                        onGenerate={(code) => setSourceCode(code)}
                      />
                    ) : (
                      <textarea
                        value={sourceCode}
                        onChange={(e) => setSourceCode(e.target.value)}
                        placeholder="// Type your human code here...&#10;SET x 10&#10;ADD x 5&#10;PRINT x"
                        className="flex-1 w-full bg-black p-4 text-sm font-mono text-teal-300 outline-none resize-none leading-relaxed"
                        spellCheck={false}
                      />
                    )}
                  </div>

                  {/* Command Reference Sidebar (Only visible in Code Mode) */}
                  {!useVisualBuilder && (
                    <VisualizedCommandReference isMobile={false} />
                  )}
                </div>
              </div>

              {/* --- RIGHT: DEPLOYER ZONE (4 cols) --- */}
              <div className="xl:col-span-4 bg-slate-950/30 p-6 flex flex-col gap-6">
                <div className="pb-4 border-b border-slate-800">
                  <h3 className="text-teal-400 font-bold text-sm flex items-center gap-2">
                    <Rocket size={16} /> Program Deployer
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Upload the compiled <code>.bin</code> file to deploy.
                  </p>
                </div>

                {/* Upload Zone */}
                <div
                  className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer group ${
                    selectedFile
                      ? "border-teal-500 bg-teal-900/10"
                      : "border-slate-700 hover:border-slate-500 hover:bg-slate-900"
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    type="file"
                    accept=".bin"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  {selectedFile ? (
                    <>
                      <FileCode size={32} className="text-teal-400 mb-2" />
                      <span className="text-sm font-bold text-white">
                        {selectedFile.name}
                      </span>
                      <span className="text-xs text-slate-400">
                        {(selectedFile.size / 1024).toFixed(2)} KB
                      </span>
                      <span className="text-xs text-teal-400 mt-2 font-mono">
                        Ready to deploy
                      </span>
                    </>
                  ) : (
                    <>
                      <Upload
                        size={32}
                        className="text-slate-500 group-hover:text-slate-300 mb-2 transition-colors"
                      />
                      <span className="text-sm font-bold text-slate-400 group-hover:text-white">
                        Click to Upload .bin
                      </span>
                      <span className="text-xs text-slate-600 mt-1">
                        or drag and drop here
                      </span>
                    </>
                  )}
                </div>

                {/* Deploy Inputs */}
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-500 font-bold uppercase mb-1 flex items-center gap-1">
                      Owner Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      value={deployOwner}
                      onChange={(e) => setDeployOwner(e.target.value)}
                      placeholder="Required (e.g., Wallet Address)"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:border-teal-500 outline-none"
                    />
                  </div>

                  <button
                    onClick={handleDeploy}
                    disabled={deployLoading || !binaryHex || !deployOwner}
                    className="w-full bg-teal-600 hover:bg-teal-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-teal-900/20 transition-all active:scale-95 flex justify-center items-center gap-2"
                  >
                    {deployLoading ? (
                      <span className="animate-spin">⏳</span>
                    ) : (
                      <>
                        <Cpu size={18} /> DEPLOY TO NETWORK
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-auto bg-blue-900/20 p-3 rounded-lg border border-blue-900/50 flex gap-2">
                  <Info size={16} className="text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-blue-300">
                    <strong>Tip:</strong> You must compile your Human Code first
                    to get the <code>.bin</code> file, then upload it here to
                    deploy.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* === TAB 2: DATA INITIALIZER === */}
          {activeTab === "data" && (
            <div className="h-full flex flex-col items-center p-8 overflow-y-auto bg-slate-950/50">
              <div className="w-full max-w-lg md:bg-slate-900 md:border md:border-slate-800 rounded-2xl md:p-4 md:p-8 shadow-2xl">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-400">
                    <Database size={32} />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    Create Data Account
                  </h3>
                  <p className="text-slate-400 text-sm">
                    Initialize storage for state variables.
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="text-xs text-purple-400 font-bold uppercase mb-1 block">
                      Initial Data Value
                    </label>
                    <input
                      value={dataContent}
                      onChange={(e) => setDataContent(e.target.value)}
                      placeholder='e.g. "Hello World" or 12345'
                      className="w-full bg-black border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none transition-colors"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-purple-400 font-bold uppercase mb-1 block">
                      Owner Address
                    </label>
                    <input
                      value={dataOwner}
                      onChange={(e) => setDataOwner(e.target.value)}
                      placeholder="Default: System (111...)"
                      className="w-full bg-black border border-slate-700 rounded-xl px-4 py-3 text-white font-mono focus:border-purple-500 outline-none transition-colors"
                    />
                  </div>

                  <div className="pt-4">
                    <button
                      onClick={handleCreateData}
                      disabled={dataLoading}
                      className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-purple-900/40 transition-all active:scale-95 flex justify-center items-center gap-2"
                    >
                      {dataLoading ? (
                        <span className="animate-spin">⏳</span>
                      ) : (
                        <>
                          <Database size={20} /> CREATE ACCOUNT
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
