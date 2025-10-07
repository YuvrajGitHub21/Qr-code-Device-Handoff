import { Outlet, Link } from "react-router-dom";

export default function App() {
  return (
    <div style={{ maxWidth: 800, margin: "24px auto", padding: 16, fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>QR Device Handoff</h2>
        <nav style={{ marginLeft: "auto", display: "flex", gap: 12 }}>
          <Link to="/form">Form</Link>
          <Link to="/handoff">Handoff</Link>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
