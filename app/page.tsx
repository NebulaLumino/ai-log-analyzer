"use client";
import { useState } from "react";

export default function LogAnalyzerPage() {
  const [logs, setLogs] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!logs.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logs }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const sevColor = (sev: string) => {
    if (sev === "critical") return "text-red-400 bg-red-950/40 border-red-800";
    if (sev === "error") return "text-red-300 bg-red-900/30 border-red-700";
    if (sev === "warning") return "text-yellow-400 bg-yellow-950/40 border-yellow-800";
    return "text-blue-400 bg-blue-950/40 border-blue-800";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-4xl">📡</span>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent">
              AI Log Event Correlation & Root Cause Analyzer
            </h1>
          </div>
          <p className="text-gray-400 text-sm">
            Paste system logs and get AI-powered event correlation, root cause analysis, timeline reconstruction, and resolution steps.
          </p>
        </div>

        <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 mb-8">
          <label className="block text-sm font-medium text-gray-300 mb-2">Log Events</label>
          <textarea
            className="w-full h-52 bg-gray-900/80 border border-gray-600 rounded-xl p-4 text-xs text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none font-mono"
            placeholder={`Paste log entries:\n\n2026-04-19T02:15:00Z ERROR [api-gateway] Connection timeout to auth-service\n2026-04-19T02:15:01Z CRITICAL [db] MySQL replication lag > 30s\n2026-04-19T02:15:03Z ERROR [auth] 503 Service Unavailable\n2026-04-19T02:15:05Z WARN [cache] Redis memory at 94%\n...`}
            value={logs}
            onChange={(e) => setLogs(e.target.value)}
          />
          <button
            onClick={generate}
            disabled={loading}
            className="mt-4 px-6 py-3 bg-rose-600 hover:bg-rose-500 disabled:bg-rose-800 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all"
          >
            {loading ? "⏳ Analyzing Logs..." : "🔍 Analyze & Correlate Logs"}
          </button>
          {error && <p className="mt-3 text-red-400 text-sm">⚠️ {error}</p>}
        </div>

        {result && (
          <div className="space-y-6">
            {result.summary && (
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-4 text-center">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Total Events</p>
                  <p className="text-2xl font-bold text-rose-400">{result.summary.totalEvents}</p>
                </div>
                {Object.entries(result.summary.severityCounts || {}).map(([sev, count]) => (
                  <div key={sev} className="bg-gray-800/60 border border-gray-700 rounded-2xl p-4 text-center">
                    <p className="text-xs text-gray-500 uppercase tracking-wide">{sev}</p>
                    <p className={`text-2xl font-bold ${sev === "critical" || sev === "error" ? "text-red-400" : "text-yellow-400"}`}>{count as number}</p>
                  </div>
                ))}
              </div>
            )}

            {result.summary?.primaryRootCause && (
              <div className="bg-red-950/40 border border-red-800/60 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-red-300 mb-2">🎯 Primary Root Cause</h3>
                <p className="text-gray-200 font-medium">{result.summary.primaryRootCause}</p>
                <p className="text-xs text-gray-500 mt-1">Confidence: {result.summary.confidence}</p>
              </div>
            )}

            {result.eventCorrelation && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-rose-300 mb-4">🔗 Event Clusters</h3>
                <div className="space-y-3">
                  {result.eventCorrelation.map((c: any, i: number) => (
                    <div key={i} className="bg-gray-900/60 border border-gray-700 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs bg-rose-900 text-rose-300 px-2 py-0.5 rounded-full font-bold">Cluster {c.clusterId}</span>
                        <span className="font-semibold text-rose-200">{c.description}</span>
                        <span className={`text-xs ml-auto border px-2 py-0.5 rounded-full ${sevColor(c.severity)}`}>{c.severity}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">Component: {c.affectedComponent} · {c.eventCount} events · {c.firstOccurrence} → {c.lastOccurrence}</p>
                      {(c.logSamples || []).slice(0, 2).map((s: string, j: number) => (
                        <pre key={j} className="text-xs text-gray-400 bg-gray-950 rounded p-2 mt-1 overflow-x-auto">{s}</pre>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.timeline && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-rose-300 mb-4">⏱️ Event Timeline</h3>
                <div className="space-y-2">
                  {result.timeline.map((t: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 bg-gray-900/40 rounded-lg p-2">
                      <span className="text-xs font-mono text-gray-500 w-36">{t.timestamp}</span>
                      <span className={`text-xs border px-2 py-0.5 rounded ${sevColor(t.severity)}`}>{t.severity}</span>
                      <span className="text-xs text-gray-400 w-28">{t.component}</span>
                      <span className="text-sm text-gray-300">{t.event}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.resolutionSteps && (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-rose-300 mb-4">🛠️ Resolution Steps</h3>
                <div className="space-y-3">
                  {result.resolutionSteps.map((s: any, i: number) => (
                    <div key={i} className="bg-gray-900/60 border border-gray-700 rounded-xl p-4 flex items-start gap-3">
                      <span className="text-lg font-bold text-rose-400">{s.step}.</span>
                      <div>
                        <p className="text-sm font-medium text-gray-200">{s.action}</p>
                        <p className="text-xs text-gray-500 mt-0.5">Rationale: {s.rationale}</p>
                        <div className="flex gap-3 mt-1">
                          <span className={`text-xs ${s.automated ? "text-green-400" : "text-yellow-400"}`}>
                            {s.automated ? "🤖 Automated" : "👤 Manual"}
                          </span>
                          <span className="text-xs text-gray-500">Est. MTTR: {s.estimatedMTTR}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
