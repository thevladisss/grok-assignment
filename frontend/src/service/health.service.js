import { apiRequest } from "./api.service";

export function getHealth() {
  return apiRequest("/api/health");
}
