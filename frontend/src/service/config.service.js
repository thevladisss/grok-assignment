import { apiRequest } from "./api.service";

export function getConfig() {
  return apiRequest("/api/config");
}
