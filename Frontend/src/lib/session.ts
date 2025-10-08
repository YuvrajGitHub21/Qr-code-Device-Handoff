const K = {
  sessionId: "qdh.sessionId",
  deviceId: "qdh.deviceId",
};

export function getSessionId(): string | null { return localStorage.getItem(K.sessionId); }
export function setSessionId(v: string) { localStorage.setItem(K.sessionId, v); }

export function getDeviceId(): string | null {
  let v = localStorage.getItem(K.deviceId);
  if (!v) {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      v = crypto.randomUUID().replace(/-/g, "");
    } else if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      // Fallback UUID v4 generator
      v = 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'.replace(/[x]/g, function() {
        return (crypto.getRandomValues(new Uint8Array(1))[0] % 16).toString(16);
      });
    } else {
      // Last resort: Math.random (not cryptographically secure)
      v = 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'.replace(/[x]/g, function() {
        return Math.floor(Math.random() * 16).toString(16);
      });
    }
    localStorage.setItem(K.deviceId, v);
  }
  return v;
}
export function setDeviceId(v: string) { localStorage.setItem(K.deviceId, v); }
