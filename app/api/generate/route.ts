import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const { logs } = await request.json();
  if (!logs) return Response.json({ error: "Logs required" }, { status: 400 });

  const systemPrompt = `You are an expert SRE and log analysis specialist. Return ONLY valid JSON: {
  "summary": {"totalEvents": number, "timeRange": "string", "severityCounts": {"critical": number, "error": number, "warning": number, "info": number}, "primaryRootCause": "string", "confidence": "high|medium|low"},
  "eventCorrelation": [{"clusterId": number, "description": "string", "eventCount": number, "firstOccurrence": "string", "lastOccurrence": "string", "severity": "string", "affectedComponent": "string", "logSamples": ["l1", "l2"]}],
  "timeline": [{"timestamp": "string", "event": "string", "severity": "string", "component": "string", "correlationId": number}],
  "rootCause": {"primaryCause": "string", "secondaryCauses": ["s1"], "evidence": ["e1", "e2"], "affectedServices": ["s1", "s2"], "blastRadius": "string"},
  "resolutionSteps": [{"step": number, "action": "string", "rationale": "string", "automated": boolean, "estimatedMTTR": "string"}],
  "monitoringAlerts": [{"alert": "string", "metric": "string", "threshold": "string", "status": "triggered|resolved"}],
  "regressionRisks": ["risk1", "risk2"],
  "preventionRecommendations": ["rec1", "rec2", "rec3"]
}`;

  const messages = [
    { role: "system", content: systemPrompt },
    { role: "user", content: `Analyze and correlate these log events:\n\n${logs}` },
  ];

  const apiKey = process.env.OPENAI_API_KEY;
  const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: "deepseek-chat", messages, temperature: 0.2 }),
  });

  if (!response.ok) return Response.json({ error: await response.text() }, { status: response.status });
  const data = await response.json();
  const content = data.choices?.[0]?.message?.content ?? "";
  try {
    return Response.json(JSON.parse(content));
  } catch {
    return Response.json({ raw: content });
  }
}
