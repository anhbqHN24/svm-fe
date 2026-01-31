"use client";
import { useState, useCallback } from "react";
import { Reorder, AnimatePresence } from "framer-motion";
import { OPCODES, OpCodeDef } from "@/lib/opcodes";
import { HUMAN_ACTIONS } from "@/lib/opcodes-human";
import {
  Trash2,
  GripVertical,
  ArrowRight,
  FileText,
  MousePointer2,
  Layers,
} from "lucide-react";
import { toast } from "sonner";

const REG_NAMES = ["R0", "R1", "R2", "R3"];

interface ProgramStep {
  id: string;
  action: (typeof HUMAN_ACTIONS)[number];
  def: OpCodeDef;
  p1: number;
  p2: number;
}

export default function EasyProgramBuilder({
  onGenerate,
}: {
  onGenerate: (sourceCode: string) => void;
}) {
  const [steps, setSteps] = useState<ProgramStep[]>([]);

  const addStep = useCallback((actionId: number) => {
    const action = HUMAN_ACTIONS.find((h) => h.id === actionId);
    if (!action) return;
    const def = OPCODES[action.opcode];

    setSteps((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, action, def, p1: 0, p2: 0 },
    ]);
  }, []);

  const updateParam = (id: string, field: "p1" | "p2", value: number) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  };

  const handleExport = () => {
    const lines = steps.map((s) => {
      const opName = s.def.name;
      let p1Str = "";
      let p2Str = "";

      if (s.def.args[0] === "REG") p1Str = REG_NAMES[s.p1] || "R0";
      else if (s.def.args[0] !== "NONE") p1Str = s.p1.toString();

      if (s.def.args[1] === "REG") p2Str = REG_NAMES[s.p2] || "R0";
      else if (s.def.args[1] !== "NONE") p2Str = s.p2.toString();

      return `${opName} ${p1Str} ${p2Str}`.trim();
    });

    const sourceCode = lines.join("\n");
    onGenerate(sourceCode);
    toast.success("Source code appended to editor!");
  };

  return (
    // ROOT CONTAINER: Use Flexbox instead of Grid for better height control.
    // h-full w-full ensures it fills the parent container (IDEPanel).
    <div className="flex flex-col lg:flex-row gap-0 lg:gap-4 bg-slate-900 rounded-xl border border-slate-800 h-full w-full overflow-hidden">
      {/* LEFT COLUMN (INSTRUCTION PALETTE) 
        - Mobile: Fixed height (h-64) so the user can still see the script below.
        - Desktop: w-1/3 and full height.
        - Important: 'flex flex-col min-h-0' for the inner content (overflow-y-auto) to work correctly.
      */}
      <div className="flex flex-col h-64 lg:h-full lg:w-3/7 min-h-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-950/30">
        <div className="p-4 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-sm shrink-0">
          <h3 className="text-teal-400 font-bold text-xs uppercase tracking-wider flex items-center gap-2">
            <MousePointer2 size={14} /> Instruction Palette
          </h3>
        </div>

        {/* SCROLL AREA: flex-1 + overflow-y-auto will take up the remaining space and create a scrollbar */}
        <div className="flex-1 overflow-y-auto p-3 space-y-6 custom-scrollbar">
          {[
            { title: "Variables & Data", ids: [1, 2] },
            { title: "Math Operations", ids: [3, 4, 5, 6, 7] },
            { title: "Logic (Bitwise)", ids: [20, 21, 22] },
            { title: "String Tools", ids: [40] },
            { title: "Flow Control", ids: [30, 31, 32, 33, 34, 35] },
            { title: "Output & System", ids: [90, 91, 99] },
          ].map((group) => (
            <div key={group.title}>
              <div className="text-[10px] font-bold text-slate-500 uppercase mb-2 ml-1">
                {group.title}
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {group.ids.map((id) => {
                  const act = HUMAN_ACTIONS.find((a) => a.id === id);
                  if (!act) return null;
                  return (
                    <button
                      key={id}
                      onClick={() => addStep(id)}
                      className="group text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 p-2 rounded-lg transition-all active:scale-95 shadow-sm"
                    >
                      <div className="font-bold text-slate-300 text-xs group-hover:text-teal-400 transition-colors truncate">
                        {act.label}
                      </div>
                      <div className="text-[10px] text-slate-600 truncate mt-0.5">
                        {act.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT COLUMN (SCRIPT SEQUENCE)
        - Desktop: flex-1 (takes up the rest).
        - Similar layout to the left column.
      */}
      <div className="flex flex-col flex-1 h-full min-h-0 bg-slate-900">
        <div className="p-4 border-b border-slate-800/50 flex justify-between items-center shrink-0 bg-slate-900/50">
          <span className="text-xs text-slate-500 font-bold uppercase flex items-center gap-2">
            <Layers size={14} /> Sequence
          </span>
          <span className="text-[10px] text-slate-600 font-mono bg-slate-950 px-2 py-1 rounded-full border border-slate-800">
            {steps.length} steps
          </span>
        </div>

        {/* SCROLL AREA FOR SCRIPT */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-950/20 relative">
          {steps.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 opacity-50 pointer-events-none">
              <MousePointer2 size={32} className="mb-2" />
              <p className="text-sm font-medium">Click items on the left</p>
              <p className="text-xs">to build your program</p>
            </div>
          )}

          <Reorder.Group
            axis="y"
            values={steps}
            onReorder={setSteps}
            className="space-y-2"
          >
            <AnimatePresence mode="popLayout">
              {steps.map((step, idx) => (
                <Reorder.Item
                  key={idx}
                  value={step}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-slate-800 border border-slate-700 rounded-lg p-2 flex items-center gap-3 shadow-sm group hover:border-slate-600 transition-colors"
                >
                  <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 p-1">
                    <GripVertical size={14} />
                  </div>

                  {/* Opcode Badge */}
                  <div className="w-10 shrink-0 flex justify-center">
                    <span className="text-[10px] font-mono font-bold text-teal-400 bg-teal-950/50 px-1.5 py-0.5 rounded border border-teal-900/50">
                      {step.def.name}
                    </span>
                  </div>

                  {/* Inputs Container */}
                  <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
                    {/* P1 Input */}
                    {step.def.args[0] !== "NONE" &&
                      (step.def.args[0] === "REG" ? (
                        <select
                          value={step.p1}
                          onChange={(e) =>
                            updateParam(step.id, "p1", +e.target.value)
                          }
                          className="h-6 bg-black border border-slate-600 rounded px-1 text-[10px] text-yellow-300 outline-none w-16 cursor-pointer focus:border-yellow-500 transition-colors"
                        >
                          {REG_NAMES.map((n, i) => (
                            <option key={i} value={i}>
                              {n}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          value={step.p1}
                          onChange={(e) =>
                            updateParam(step.id, "p1", +e.target.value)
                          }
                          className="h-6 w-14 bg-black border border-slate-600 rounded px-2 text-[10px] text-blue-300 outline-none focus:border-blue-500 transition-colors placeholder-slate-700"
                        />
                      ))}

                    {step.def.args[1] !== "NONE" && (
                      <ArrowRight
                        size={10}
                        className="text-slate-600 shrink-0"
                      />
                    )}

                    {/* P2 Input */}
                    {step.def.args[1] !== "NONE" &&
                      (step.def.args[1] === "REG" ? (
                        <select
                          value={step.p2}
                          onChange={(e) =>
                            updateParam(step.id, "p2", +e.target.value)
                          }
                          className="h-6 bg-black border border-slate-600 rounded px-1 text-[10px] text-yellow-300 outline-none w-16 cursor-pointer focus:border-yellow-500 transition-colors"
                        >
                          {REG_NAMES.map((n, i) => (
                            <option key={i} value={i}>
                              {n}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="number"
                          value={step.p2}
                          onChange={(e) =>
                            updateParam(step.id, "p2", +e.target.value)
                          }
                          className="h-6 w-14 bg-black border border-slate-600 rounded px-2 text-[10px] text-blue-300 outline-none focus:border-blue-500 transition-colors placeholder-slate-700"
                        />
                      ))}
                  </div>

                  <button
                    onClick={() =>
                      setSteps(steps.filter((s) => s.id !== step.id))
                    }
                    className="text-slate-600 hover:text-red-400 p-1.5 hover:bg-red-950/30 rounded transition-all"
                    title="Remove Step"
                  >
                    <Trash2 size={14} />
                  </button>
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-900 shrink-0">
          <button
            onClick={handleExport}
            className="w-full bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold py-3 rounded-xl flex justify-center items-center gap-2 transition-all shadow-lg shadow-teal-900/20 active:scale-95 text-xs uppercase tracking-wider"
          >
            <FileText size={16} /> Append to Editor
          </button>
        </div>
      </div>
    </div>
  );
}
