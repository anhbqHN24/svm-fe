export interface HumanAction {
  id: number;
  label: string;
  description: string;
  opcode: number;
  template: (args: string[]) => string; // Hàm sinh text mô tả trên UI
}

export const HUMAN_ACTIONS: HumanAction[] = [
  // --- DATA & VARIABLES ---
  {
    id: 1,
    opcode: 0x01, // LOAD_IMM
    label: "Set Number",
    description: "Set a specific value (0-255) to a Variable.",
    template: (a) =>
      `Set <b>${a[0]}</b> to value <span class="text-teal-400 font-mono">${a[1]}</span>`,
  },
  {
    id: 2,
    opcode: 0x02, // MOV
    label: "Copy Value",
    description: "Copy value from one Variable to another.",
    template: (a) => `Copy value from <b>${a[1]}</b> to <b>${a[0]}</b>`,
  },

  // --- MATH ---
  {
    id: 3,
    opcode: 0x10, // ADD
    label: "Add (+)",
    description: "Add value of Source to Destination.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> + <b>${a[1]}</b>`,
  },
  {
    id: 4,
    opcode: 0x11, // SUB
    label: "Subtract (-)",
    description: "Subtract Source from Destination.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> - <b>${a[1]}</b>`,
  },
  {
    id: 5,
    opcode: 0x12, // MUL
    label: "Multiply (*)",
    description: "Multiply Destination by Source.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> * <b>${a[1]}</b>`,
  },
  {
    id: 6,
    opcode: 0x13, // DIV
    label: "Divide (/)",
    description: "Divide Destination by Source.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> / <b>${a[1]}</b>`,
  },
  {
    id: 7,
    opcode: 0x14, // MOD
    label: "Modulo (%)",
    description: "Get remainder of division.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> % <b>${a[1]}</b>`,
  },

  // --- LOGIC (BITWISE) ---
  {
    id: 20,
    opcode: 0x20, // AND
    label: "Bitwise AND (&)",
    description: "Perform logical AND operation.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> & <b>${a[1]}</b>`,
  },
  {
    id: 21,
    opcode: 0x21, // OR
    label: "Bitwise OR (|)",
    description: "Perform logical OR operation.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> | <b>${a[1]}</b>`,
  },
  {
    id: 22,
    opcode: 0x22, // XOR
    label: "Bitwise XOR (^)",
    description: "Perform logical XOR operation.",
    template: (a) => `<b>${a[0]}</b> = <b>${a[0]}</b> ^ <b>${a[1]}</b>`,
  },

  // --- TEXT OPERATIONS ---
  {
    id: 40,
    opcode: 0x40, // CONCAT
    label: "Join Values (Concat)",
    description: "Merge two values (Text or Number) together.",
    template: (a) => `Append <b>${a[1]}</b> to end of <b>${a[0]}</b>`,
  },

  // --- FLOW CONTROL ---
  {
    id: 30,
    opcode: 0x30, // CMP
    label: "Compare Values",
    description: "Compare two variables to set Flag (Equal/Greater/Less).",
    template: (a) => `Compare: Is <b>${a[0]}</b> vs <b>${a[1]}</b>?`,
  },
  {
    id: 31,
    opcode: 0x31, // JMP
    label: "Jump Always",
    description: "Jump to a specific Line Number unconditionally.",
    template: (a) =>
      `Go to Line <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },
  {
    id: 32,
    opcode: 0x32, // JEQ
    label: "Jump if Equal (==)",
    description: "Jump only if previous comparison was Equal.",
    template: (a) =>
      `If <span class="text-green-400">EQUAL</span>, go to Line <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },
  {
    id: 33,
    opcode: 0x33, // JNE
    label: "Jump if Not Equal (!=)",
    description: "Jump if previous comparison was NOT Equal.",
    template: (a) =>
      `If <span class="text-red-400">NOT EQUAL</span>, go to Line <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },
  {
    id: 34,
    opcode: 0x34, // JGT
    label: "Jump if Greater (>)",
    description: "Jump if first value was Greater than second.",
    template: (a) =>
      `If <span class="text-purple-400">GREATER</span>, go to Line <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },
  {
    id: 35,
    opcode: 0x35, // JLT
    label: "Jump if Less (<)",
    description: "Jump if first value was Less than second.",
    template: (a) =>
      `If <span class="text-blue-400">LESS</span>, go to Line <span class="text-orange-400 font-mono">#${a[1]}</span>`,
  },

  // --- OUTPUT & SYSTEM ---
  {
    id: 90,
    opcode: 0xee, // PRINT_INT
    label: "Print Number",
    description: "Log the integer value of a variable.",
    template: (a) => `Print Number in <b>${a[0]}</b>`,
  },
  {
    id: 91,
    opcode: 0xf0, // PRINT_STR
    label: "Print Text",
    description: "Log the text content of a variable.",
    template: (a) => `Print Text in <b>${a[0]}</b>`,
  },
  {
    id: 99,
    opcode: 0xff, // HALT
    label: "Stop Program",
    description: "Terminates the program execution.",
    template: () =>
      `<span class="text-red-500 font-bold">STOP EXECUTION</span>`,
  },
];
