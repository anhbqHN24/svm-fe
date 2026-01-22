"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AccountView, Address } from "@/types";
import { Cpu, Database, Code } from "lucide-react";

interface MemoryGridProps {
  accounts: Record<Address, AccountView>;
}

export default function MemoryGrid({ accounts }: MemoryGridProps) {
  const [selectedAddr, setSelectedAddr] = useState<string | null>(null);

  return (
    <div className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-6 backdrop-blur-md">
      <h3 className="text-xl font-bold text-teal-400 mb-4 flex items-center gap-2">
        <Cpu size={24} /> SVM Memory (RAM) Visualization
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Object.entries(accounts).map(([addr, acc]) => (
          <motion.div
            layoutId={addr}
            key={addr}
            onClick={() => setSelectedAddr(selectedAddr === addr ? null : addr)}
            className={`cursor-pointer border p-4 rounded-lg transition-all ${
              acc.executable
                ? "border-purple-500/50 bg-purple-900/10"
                : "border-blue-500/50 bg-blue-900/10"
            } hover:border-teal-400 hover:shadow-[0_0_15px_rgba(45,212,191,0.2)]`}
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className="text-xs font-mono text-slate-400 truncate w-24"
                title={addr}
              >
                {addr}
              </span>
              {acc.executable ? (
                <Code size={16} className="text-purple-400" />
              ) : (
                <Database size={16} className="text-blue-400" />
              )}
            </div>

            <div className="text-sm text-slate-300 font-mono truncate">
              Data: {acc.data_hex.substring(0, 10)}...
            </div>

            <AnimatePresence>
              {selectedAddr === addr && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 pt-3 border-t border-slate-700/50 text-xs font-mono space-y-1 overflow-hidden"
                >
                  <p>
                    <span className="text-slate-500">Lamports:</span>{" "}
                    {acc.lamports}
                  </p>
                  <p>
                    <span className="text-slate-500">Owner:</span>{" "}
                    {acc.owner || "Genesis/System"}
                  </p>
                  <p>
                    <span className="text-slate-500">Exec:</span>{" "}
                    {acc.executable ? "TRUE" : "FALSE"}
                  </p>
                  <div className="bg-slate-950 p-2 rounded mt-2 break-all text-[10px] text-teal-200">
                    {acc.data_hex}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}

        {Object.keys(accounts).length === 0 && (
          <div className="col-span-full text-center text-slate-500 py-10 italic">
            Memory is empty. Create an account to visualize RAM.
          </div>
        )}
      </div>
    </div>
  );
}
