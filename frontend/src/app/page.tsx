
"use client";

import { useState } from "react";

const jobs = [
  {
    id: "AG-008",
    task: "Analyze server CPU utilization",
    status: "Completed",
    duration: "6.9s",
    time: "Just now",
  },
  {
    id: "AG-007",
    task: "Investigate API response latency",
    status: "Completed",
    duration: "10.6s",
    time: "12 min ago",
  },
  {
    id: "AG-006",
    task: "Review application logs",
    status: "Failed",
    duration: "4.2s",
    time: "28 min ago",
  },
];

const navigation = [
  { name: "Overview", icon: "◫" },
  { name: "AI Agent", icon: "✳" },
  { name: "Job History", icon: "▤" },
  { name: "Monitoring", icon: "◉" },
];

export default function Home() {
  const [active, setActive] = useState("Overview");
  const [prompt, setPrompt] = useState("");

  return (
    <main className="min-h-screen bg-[#090e13] text-slate-200 flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-white/[0.07] bg-[#0c1219] p-5">
        <div className="flex items-center gap-3 mb-12">
          <div className="h-10 w-10 rounded-xl bg-teal-400/10 border border-teal-400/20 flex items-center justify-center text-teal-400 text-xl">
            ✳
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wide text-white">
              AgentOps
            </h1>
            <p className="text-xs text-slate-500">AI DevOps Platform</p>
          </div>
        </div>

        <p className="text-[10px] font-semibold tracking-[0.2em] text-slate-600 mb-4">
          WORKSPACE
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => (
            <button
              key={item.name}
              onClick={() => setActive(item.name)}
              className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                active === item.name
                  ? "bg-teal-400/10 text-teal-300 border border-teal-400/10"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="mt-auto rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-xs text-emerald-400">Development mode</span>
          </div>
          <p className="text-xs text-slate-500 leading-5">
            Dashboard preview. Live API integration is coming next.
          </p>
        </div>
      </aside>

      {/* Main content */}
      <section className="flex-1 min-w-0">
        <header className="h-20 border-b border-white/[0.07] flex items-center justify-between px-5 md:px-9">
          <div>
            <p className="text-xs text-slate-500">Workspace / {active}</p>
            <h2 className="text-lg font-semibold text-white">{active}</h2>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-2 text-xs text-slate-400 border border-white/10 rounded-full px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              API development
            </span>
            <div className="h-9 w-9 rounded-full bg-teal-400/10 border border-teal-400/20 flex items-center justify-center text-sm font-semibold text-teal-300">
              A
            </div>
          </div>
        </header>

        <div className="p-5 md:p-9 max-w-[1500px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                Welcome to AgentOps
              </h1>
              <p className="text-sm text-slate-500 mt-2">
                Your autonomous AI DevOps command center.
              </p>
            </div>
            <div className="text-xs text-slate-500 border border-white/10 rounded-lg px-3 py-2">
              Preview data · Not live API metrics
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            {[
              { label: "Total Jobs", value: "02", detail: "Recorded jobs", icon: "▤" },
              { label: "Completed Jobs", value: "02", detail: "Successful executions", icon: "✓" },
              { label: "Failed Jobs", value: "00", detail: "Recorded failures", icon: "!" },
              { label: "Avg. Execution", value: "8.77s", detail: "Average duration", icon: "◷" },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-2xl border border-white/[0.07] bg-[#101821] p-5 hover:border-teal-400/30 transition"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{metric.label}</p>
                  <span className="text-teal-400 text-lg">{metric.icon}</span>
                </div>
                <h3 className="text-3xl font-bold text-white mt-5">
                  {metric.value}
                </h3>
                <p className="text-xs text-slate-500 mt-2">{metric.detail}</p>
              </div>
            ))}
          </div>

          {/* Agent prompt panel */}
          <div className="rounded-2xl border border-teal-400/15 bg-gradient-to-br from-[#112329] to-[#101821] p-6 md:p-7 mb-8">
            <div className="flex items-center gap-3 mb-5">
              <div className="h-10 w-10 rounded-xl bg-teal-400/10 flex items-center justify-center text-teal-300 text-xl">
                ✳
              </div>
              <div>
                <h3 className="font-semibold text-white">AI Agent</h3>
                <p className="text-xs text-slate-400">
                  Give your autonomous DevOps agent a task
                </p>
              </div>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Analyze my server logs and identify potential errors..."
              className="w-full min-h-28 resize-y rounded-xl border border-white/10 bg-[#0b1219] p-4 text-sm text-white placeholder:text-slate-600 outline-none focus:border-teal-400/50"
            />

            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mt-4">
              <p className="text-xs text-slate-500">
                API connection will be enabled in the next step.
              </p>
              <button
                disabled={!prompt.trim()}
                onClick={() => alert("Live agent execution will be connected next.")}
                className="rounded-xl bg-teal-400 px-5 py-3 text-sm font-semibold text-[#071313] hover:bg-teal-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Run Agent ↗
              </button>
            </div>
          </div>

          {/* Execution history */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#101821] overflow-hidden">
            <div className="flex items-center justify-between p-5 md:p-6 border-b border-white/[0.07]">
              <div>
                <h3 className="font-semibold text-white">Recent Executions</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Preview of agent execution history
                </p>
              </div>
              <button
                onClick={() => setActive("Job History")}
                className="text-xs text-teal-400 hover:text-teal-300"
              >
                View history →
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[600px]">
                <thead>
                  <tr className="text-xs text-slate-500 border-b border-white/[0.06]">
                    <th className="font-medium px-6 py-4">JOB ID</th>
                    <th className="font-medium px-6 py-4">TASK</th>
                    <th className="font-medium px-6 py-4">STATUS</th>
                    <th className="font-medium px-6 py-4">DURATION</th>
                    <th className="font-medium px-6 py-4">TIME</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr
                      key={job.id}
                      className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-5 text-xs font-mono text-teal-300">
                        {job.id}
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-300">
                        {job.task}
                      </td>
                      <td className="px-6 py-5">
                        <span
                          className={`text-xs rounded-full px-3 py-1 ${
                            job.status === "Completed"
                              ? "bg-emerald-400/10 text-emerald-400"
                              : "bg-red-400/10 text-red-400"
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-400">
                        {job.duration}
                      </td>
                      <td className="px-6 py-5 text-xs text-slate-500">
                        {job.time}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <footer className="text-center text-xs text-slate-600 mt-8">
            AgentOps · Autonomous AI DevOps Engineer
          </footer>
        </div>
      </section>
    </main>
  );
}
