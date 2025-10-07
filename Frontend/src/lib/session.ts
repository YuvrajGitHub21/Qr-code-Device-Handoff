const K = {
  sessionId: "qdh.sessionId",
  deviceId: "qdh.deviceId",
};

export function getSessionId(): string | null { return localStorage.getItem(K.sessionId); }
export function setSessionId(v: string) { localStorage.setItem(K.sessionId, v); }

export function getDeviceId(): string | null {
  let v = localStorage.getItem(K.deviceId);
  if (!v) {
    v = crypto.randomUUID().replace(/-/g, "");
    localStorage.setItem(K.deviceId, v);
  }
  return v;
}
export function setDeviceId(v: string) { localStorage.setItem(K.deviceId, v); }
