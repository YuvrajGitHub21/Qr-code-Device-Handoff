import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { resolveHandoffToken } from "../lib/api";
import { setSessionId, setDeviceId } from "../lib/session";
import { createFormHub } from "../lib/hub";

export default function HandoffPage() {
  const [params] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get("t");
    if (!token) { setError("Missing token"); return; }

    (async () => {
      try {
        const res = await resolveHandoffToken(token);
        setSessionId(res.sessionId);
        setDeviceId(res.deviceId);

        // Connect and announce move so previous device shows the banner
        const hub = createFormHub();
        await hub.start();
        await hub.invoke("JoinSession", res.sessionId, res.deviceId);
        await hub.invoke("AnnounceMove", res.sessionId, res.deviceId);
        await hub.stop();

        navigate("/form", { replace: true });
      } catch (e: any) {
        setError(e.message ?? "Resolve failed");
      }
    })();
  }, [params, navigate]);

  return (
    <div>
      <h3>Completing handoff…</h3>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {!error && <p>Please wait…</p>}
      <p style={{ marginTop: 12, opacity: 0.7 }}>If this page doesn’t redirect, the QR may be expired. Ask the other device to generate a new one.</p>
    </div>
  );
}
