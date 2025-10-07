import { API_BASE } from "./config";

export type SessionId = string;
export type DeviceId = string;

export async function createSession(): Promise<{ sessionId: SessionId }> {
  const r = await fetch(`${API_BASE}/api/Session`, { method: "POST" });
  if (!r.ok) throw new Error("Failed to create session");
  return r.json();
}

export async function getSessionData(id: SessionId) {
  const r = await fetch(`${API_BASE}/api/Session/${id}`);
  if (!r.ok) throw new Error("Failed to load session");
  return r.json();
}

export async function createHandoffToken(sessionId: SessionId): Promise<{ token: string }> {
  const r = await fetch(`${API_BASE}/api/Handoff`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
  if (!r.ok) throw new Error("Failed to create handoff token");
  return r.json();
}

export async function resolveHandoffToken(token: string): Promise<{
  sessionId: SessionId;
  deviceId: DeviceId;
  formData: Record<string, string | null>;
}> {
  const r = await fetch(`${API_BASE}/api/Handoff/resolve?t=${encodeURIComponent(token)}`, {
    method: "POST",
  });
  if (!r.ok) throw new Error("Invalid or expired token");
  return r.json();
}
