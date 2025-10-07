import { useEffect, useMemo, useRef, useState } from "react";
import { createHandoffToken, createSession, getSessionData } from "../lib/api";
import { getDeviceId, getSessionId, setSessionId } from "../lib/session";
import { createFormHub } from "../lib/hub";
import { QRCodeSVG } from "qrcode.react";
import { CLIENT_BASE } from "../lib/config";

type Fields = {
  Name1?: string | null;
  Name2?: string | null;
  Name3?: string | null;
  Name4?: string | null;
  Name5?: string | null;
  Name6?: string | null;
  Name7?: string | null;
  Name8?: string | null;
  Name9?: string | null;
  Name10?: string | null;
};

export default function FormPage() {
  const [sessionId, setSess] = useState<string | null>(getSessionId());
  const [deviceId] = useState<string>(getDeviceId()!);
  const [fields, setFields] = useState<Fields>({});
  const [connected, setConnected] = useState(false);
  const [moveBanner, setMoveBanner] = useState(false);
  const [qrForField, setQrForField] = useState<number | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const hubRef = useRef<ReturnType<typeof createFormHub> | null>(null);

  // derived submit enabled
  const canSubmit = useMemo(() => {
    return Array.from({ length: 10 }, (_, i) => `Name${i + 1}` as keyof Fields)
      .every(k => (fields[k] ?? "").toString().trim().length > 0);
  }, [fields]);

  // boot: ensure session, connect hub, prefetch
  useEffect(() => {
    (async () => {
      let sid = sessionId;
      if (!sid) {
        const r = await createSession();
        sid = r.sessionId;
        setSessionId(sid);
        setSess(sid);
      }

      // load current data
      const data = await getSessionData(sid!);
      setFields({
        Name1: data.name1, Name2: data.name2, Name3: data.name3, Name4: data.name4, Name5: data.name5,
        Name6: data.name6, Name7: data.name7, Name8: data.name8, Name9: data.name9, Name10: data.name10,
      });

      // connect hub
      const hub = createFormHub();
      hubRef.current = hub;

      hub.on("FieldsUpdated", (partial: Partial<Fields>) => {
        setFields(prev => ({ ...prev, ...partial }));
      });

      hub.on("HandoffCompleted", (activeDeviceId: string) => {
        if (activeDeviceId !== deviceId) {
          // someone else became active; show banner here
          setMoveBanner(true);
        }
      });

      hub.on("Submitted", () => {
        // lock UI or show toast
        alert("Submitted!");
      });

      await hub.start();
      await hub.invoke("JoinSession", sid, deviceId);
      setConnected(true);

      return () => {
        hub.stop().catch(() => {});
      };
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onChange = async (key: keyof Fields, value: string) => {
    setFields(prev => ({ ...prev, [key]: value }));
    if (connected && hubRef.current && sessionId) {
      await hubRef.current.invoke("UpdateFields", sessionId, { [key]: value });
    }
  };

  const openQrFor = async (fieldIndex: number) => {
    if (!sessionId) return;
    const { token } = await createHandoffToken(sessionId);
    const url = `${CLIENT_BASE}/handoff?t=${token}`;
    setQrForField(fieldIndex);
    setQrUrl(url);
  };

  const submit = async () => {
    if (!sessionId || !hubRef.current) return;
    await hubRef.current.invoke("Submit", sessionId);
  };

  const Input = (props: { idx: number }) => {
    const k = `Name${props.idx}` as keyof Fields;
    const showQr = props.idx === 3 || props.idx === 7;
    const isQrActive = qrForField === props.idx;
    
    return (
      <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, alignItems: "center" }}>
        <input
          type="text"
          placeholder={`Name ${props.idx}`}
          value={(fields[k] ?? "") as string}
          onChange={e => onChange(k, e.target.value)}
          style={{ 
            padding: "10px 12px", 
            border: "1px solid #ccc", 
            borderRadius: 8,
            fontSize: "14px",
            minWidth: 0,
            backgroundColor: isQrActive ? "#f0f8ff" : "white"
          }}
        />
        {showQr && (
          <button 
            onClick={() => openQrFor(props.idx)} 
            style={{ 
              padding: "8px 12px",
              backgroundColor: isQrActive ? "#007bff" : "#f8f9fa",
              color: isQrActive ? "white" : "#333",
              border: `1px solid ${isQrActive ? "#007bff" : "#ccc"}`,
              borderRadius: 6,
              cursor: "pointer",
              fontSize: "12px",
              whiteSpace: "nowrap"
            }}
          >
            {isQrActive ? "QR Active" : "Show QR"}
          </button>
        )}
      </div>
    );
  };

  return (
    <div style={{ position: "relative" }}>
      {/* Blur overlay when moveBanner is true */}
      {moveBanner && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background: "rgba(255,255,255,0.7)",
          backdropFilter: "blur(8px)",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <div style={{
            background: "#fffbcc",
            border: "1px solid #f1e38a",
            padding: 32,
            borderRadius: 16,
            boxShadow: "0 2px 24px rgba(0,0,0,0.08)",
            fontSize: 22,
            fontWeight: 600,
            textAlign: "center"
          }}>
            Move to Other Device — handoff completed; continue there.
          </div>
        </div>
      )}

      {/* Main content (blurred when moveBanner is true) */}
      <div style={{ 
        filter: moveBanner ? "blur(8px)" : undefined,
        pointerEvents: moveBanner ? "none" : undefined
      }}>
        <div style={{ 
          display: "flex", 
          gap: 24, 
          alignItems: "flex-start",
          flexDirection: window.innerWidth < 768 ? "column" : "row"
        }}>
          {/* Form Section */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "grid", gap: 12 }}>
              {Array.from({ length: 10 }, (_, i) => <Input key={i} idx={i + 1} />)}
            </div>

            <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <button disabled={!canSubmit} onClick={submit} style={{ padding: "8px 14px" }}>
                Submit
              </button>
              <span style={{ opacity: 0.7, fontSize: "13px" }}>
                {connected ? "Connected" : "Connecting…"} (session: {sessionId?.slice(0,8)}…)
              </span>
            </div>
          </div>

          {/* QR Code Section */}
          {qrForField && qrUrl && (
            <div style={{ 
              width: window.innerWidth < 768 ? "100%" : "280px", 
              maxWidth: "280px",
              padding: 16, 
              border: "1px solid #eee", 
              borderRadius: 12,
              backgroundColor: "#fafafa"
            }}>
              <h4 style={{ marginTop: 0, marginBottom: 12 }}>Scan to continue on another device</h4>
              <div style={{ textAlign: "center" }}>
                <QRCodeSVG value={qrUrl} size={180} includeMargin />
              </div>
              <div style={{ marginTop: 12, fontSize: 12, color: "#666" }}>
                <div><strong>Field:</strong> Name {qrForField}</div>
                <div style={{ marginTop: 4 }}><strong>URL:</strong> {qrUrl.replace(CLIENT_BASE, "")}</div>
              </div>
              <div style={{ marginTop: 12 }}>
                <button 
                  onClick={() => { setQrForField(null); setQrUrl(null); }}
                  style={{ 
                    width: "100%", 
                    padding: "8px 12px",
                    backgroundColor: "#f0f0f0",
                    border: "1px solid #ccc",
                    borderRadius: 6,
                    cursor: "pointer"
                  }}
                >
                  Close QR
                </button>
              </div>
              <div style={{ marginTop: 8, fontSize: 11, opacity: 0.7, textAlign: "center" }}>
                Token expires in ~10 minutes. If it fails, generate a new QR.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
