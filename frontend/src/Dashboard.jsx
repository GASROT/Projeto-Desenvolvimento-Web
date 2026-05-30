import { useEffect, useState } from "react";

const cardStyle = {
  background: "rgba(20,30,46,0.96)",
  borderRadius: 24,
  padding: "1.8rem 1.4rem",
  boxShadow: "0 12px 28px 0 rgba(0,0,0,0.13)",
  color: "#fff",
  width: "90%",
  maxWidth: 1000,
};

const typeLabels = {
  meeting_room: "Sala reunião",
  hot_desk: "Hot desk",
  dedicated_desk: "Mesa dedicada",
  private_office: "Escritório privado",
};

const bookingsDemo = [
  {
    resourceId: { name: "Sala Reunião" },
    startTime: "2024-06-01T15:00",
    endTime: "2024-06-01T16:00",
    status: "ok",
  },
  {
    resourceId: { name: "Hot Desk" },
    startTime: "2024-06-02T09:00",
    endTime: "2024-06-02T18:00",
    status: "ok",
  },
];

function formatRange(start, end) {
  const opts = { dateStyle: "short", timeStyle: "medium" };
  return `${new Date(start).toLocaleString("pt-BR", opts)} até ${new Date(end).toLocaleString("pt-BR", opts)}`;
}

export default function Dashboard({ user }) {
  const [resources, setResources] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [historic, setHistoric] = useState([
    {
      resourceId: { name: "Hot Desk" },
      startTime: "2024-05-02T13:00",
      endTime: "2024-05-02T17:00",
      status: "realizado",
      id: 100,
    },
    {
      resourceId: { name: "Sala Beta" },
      startTime: "2024-04-07T10:00",
      endTime: "2024-04-07T12:00",
      status: "cancelado",
      id: 101,
    },
  ]);

  function removerHistorico(id) {
    setHistoric((current) => current.filter((h) => h.id !== id));
  }

  useEffect(() => {
    const token = localStorage.getItem("token");
    setLoading(true);

    const resourcesReq = fetch("http://localhost:5000/api/resources").then((r) => r.json());
    const bookingsReq = token
      ? fetch("http://localhost:5000/api/bookings", {
          headers: { Authorization: `Bearer ${token}` },
        }).then((r) => r.json())
      : Promise.resolve({ data: [] });

    Promise.all([resourcesReq, bookingsReq])
      .then(([resData, bookData]) => {
        setResources(resData.data || []);
        setBookings(bookData.data || []);
        setError("");
      })
      .catch(() => setError("Erro ao carregar dados!"))
      .finally(() => setLoading(false));
  }, []);

  const listaBookings = bookings.length ? bookings : bookingsDemo;

  const pageWrap = {
    minHeight: "100vh",
    background: "#09090b",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    paddingTop: 50,
    paddingBottom: 40,
    gap: 32,
  };

  if (loading) {
    return (
      <div style={pageWrap}>
        <p style={{ color: "#fff", fontSize: 18 }}>Carregando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={pageWrap}>
        <p style={{ color: "#f87171", fontSize: 18, fontWeight: 600 }}>{error}</p>
      </div>
    );
  }

  return (
    <div style={pageWrap}>
      <h1 style={{ color: "#fff", fontSize: 36, marginBottom: 0, fontWeight: 700, textAlign: "center" }}>
        Bem-vindo ao Dashboard, {user?.name || "Usuário"}!
      </h1>

      <section style={cardStyle}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 0, marginBottom: 20 }}>
          Seus Bookings
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
          }}
        >
          {listaBookings.map((b, idx) => (
            <div
              key={b.id || b._id || idx}
              style={{
                background: "rgba(9,9,11,0.5)",
                borderRadius: 18,
                padding: "1.2rem 1rem",
                border: "1px solid rgba(139,233,253,0.15)",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 8, textAlign: "center" }}>
                {b.resourceId?.name || b.resource?.name || "Recurso"}
              </div>
              <div style={{ color: "#8be9fd", fontSize: 14, marginBottom: 8, textAlign: "center" }}>
                {formatRange(b.startTime, b.endTime)}
              </div>
              <div style={{ color: "#94a3b8", fontSize: 13, fontStyle: "italic", textAlign: "center" }}>
                Status: {b.status}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={cardStyle}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 0, marginBottom: 16 }}>
          Histórico de Uso
        </h2>
        {historic.length === 0 ? (
          <p style={{ color: "#94a3b8", margin: 0 }}>Histórico vazio.</p>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {historic.map((h) => (
              <li
                key={h.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "12px 14px",
                  borderRadius: 14,
                  background: "rgba(9,9,11,0.5)",
                  border: "1px solid rgba(139,233,253,0.12)",
                }}
              >
                <span style={{ flex: 1, fontSize: 15 }}>
                  {h.resourceId?.name} — {new Date(h.startTime).toLocaleDateString("pt-BR")}{" "}
                  <span style={{ color: h.status === "realizado" ? "#4ade80" : "#f87171" }}>
                    ({h.status})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => removerHistorico(h.id)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 14,
                    border: "1px solid rgba(248,113,113,0.5)",
                    background: "rgba(127,29,29,0.35)",
                    color: "#fca5a5",
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  Excluir
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section style={{ ...cardStyle, marginBottom: 0 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 0, marginBottom: 20 }}>
          Recursos disponíveis
        </h2>
        {resources.length === 0 ? (
          <p style={{ color: "#94a3b8", margin: 0 }}>Nenhum recurso encontrado.</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {resources.map((r) => (
              <div
                key={r.id || r._id}
                style={{
                  background: "rgba(9,9,11,0.5)",
                  borderRadius: 18,
                  padding: "1.2rem 1rem",
                  border: "1px solid rgba(139,233,253,0.15)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <span
                  style={{
                    color: "#8be9fd",
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    marginBottom: 6,
                    alignSelf: "flex-start",
                  }}
                >
                  {typeLabels[r.type] || r.type?.replace(/_/g, " ")}
                </span>
                <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 6 }}>{r.name}</div>
                {r.locationLabel && (
                  <div style={{ color: "#94a3b8", fontSize: 14, marginBottom: 6 }}>{r.locationLabel}</div>
                )}
                {r.description && (
                  <div style={{ color: "#fff", opacity: 0.9, fontSize: 15, fontStyle: "italic", marginBottom: 8 }}>
                    {r.description}
                  </div>
                )}
                <div style={{ color: "#64748b", fontSize: 12 }}>Status: {r.status || "—"}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
