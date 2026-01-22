"use client";
import { useState, useCallback } from "react";
import { Reorder, AnimatePresence } from "framer-motion";
import { OPCODES, OpCodeDef } from "@/lib/opcodes";
import { HUMAN_ACTIONS } from "@/lib/opcodes-human";
import {
  Trash2,
  GripVertical,
  Save,
  HelpCircle,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

// Friendly names for Registers R0-R3
const REG_NAMES = [
  "Variable A (R0)",
  "Variable B (R1)",
  "Variable C (R2)",
  "Variable D (R3)",
];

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
  onGenerate: (bytecode: string) => void;
}) {
  const [steps, setSteps] = useState<ProgramStep[]>([]);

  const addStep = useCallback((actionId: number) => {
    const action = HUMAN_ACTIONS.find((h) => h.id === actionId);
    if (!action) return;

    // Get the original opcode definition to know parameter types
    const def = OPCODES[action.opcode];

    setSteps((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        action,
        def,
        p1: 0,
        p2: 0,
      },
    ]);
  }, []);

  const updateParam = (id: string, field: "p1" | "p2", value: number) => {
    setSteps((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    );
  };

  const handleExport = () => {
    // Convert steps to Bytecode Array
    const bytes: number[] = [];
    steps.forEach((s) => {
      // Each step pushes 3 bytes: [Opcode, Param1, Param2]
      bytes.push(s.action.opcode, s.p1, s.p2);
    });
    onGenerate(JSON.stringify(bytes));
    toast.success("Bytecode generated successfully!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 bg-slate-950 p-4 rounded-xl border border-slate-800">
      {/* COLUMN 1: ACTION MENU */}
      <div className="lg:col-span-1 space-y-4">
        <h3 className="text-teal-400 font-bold flex items-center gap-2">
          <HelpCircle size={18} /> What do you want to do?
        </h3>

        <div className="space-y-6 overflow-y-auto max-h-[600px] pr-2 scrollbar-thin scrollbar-thumb-slate-700">
          {[
            { title: "Variables & Data", ids: [1, 2] },
            { title: "Math Operations", ids: [3, 4, 5, 6, 7] }, // Added MUL, DIV, MOD
            { title: "Logic (Bitwise)", ids: [20, 21, 22] }, // Added AND, OR, XOR
            { title: "String Tools", ids: [40] }, // Added CONCAT
            { title: "Flow Control (Jump)", ids: [30, 31, 32, 33, 34, 35] }, // Added all Jumps
            { title: "Output & System", ids: [90, 91, 99] },
          ].map((group) => (
            <div key={group.title}>
              <div className="text-xs font-bold text-slate-500 uppercase mb-2 tracking-wider">
                {group.title}
              </div>
              <div className="grid gap-2">
                {group.ids.map((id) => {
                  const act = HUMAN_ACTIONS.find((a) => a.id === id);
                  if (!act) return null;
                  return (
                    <button
                      key={id}
                      onClick={() => addStep(id)}
                      className="text-left bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 p-3 rounded-lg transition-all group shadow-sm"
                    >
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-slate-200 text-sm">
                          {act.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 group-hover:text-slate-400">
                        {act.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* COLUMNS 2 & 3: PROGRAM SCRIPT (TIMELINE) */}
      <div className="lg:col-span-2 flex flex-col h-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-white font-bold flex items-center gap-2">
            <span className="w-2 h-6 bg-teal-500 rounded-sm block"></span>
            Your Program Script
          </h3>
          <span className="text-xs text-slate-500">Drag & drop to reorder</span>
        </div>

        <div className="flex-1 bg-slate-900/30 border-2 border-dashed border-slate-800 rounded-xl p-4 relative min-h-[300px]">
          {steps.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
              <p className="mb-2">Your script is empty.</p>
              <p className="text-sm">
                Select an action from the menu to start.
              </p>
            </div>
          )}

          <Reorder.Group
            axis="y"
            values={steps}
            onReorder={setSteps}
            className="space-y-3"
          >
            <AnimatePresence>
              {steps.map((step, idx) => (
                <Reorder.Item
                  key={step.id}
                  value={step}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-slate-950 border border-slate-700 rounded-lg p-3 shadow-lg flex items-center gap-4 group"
                >
                  {/* Line Number / Byte Offset */}
                  <div className="flex flex-col items-center gap-1 min-w-[50px]">
                    <div className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-300">
                      <GripVertical size={16} />
                    </div>
                    <div
                      className="text-[10px] font-mono text-slate-600 bg-slate-900 px-1 rounded"
                      title="This is the memory address"
                    >
                      Line {idx * 3}
                    </div>
                  </div>

                  {/* Action Content */}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
                      <span className="font-bold text-teal-400">
                        {step.action.label}:
                      </span>

                      {/* INPUT 1 */}
                      {step.def.args[0] !== "NONE" &&
                        (step.def.args[0] === "REG" ? (
                          <select
                            value={step.p1}
                            onChange={(e) =>
                              updateParam(step.id, "p1", +e.target.value)
                            }
                            className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs outline-none focus:border-teal-500 cursor-pointer hover:bg-slate-700"
                          >
                            {REG_NAMES.map((name, i) => (
                              <option key={i} value={i}>
                                {name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="number"
                            className="w-20 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs outline-none focus:border-teal-500"
                            value={step.p1}
                            placeholder="Value"
                            onChange={(e) =>
                              updateParam(step.id, "p1", +e.target.value)
                            }
                          />
                        ))}

                      {/* Arrow Separator */}
                      {step.def.args[1] !== "NONE" && (
                        <ArrowRight size={14} className="text-slate-600" />
                      )}

                      {/* INPUT 2 */}
                      {step.def.args[1] !== "NONE" &&
                        (step.def.args[1] === "REG" ? (
                          <select
                            value={step.p2}
                            onChange={(e) =>
                              updateParam(step.id, "p2", +e.target.value)
                            }
                            className="bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs outline-none focus:border-teal-500 cursor-pointer hover:bg-slate-700"
                          >
                            {REG_NAMES.map((name, i) => (
                              <option key={i} value={i}>
                                {name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="flex flex-col relative">
                            <input
                              type="number"
                              className="w-20 bg-slate-800 border border-slate-600 rounded px-2 py-1 text-xs outline-none focus:border-teal-500"
                              value={step.p2}
                              placeholder="Value"
                              onChange={(e) =>
                                updateParam(step.id, "p2", +e.target.value)
                              }
                            />
                            {/* Hint for Jump Actions */}
                            {step.action.opcode >= 0x30 &&
                              step.action.opcode <= 0x35 && (
                                <span className="absolute -bottom-4 left-0 text-[9px] text-orange-400 whitespace-nowrap">
                                  Enter Line # to jump
                                </span>
                              )}
                          </div>
                        ))}
                    </div>
                  </div>

                  {/* Delete Button */}
                  <button
                    onClick={() =>
                      setSteps(steps.filter((s) => s.id !== step.id))
                    }
                    className="text-slate-600 hover:text-red-500 p-2 transition-colors"
                    title="Remove this step"
                  >
                    <Trash2 size={16} />
                  </button>
                </Reorder.Item>
              ))}
            </AnimatePresence>
          </Reorder.Group>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={handleExport}
            className="bg-gradient-to-r from-teal-600 to-blue-600 hover:from-teal-500 hover:to-blue-500 text-white font-bold py-3 px-6 rounded-lg shadow-lg flex items-center gap-2 transform transition hover:scale-105"
          >
            <Save size={20} /> Generate Code
          </button>
        </div>
      </div>
    </div>
  );
}
