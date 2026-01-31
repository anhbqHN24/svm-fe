export interface HumanAction {
  id: number;
  label: string;
  description: string;
  opcode: number;
  template: (args: string[]) => string; // Function to generate descriptive text on the UI
}

export const HUMAN_ACTIONS: HumanAction[] = [
  // --- DATA & VARIABLES ---
  {
    id: 1,
    opcode: 0x01, // Mapping to LOAD_IMM but logically represents "SET"
    label: "SET",
    description:
      'Assign a Number or String to a Variable (e.g., SET x 10, SET msg "hello").',
    template: (a) =>
      `Set <b>${a[0]}</b> = <span class="text-teal-400 font-mono">${a[1]}</span>`,
  },

  // --- MATH ---
  {
    id: 3,
    opcode: 0x10, // ADD
    label: "ADD",
    description: "Add value of Source to Destination (Dest = Dest + Src).",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> + <b>${a[1]}</b>`,
  },
  {
    id: 4,
    opcode: 0x11, // SUB
    label: "SUB",
    description: "Subtract Source from Destination (Dest = Dest - Src).",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> - <b>${a[1]}</b>`,
  },
  {
    id: 5,
    opcode: 0x12, // MUL
    label: "MUL",
    description: "Multiply Destination by Source (Dest = Dest * Src).",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> * <b>${a[1]}</b>`,
  },
  {
    id: 6,
    opcode: 0x13, // DIV
    label: "DIV",
    description: "Divide Destination by Source (Dest = Dest / Src).",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> / <b>${a[1]}</b>`,
  },
  {
    id: 7,
    opcode: 0x14, // MOD
    label: "MOD",
    description: "Get remainder of division (Dest = Dest % Src).",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> % <b>${a[1]}</b>`,
  },

  // --- LOGIC (BITWISE) ---
  {
    id: 20,
    opcode: 0x20, // AND
    label: "AND",
    description: "Perform logical AND operation.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> & <b>${a[1]}</b>`,
  },
  {
    id: 21,
    opcode: 0x21, // OR
    label: "OR",
    description: "Perform logical OR operation.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> | <b>${a[1]}</b>`,
  },
  {
    id: 22,
    opcode: 0x22, // XOR
    label: "XOR",
    description: "Perform logical XOR operation.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> ^ <b>${a[1]}</b>`,
  },

  // --- TEXT OPERATIONS ---
  {
    id: 40,
    opcode: 0x40, // CONCAT
    label: "CONCAT",
    description: "Merge two values/strings together.",
    template: (a) => `Append <b>${a[1]}</b> to end of <b>${a[0]}</b>`,
  },

  // --- FLOW CONTROL ---
  {
    id: 30,
    opcode: 0x30, // CMP
    label: "CMP",
    description: "Compare two variables to set Flag (Equal/Greater/Less).",
    template: (a) => `Compare: Is <b>${a[0]}</b> vs <b>${a[1]}</b>?`,
  },
  {
    id: 31,
    opcode: 0x31, // JMP
    label: "JMP",
    description: "Jump to a specific Line Address unconditionally.",
    template: (a) =>
      `Go to Address <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },
  {
    id: 32,
    opcode: 0x32, // JEQ
    label: "JEQ",
    description: "Jump only if previous comparison was Equal.",
    template: (a) =>
      `If <span class="text-green-400">EQUAL</span>, go to Addr <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },
  {
    id: 33,
    opcode: 0x33, // JNE
    label: "JNE",
    description: "Jump if previous comparison was NOT Equal.",
    template: (a) =>
      `If <span class="text-red-400">NOT EQUAL</span>, go to Addr <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },
  {
    id: 34,
    opcode: 0x34, // JGT
    label: "JGT",
    description: "Jump if first value was Greater than second.",
    template: (a) =>
      `If <span class="text-purple-400">GREATER</span>, go to Addr <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },
  {
    id: 35,
    opcode: 0x35, // JLT
    label: "JLT",
    description: "Jump if first value was Less than second.",
    template: (a) =>
      `If <span class="text-blue-400">LESS</span>, go to Addr <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },

  // --- OUTPUT & SYSTEM ---
  {
    id: 90,
    opcode: 0xee, // PRINT_INT
    label: "PRINT_INT",
    description: "Force log the variable content as Integer.",
    template: (a) => `Print Value in <b>${a[0]}</b>`,
  },
  {
    id: 91,
    opcode: 0xf0, // PRINT_STR
    label: "PRINT_STR",
    description: "Force log the variable content as String.",
    template: (a) => `Print Text in <b>${a[0]}</b>`,
  },
  {
    id: 99,
    opcode: 0xff, // HALT
    label: "HALT",
    description: "Terminates the program execution.",
    template: () =>
      `<span class="text-red-500 font-bold">STOP EXECUTION</span>`,
  },
];
