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

const inputStyle = {
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid rgba(139,233,253,0.25)",
  background: "rgba(9,9,11,0.6)",
  color: "#fff",
  fontSize: 16,
  flex: "1 1 160px",
  minWidth: 140,
};

const gradientBtn = {
  padding: "12px 22px",
  borderRadius: 18,
  border: "none",
  background: "linear-gradient(90deg, #2563eb 60%, #089981 100%)",
  color: "#fff",
  fontWeight: 700,
  fontSize: 16,
  cursor: "pointer",
};

const typeLabels = {
  meeting_room: "Sala reunião",
  hot_desk: "Hot desk",
  dedicated_desk: "Mesa dedicada",
  private_office: "Escritório privado",
};

function authHeaders() {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    type: "",
    description: "",
    location: "",
  });

  const fetchResources = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/resources");
      const data = await res.json();
      setResources(data.data || []);
    } catch {
      setResources([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleSeed = async () => {
    const seeds = [
      {
        name: "Sala Reunião Beta",
        type: "meeting_room",
        description: "Sala p/ reuniões rápidas",
        locationLabel: "Andar 2",
      },
      {
        name: "Hot Desk XPTO",
        type: "hot_desk",
        description: "Mesa compartilhada",
        locationLabel: "Espaço Livre",
      },
    ];
    for (const s of seeds) {
      await fetch("http://localhost:5000/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      });
    }
    fetchResources();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("http://localhost:5000/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          type: form.type,
          description: form.description || undefined,
          locationLabel: form.location || undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.message || "Erro ao criar recurso.");
        return;
      }
      setForm({ name: "", type: "", description: "", location: "" });
      fetchResources();
    } catch {
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Excluir o recurso "${name}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`http://localhost:5000/api/resources/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(
          err.message ||
            "Não foi possível excluir. Faça login como administrador e tente de novo."
        );
        return;
      }
      fetchResources();
    } catch {
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#09090b",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 50,
        paddingBottom: 40,
        gap: 32,
      }}
    >
      <h1 style={{ color: "#fff", fontSize: 36, marginBottom: 0, fontWeight: 700 }}>
        Recursos
      </h1>

      <section style={cardStyle}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, marginTop: 0 }}>
          Criar novo recurso
        </h2>
        <button
          type="button"
          onClick={handleSeed}
          style={{
            marginBottom: 16,
            padding: "8px 14px",
            borderRadius: 12,
            border: "1px solid rgba(139,233,253,0.3)",
            background: "transparent",
            color: "#8be9fd",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          Popular recursos de exemplo
        </button>
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}
        >
          <input
            style={inputStyle}
            value={form.name}
            required
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nome"
          />
          <select
            style={inputStyle}
            value={form.type}
            required
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            <option value="">Tipo</option>
            <option value="meeting_room">Sala reunião</option>
            <option value="hot_desk">Hot desk</option>
            <option value="dedicated_desk">Mesa dedicada</option>
            <option value="private_office">Escritório privado</option>
          </select>
          <input
            style={inputStyle}
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="Localização"
          />
          <input
            style={inputStyle}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Descrição"
          />
          <button
            type="submit"
            disabled={saving}
            style={{
              ...gradientBtn,
              cursor: saving ? "wait" : "pointer",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? "Salvando..." : "Criar recurso"}
          </button>
        </form>
      </section>

      {loading && <div style={{ color: "#fff" }}>Carregando...</div>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: 24,
          width: "90%",
          maxWidth: 1000,
        }}
      >
        {!loading &&
          resources.map((r) => (
            <div
              key={r.id}
              style={{
                ...cardStyle,
                width: "auto",
                padding: "2rem 1.2rem 1.4rem",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 24, marginBottom: 6 }}>{r.name}</div>
              <div style={{ color: "#8be9fd", fontWeight: 600, marginBottom: 10, fontSize: 15 }}>
                {typeLabels[r.type] || r.type?.replace(/_/g, " ")}
              </div>
              {r.locationLabel && (
                <div style={{ color: "#94a3b8", fontSize: 15, marginBottom: 8 }}>
                  {r.locationLabel}
                </div>
              )}
              {r.description && (
                <div
                  style={{
                    color: "#fff",
                    opacity: 0.9,
                    fontSize: 16,
                    fontStyle: "italic",
                    marginBottom: 12,
                  }}
                >
                  {r.description}
                </div>
              )}
              <div style={{ color: "#64748b", fontSize: 13, marginBottom: 14 }}>
                Status: {r.status || "—"}
              </div>
              <button
                type="button"
                disabled={deletingId === r.id}
                onClick={() => handleDelete(r.id, r.name)}
                style={{
                  marginTop: "auto",
                  padding: "10px 18px",
                  borderRadius: 18,
                  border: "1px solid rgba(248,113,113,0.5)",
                  background: "rgba(127,29,29,0.35)",
                  color: "#fca5a5",
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: deletingId === r.id ? "wait" : "pointer",
                  opacity: deletingId === r.id ? 0.6 : 1,
                }}
              >
                {deletingId === r.id ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          ))}
      </div>

      {!loading && resources.length === 0 && (
        <p style={{ color: "#94a3b8", fontSize: 16 }}>Nenhum recurso cadastrado ainda.</p>
      )}
    </div>
  );
}
