import { apiRequest } from "./api.service";

export function getLatestEvalReport() {
  return apiRequest("/api/evals/reports/latest");
}

export function runEval(models) {
  return apiRequest("/api/evals/runs", {
    method: "POST",
    body: JSON.stringify({ models }),
  });
}
