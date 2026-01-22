export type OpCodeCategory =
  | "DATA"
  | "MATH"
  | "LOGIC"
  | "FLOW"
  | "STRING"
  | "IO";
export type ArgType = "REG" | "VAL" | "ADDR" | "NONE";

export interface OpCodeDef {
  code: number;
  name: string;
  category: OpCodeCategory;
  args: [ArgType, ArgType]; // [P1, P2]
}

export const OPCODES: Record<number, OpCodeDef> = {
  // --- Data ---
  0x01: {
    code: 0x01,
    name: "LOAD_IMM",
    category: "DATA",
    args: ["REG", "VAL"],
  },
  0x02: { code: 0x02, name: "MOV", category: "DATA", args: ["REG", "REG"] },

  // --- Arithmetic ---
  0x10: { code: 0x10, name: "ADD", category: "MATH", args: ["REG", "REG"] },
  0x11: { code: 0x11, name: "SUB", category: "MATH", args: ["REG", "REG"] },
  0x12: { code: 0x12, name: "MUL", category: "MATH", args: ["REG", "REG"] },
  0x13: { code: 0x13, name: "DIV", category: "MATH", args: ["REG", "REG"] },
  0x14: { code: 0x14, name: "MOD", category: "MATH", args: ["REG", "REG"] },

  // --- Logic ---
  0x20: { code: 0x20, name: "AND", category: "LOGIC", args: ["REG", "REG"] },
  0x21: { code: 0x21, name: "OR", category: "LOGIC", args: ["REG", "REG"] },
  0x22: { code: 0x22, name: "XOR", category: "LOGIC", args: ["REG", "REG"] },

  // --- Control Flow ---
  0x30: { code: 0x30, name: "CMP", category: "FLOW", args: ["REG", "REG"] },
  0x31: { code: 0x31, name: "JMP", category: "FLOW", args: ["NONE", "ADDR"] },
  0x32: { code: 0x32, name: "JEQ", category: "FLOW", args: ["NONE", "ADDR"] },
  0x33: { code: 0x33, name: "JNE", category: "FLOW", args: ["NONE", "ADDR"] },
  0x34: { code: 0x34, name: "JGT", category: "FLOW", args: ["NONE", "ADDR"] },
  0x35: { code: 0x35, name: "JLT", category: "FLOW", args: ["NONE", "ADDR"] },

  // --- String Ops ---
  0x40: {
    code: 0x40,
    name: "CONCAT",
    category: "STRING",
    args: ["REG", "REG"],
  },

  // --- IO & System ---
  0xee: {
    code: 0xee,
    name: "PRINT_INT",
    category: "IO",
    args: ["REG", "NONE"],
  },
  0xf0: {
    code: 0xf0,
    name: "PRINT_STR",
    category: "IO",
    args: ["REG", "NONE"],
  },
  0xff: { code: 0xff, name: "HALT", category: "IO", args: ["NONE", "NONE"] },
};
