// src/types/index.ts

export type Address = string;

export interface AccountView {
  key: string;
  lamports: number;
  data: string; // Base64 encoded string from Go JSON marshal usually, but here likely byte array or hex depending on marshaller
  data_hex: string; // Custom field from your Go code
  owner: Address | null;
  executable: boolean;
}

export interface WriteAccountRequest {
  owner: Address;
  data: string | number | Record<string, unknown>;
  executable: boolean;
}

export interface ExecuteParam {
  value: number | string;
  type: number; // 0: primitive, 1: address
}

export interface ExecuteParams {
  param_1: ExecuteParam;
  param_2: ExecuteParam;
}

export interface ExecuteAccountRequest {
  prog_addr: Address;
  params: ExecuteParams;
}

export interface ExecuteResponse {
  prog_addr: Address;
  data_addr: Address;
  compute_cost: number;
  logs: string[];
}

export interface APIResponse<T> {
  status: string;
  message?: string;
  data?: T;
}
