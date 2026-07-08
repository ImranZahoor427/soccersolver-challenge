import axios from "axios";

/**
 * Base URL comes from the environment so the API host is never hardcoded.
 * Falls back to the local dev backend when unset.
 */
const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";

export const apiClient = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});
