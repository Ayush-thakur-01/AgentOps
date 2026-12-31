"use client";

import { useEffect, useState } from "react";
import {
  Bot,
  Play,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
} from "lucide-react";

type JobStatus = "PENDING" | "ACTIVE" | "COMPLETED" | "FAILED";

export default function AgentPage() {
  const [prompt, setPrompt] = useState("");
  const [jobId, setJobId] = useState("");
  const [status, setStatus] = useState<JobStatus | "">("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function runAgent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!prompt.trim()) {
      setError("Please enter a task for the AI agent.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");
    setJobId("");
    setStatus("");

    try {
      const response = await fetch("/api/agent/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit agent job.");
      }

      if (!data.jobId) {
        throw new Error("The backend did not return a job ID.");
      }

      setJobId(String(data.jobId));
      setStatus("PENDING");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!jobId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    async function checkJob() {
      try {
        const response = await fetch(
          `/api/agent/jobs/${encodeURIComponent(jobId)}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch job status.");
        }

        if (cancelled) return;

        const currentStatus = String(data.status).toUpperCase() as JobStatus;
        setStatus(currentStatus);

        if (currentStatus === "COMPLETED") {
          setResult(data.result || "The agent completed without a text result.");
          setJobId("");
          return;
        }

        if (currentStatus === "FAILED") {
          setError(data.error || "The agent job failed.");
          setJobId("");
          return;
        }

        timer = setTimeout(checkJob, 2000);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Unable to check job status."
        );
        setJobId("");
      }
    }

    checkJob();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [jobId]);

  const isRunning = Boolean(jobId);

  return (
    <main className="min-h-screen bg-[#080d13] px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="mb-2 text-sm text-slate-500">
            Workspace / AI Agent
          </p>

          <h1 className="text-3xl font-semibold">AI Agent</h1>

          <p className="mt-2 text-slate-400">
            Give your autonomous DevOps agent a task to execute.
          </p>
        </div>

        <section className="rounded-2xl border border-slate-800 bg-[#101720] p-6 shadow-xl">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
              <Bot size={24} />
            </div>

            <div>
              <h2 className="font-semibold">Agent Task Console</h2>
              <p className="text-sm text-slate-400">
                Powered by Gemini and BullMQ
              </p>
            </div>
          </div>

          <form onSubmit={runAgent}>
            <label className="mb-2 block text-sm text-slate-300">
              Describe your task
            </label>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Analyze my Node.js server logs and identify potential errors..."
              rows={6}
              disabled={loading || isRunning}
              className="w-full resize-y rounded-xl border border-slate-700 bg-[#0b1118] p-4 text-white outline-none transition placeholder:text-slate-600 focus:border-teal-400 disabled:opacity-60"
            />

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Your task will run as a background job.
              </p>

              <button
                type="submit"
                disabled={loading || isRunning || !prompt.trim()}
                className="flex items-center gap-2 rounded-lg bg-teal-500 px-6 py-3 font-semibold text-[#061311] transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading || isRunning ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    {loading ? "Submitting..." : "Agent working..."}
                  </>
                ) : (
                  <>
                    <Play size={18} />
                    Run Agent
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {(status || error || result) && (
          <section className="mt-6 rounded-2xl border border-slate-800 bg-[#101720] p-6">
            <h2 className="mb-5 flex items-center gap-2 font-semibold">
              <Sparkles size={19} className="text-teal-400" />
              Execution Details
            </h2>

            {status && (
              <div className="mb-4 flex items-center gap-3">
                {status === "COMPLETED" ? (
                  <CheckCircle2 className="text-teal-400" />
                ) : status === "FAILED" ? (
                  <XCircle className="text-red-400" />
                ) : (
                  <Clock className="text-yellow-400" />
                )}

                <span className="text-sm text-slate-300">
                  Status: <strong>{status}</strong>
                </span>
              </div>
            )}

            {jobId && (
              <p className="mb-4 break-all text-xs text-slate-500">
                Job ID: {jobId}
              </p>
            )}

            {error && (
              <div className="rounded-lg border border-red-900 bg-red-950/30 p-4 text-sm text-red-300">
                {error}
              </div>
            )}

            {result && (
              <div>
                <h3 className="mb-3 text-sm font-medium text-teal-400">
                  Gemini Agent Response
                </h3>

                <pre className="whitespace-pre-wrap break-words rounded-xl border border-slate-800 bg-[#0b1118] p-5 text-sm leading-7 text-slate-200">
                  {result}
                </pre>
              </div>
            )}

            {isRunning && (
              <p className="mt-4 text-xs text-slate-500">
                Checking job status every 2 seconds...
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}