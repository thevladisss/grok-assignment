import { useCallback, useEffect, useMemo, useState } from "react";
import { getConfig } from "./service/config.service";
import { getLatestEvalReport, runEval } from "./service/evals.service";
import { getHealth } from "./service/health.service";
import {
  createLead as createLeadApi,
  getLeadActivity,
  getLeadOutreach,
  getLeads,
  runLeadGrokChain,
  transitionLeadStage,
} from "./service/leads.service";
import { debounce } from "./utils/debounce.util";

const SEARCH_MIN_TRHESHOLD = 2;

function App() {
  const [config, setConfig] = useState(null);
  const [health, setHealth] = useState(null);
  const [leads, setLeads] = useState([]);
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [activity, setActivity] = useState([]);
  const [leadOutreach, setLeadOutreach] = useState(null);
  const [isOutreachModalOpen, setIsOutreachModalOpen] = useState(false);
  const [latestReport, setLatestReport] = useState(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [chainLoading, setChainLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [newLead, setNewLead] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    title: "",
    industry: "",
  });
  const [transition, setTransition] = useState({ stage: "", reason: "" });

  const selectedLead = useMemo(
    () => leads.find((lead) => lead._id === selectedLeadId),
    [leads, selectedLeadId],
  );

  const loadHealthAndConfig = useCallback(async () => {
    const [healthData, configData] = await Promise.all([
      getHealth(),
      getConfig(),
    ]);

    setHealth(healthData);
    setConfig(configData);
    setTransition((prev) => ({
      ...prev,
      stage: prev.stage || configData.pipelineStages?.[0] || "",
    }));
  }, []);

  const loadLeads = useCallback(async (query = "") => {
    setLoading(true);
    setError("");
    try {
      const data = await getLeads(query);
      setLeads(data.items || []);
      setSelectedLeadId((prevSelectedLeadId) => {
        if (prevSelectedLeadId) return prevSelectedLeadId;
        return data.items?.[0]?._id || "";
      });
    } catch (e) {
      setError(e.message || "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, []);

  const debouncedLoadLeads = useMemo(
    () => debounce(loadLeads, 350),
    [loadLeads],
  );

  useEffect(() => {
    return () => {
      debouncedLoadLeads.cancel();
    };
  }, [debouncedLoadLeads]);

  async function loadLeadActivity(leadId) {
    if (!leadId) return;
    try {
      const data = await getLeadActivity(leadId);
      setActivity(data);
    } catch (e) {
      setError(e.message || "Failed to load lead activity");
    }
  }

  async function loadLeadOutreach(leadId) {
    if (!leadId) {
      setLeadOutreach(null);
      return;
    }

    try {
      const data = await getLeadOutreach(leadId);
      setLeadOutreach(data);
    } catch (e) {
      const message = e.message || "";

      if (
        message.includes("Outreach not generated") ||
        message.includes("Lead not found")
      ) {
        setLeadOutreach(null);
        return;
      }

      setLeadOutreach(null);
      setError(message || "Failed to load lead outreach");
    }
  }

  const loadLatestReport = useCallback(async () => {
    try {
      const data = await getLatestEvalReport();
      setLatestReport(data);
    } catch {
      setLatestReport(null);
    }
  }, []);

  useEffect(() => {
    loadHealthAndConfig().catch((e) => setError(e.message));
    loadLeads().catch((e) => setError(e.message));
    loadLatestReport().catch(() => {});
  }, [loadHealthAndConfig, loadLeads, loadLatestReport]);

  useEffect(() => {
    setIsOutreachModalOpen(false);

    if (!selectedLeadId) {
      setActivity([]);
      setLeadOutreach(null);
      return;
    }

    loadLeadActivity(selectedLeadId).catch((e) => setError(e.message));
    loadLeadOutreach(selectedLeadId).catch((e) => setError(e.message));
  }, [selectedLeadId]);

  const handleLeadInput = (key, value) => {
    setNewLead((prev) => ({ ...prev, [key]: value }));
  };

  const handleLeadInputChange = (key) => (event) => {
    handleLeadInput(key, event.target.value);
  };

  const handleSearchInputChange = (event) => {
    const query = event.target.value;
    setSearch(query);
    const normalizedQuery = query.trim();

    if (normalizedQuery.length >= SEARCH_MIN_TRHESHOLD) {
      debouncedLoadLeads(query);
    }

    //  resetting
    else if (normalizedQuery.length === 0) {
      debouncedLoadLeads(query);
    }
  };

  const handleTransitionStageChange = (event) => {
    setTransition((prev) => ({
      ...prev,
      stage: event.target.value,
    }));
  };

  const handleTransitionReasonChange = (event) => {
    setTransition((prev) => ({
      ...prev,
      reason: event.target.value,
    }));
  };

  async function createLead(event) {
    event.preventDefault();
    setError("");
    try {
      await createLeadApi(newLead);
      setNewLead({
        firstName: "",
        lastName: "",
        email: "",
        company: "",
        title: "",
        industry: "",
      });
      await loadLeads(search);
    } catch (e) {
      setError(e.message || "Failed to create lead");
    }
  }

  async function runChain() {
    if (!selectedLeadId) return;
    setChainLoading(true);
    setError("");
    try {
      await runLeadGrokChain(selectedLeadId);
      await Promise.all([
        loadLeads(search),
        loadLeadActivity(selectedLeadId),
        loadLeadOutreach(selectedLeadId),
      ]);
    } catch (e) {
      setError(e.message || "Failed to run Grok chain");
    } finally {
      setChainLoading(false);
    }
  }

  async function transitionStage(event) {
    event.preventDefault();
    if (!selectedLeadId) return;
    setError("");
    try {
      await transitionLeadStage(selectedLeadId, transition);
      setTransition((prev) => ({ ...prev, reason: "" }));
      await Promise.all([loadLeads(search), loadLeadActivity(selectedLeadId)]);
    } catch (e) {
      setError(e.message || "Failed to transition lead stage");
    }
  }

  async function runEvaluation() {
    setEvalLoading(true);
    setError("");
    try {
      await runEval(
        [
          config?.models?.baseline,
          config?.models?.primary,
          config?.models?.secondary,
        ].filter(Boolean),
      );
      await loadLatestReport();
    } catch (e) {
      setError(e.message || "Failed to run evaluation");
    } finally {
      setEvalLoading(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl bg-slate-50 px-6 py-8 text-slate-900">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Grok SDR Demo</h1>
          <p className="text-sm text-slate-600">
            Lead qualification, outreach generation, and pipeline coordination.
          </p>
        </div>
        <button
          className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
          onClick={() => loadLeads(search)}
          type="button"
        >
          Refresh
        </button>
      </header>

      {error ? (
        <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <section className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded border border-slate-200 bg-white p-4">
          <div className="text-xs uppercase text-slate-500">API Health</div>
          <div className="mt-2 font-semibold">
            {health?.service || "Loading..."}
          </div>
          <div className="text-sm text-slate-600">
            Mongo: {health?.dependencies?.mongo?.state || "unknown"}
          </div>
        </div>
        <div className="rounded border border-slate-200 bg-white p-4">
          <div className="text-xs uppercase text-slate-500">Grok Status</div>
          <div className="mt-2 font-semibold">
            {health?.dependencies?.grok?.configured
              ? "Configured"
              : "Fallback Only"}
          </div>
          <div className="text-sm text-slate-600">
            Breaker: {health?.dependencies?.grok?.circuit?.status || "closed"}
          </div>
        </div>
        <div className="rounded border border-slate-200 bg-white p-4">
          <div className="text-xs uppercase text-slate-500">
            Pipeline Stages
          </div>
          <div className="mt-2 text-sm text-slate-700">
            {(config?.pipelineStages || []).join(" -> ")}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-4">
          <div className="rounded border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Leads</h2>
              <input
                className="w-52 rounded border border-slate-300 px-3 py-1.5 text-sm"
                placeholder="Search by name/company"
                value={search}
                onChange={handleSearchInputChange}
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-slate-500">
                  <tr>
                    <th className="pb-2">Name</th>
                    <th className="pb-2">Company</th>
                    <th className="pb-2">Stage</th>
                    <th className="pb-2">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="py-3 text-slate-500">
                        Loading leads...
                      </td>
                    </tr>
                  ) : leads.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-3 text-slate-500">
                        No leads yet.
                      </td>
                    </tr>
                  ) : (
                    leads.map((lead) => (
                      <tr
                        className={`cursor-pointer border-t border-slate-100 ${
                          selectedLeadId === lead._id ? "bg-slate-50" : ""
                        }`}
                        key={lead._id}
                        onClick={() => setSelectedLeadId(lead._id)}
                      >
                        <td className="py-2">
                          {lead.firstName} {lead.lastName}
                        </td>
                        <td className="py-2">{lead.company}</td>
                        <td className="py-2">{lead.stage}</td>
                        <td className="py-2">{lead.score?.value ?? "-"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <form
            className="rounded border border-slate-200 bg-white p-4"
            onSubmit={createLead}
          >
            <h2 className="mb-3 font-semibold">Create Lead</h2>
            <div className="grid gap-2 md:grid-cols-2">
              <input
                className="rounded border border-slate-300 px-3 py-2 text-sm"
                placeholder="First name"
                required
                value={newLead.firstName}
                onChange={handleLeadInputChange("firstName")}
              />
              <input
                className="rounded border border-slate-300 px-3 py-2 text-sm"
                placeholder="Last name"
                required
                value={newLead.lastName}
                onChange={handleLeadInputChange("lastName")}
              />
              <input
                className="rounded border border-slate-300 px-3 py-2 text-sm"
                placeholder="Email"
                required
                type="email"
                value={newLead.email}
                onChange={handleLeadInputChange("email")}
              />
              <input
                className="rounded border border-slate-300 px-3 py-2 text-sm"
                placeholder="Company"
                required
                value={newLead.company}
                onChange={handleLeadInputChange("company")}
              />
              <input
                className="rounded border border-slate-300 px-3 py-2 text-sm md:col-span-2"
                placeholder="Title"
                value={newLead.title}
                onChange={handleLeadInputChange("title")}
              />
              <input
                className="rounded border border-slate-300 px-3 py-2 text-sm md:col-span-2"
                placeholder="Industry"
                value={newLead.industry}
                onChange={handleLeadInputChange("industry")}
              />
            </div>
            <button
              className="mt-3 rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
              type="submit"
            >
              Add Lead
            </button>
          </form>
        </div>

        <aside className="space-y-4">
          <div className="rounded border border-slate-200 bg-white p-4">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-semibold">Model Evaluation</h2>
              <button
                className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                disabled={evalLoading}
                onClick={runEvaluation}
                type="button"
              >
                {evalLoading ? "Running..." : "Run Eval"}
              </button>
            </div>
            {latestReport ? (
              <div className="space-y-2 text-xs">
                <div>
                  <span className="font-semibold">Winner:</span>{" "}
                  {latestReport.metrics?.winnerModel || "n/a"}
                </div>
                <div>
                  <span className="font-semibold">Recommendation:</span>{" "}
                  {latestReport.recommendation}
                </div>
                <div className="rounded bg-slate-50 p-2">
                  <pre className="overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(latestReport.metrics?.perModel, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-500">
                Run evaluation to compare Grok model variants.
              </div>
            )}
          </div>

          <div className="rounded border border-slate-200 bg-white p-4">
            <h2 className="mb-2 font-semibold">Lead Detail</h2>
            {selectedLead ? (
              <>
                <div className="text-sm">
                  <div className="font-medium">
                    {selectedLead.firstName} {selectedLead.lastName}
                  </div>
                  <div className="text-slate-600">{selectedLead.email}</div>
                  <div className="text-slate-600">{selectedLead.company}</div>
                </div>
                <div className="mt-3 rounded bg-slate-50 p-2 text-sm">
                  Qualification:{" "}
                  {selectedLead.qualification?.status || "not run"}
                  <br />
                  Score: {selectedLead.score?.value ?? "-"} (
                  {selectedLead.score?.label || "n/a"})
                </div>
                <button
                  className="mt-3 w-full rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
                  disabled={chainLoading}
                  onClick={runChain}
                  type="button"
                >
                  {chainLoading ? "Running Chain..." : "Run Grok Chain"}
                </button>
                <form className="mt-3 space-y-2" onSubmit={transitionStage}>
                  <select
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    onChange={handleTransitionStageChange}
                    value={transition.stage}
                  >
                    {(config?.pipelineStages || []).map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                  <input
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
                    placeholder="Reason for transition"
                    required
                    value={transition.reason}
                    onChange={handleTransitionReasonChange}
                  />
                  <button
                    className="w-full rounded bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
                    type="submit"
                  >
                    Move Stage
                  </button>
                </form>
              </>
            ) : (
              <div className="text-sm text-slate-500">
                Select a lead to inspect details.
              </div>
            )}
          </div>

          <div className="rounded border border-slate-200 bg-white p-4">
            <h2 className="mb-2 font-semibold">Activity Timeline</h2>
            {leadOutreach ? (
              <button
                className="mb-3 block w-full rounded border border-emerald-200 bg-emerald-50 p-3 text-left text-sm hover:bg-emerald-100"
                onClick={() => setIsOutreachModalOpen(true)}
                type="button"
              >
                <div className="font-semibold text-emerald-900">
                  Outreach available
                </div>
                <div className="mt-1 text-emerald-800">
                  {leadOutreach.subject || "No subject"}
                </div>
                <div className="mt-1 text-xs text-emerald-700">
                  Click to view full outreach message
                </div>
              </button>
            ) : null}
            <div className="max-h-80 space-y-2 overflow-auto">
              {activity.length === 0 ? (
                <div className="text-sm text-slate-500">No activity yet.</div>
              ) : (
                activity.map((entry) => (
                  <div
                    className="rounded border border-slate-200 p-2 text-xs"
                    key={entry._id}
                  >
                    <div className="font-semibold">{entry.type}</div>
                    <div className="text-slate-500">
                      {new Date(entry.createdAt).toLocaleString()}
                    </div>
                    <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-[11px] text-slate-700">
                      {JSON.stringify(entry.payload, null, 2)}
                    </pre>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </section>

      {isOutreachModalOpen && leadOutreach ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setIsOutreachModalOpen(false)}
          role="presentation"
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <h2 className="text-lg font-semibold">Lead Outreach</h2>
              <button
                className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-100"
                onClick={() => setIsOutreachModalOpen(false)}
                type="button"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <div className="text-xs uppercase text-slate-500">Subject</div>
                <div className="font-medium text-slate-900">
                  {leadOutreach.subject || "No subject"}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase text-slate-500">Body</div>
                <div className="whitespace-pre-wrap rounded bg-slate-50 p-3 text-slate-800">
                  {leadOutreach.body || "No body"}
                </div>
              </div>
              <div className="grid gap-2 text-xs text-slate-600 md:grid-cols-3">
                <div>
                  <span className="font-semibold text-slate-700">Tone:</span>{" "}
                  {leadOutreach.tone || "n/a"}
                </div>
                <div>
                  <span className="font-semibold text-slate-700">Model:</span>{" "}
                  {leadOutreach.model || "n/a"}
                </div>
                <div>
                  <span className="font-semibold text-slate-700">
                    Generated:
                  </span>{" "}
                  {leadOutreach.generatedAt
                    ? new Date(leadOutreach.generatedAt).toLocaleString()
                    : "n/a"}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

export default App;
