import "server-only";

export type OpsAlertSeverity = "warning" | "error";

export type OpsAlertPayload = {
  code: string;
  message: string;
  severity?: OpsAlertSeverity;
  context?: Record<string, unknown>;
};

/**
 * Structured ops alert. Always logs; optionally POSTs to OPS_ALERT_WEBHOOK_URL
 * (Slack/Discord-compatible JSON) when configured.
 */
export async function emitOpsAlert(payload: OpsAlertPayload): Promise<void> {
  const severity = payload.severity ?? "error";
  const line = {
    level: "ops_alert",
    severity,
    code: payload.code,
    message: payload.message,
    context: payload.context ?? {},
    at: new Date().toISOString(),
  };

  if (severity === "error") {
    console.error("[ops-alert]", JSON.stringify(line));
  } else {
    console.warn("[ops-alert]", JSON.stringify(line));
  }

  const webhook = process.env.OPS_ALERT_WEBHOOK_URL?.trim();
  if (!webhook) return;

  try {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `[Starcrypt][${severity}] ${payload.code}: ${payload.message}`,
        ...line,
      }),
    });
  } catch (error) {
    console.error("[ops-alert] webhook_failed", error);
  }
}
