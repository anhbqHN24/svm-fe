// src/lib/api.ts
import axios from "axios";
import {
  APIResponse,
  AccountView,
  WriteAccountRequest,
  ExecuteAccountRequest,
  ExecuteResponse,
} from "@/types";
import { getSessionId } from "@/lib/sessions";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9924";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const sessionId = getSessionId();

    if (sessionId) {
      config.headers["X-Session-ID"] = sessionId;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export const svmApi = {
  getAll: async () => {
    const res = await api.get<APIResponse<AccountView[]>>("/all");
    return res.data;
  },
  read: async (address: string) => {
    const res = await api.get<APIResponse<AccountView>>(`/read/${address}`);
    return res.data;
  },
  write: async (payload: WriteAccountRequest) => {
    const res = await api.post<APIResponse<AccountView>>("/write", payload);
    return res.data;
  },
  compile: async (source_code: string): Promise<Blob> => {
    const res = await api.post<Blob>(
      "/compile",
      { source_code },
      { responseType: "blob" }, // everything from server will be returned as a Blob
    );
    return res.data;
  },
  execute: async (payload: ExecuteAccountRequest) => {
    const res = await api.post<APIResponse<ExecuteResponse>>(
      "/execute",
      payload,
    );
    return res.data;
  },
};
