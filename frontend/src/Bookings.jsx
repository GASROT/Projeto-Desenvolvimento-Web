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
  flex: "1 1 180px",
  minWidth: 160,
};

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export default function Bookings({ user }) {
  const [bookings, setBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    memberId: "",
    resourceId: "",
    startTime: "",
    endTime: "",
  });

  const isAdmin = user?.role === "admin";

  const fetchBookings = async () => {
    const res = await fetch("http://localhost:5000/api/bookings", {
      headers: authHeaders(),
    });
    const data = await res.json();
    if (res.ok) setBookings(data.data || []);
    else setBookings([]);
  };

  const loadOptions = async () => {
    setLoading(true);
    try {
      const resRes = await fetch("http://localhost:5000/api/resources");
      const resData = await resRes.json();
      const listaRecursos = resData.data || [];
      setResources(listaRecursos);

      let listaMembros = [];
      if (isAdmin) {
        const memRes = await fetch("http://localhost:5000/api/members", {
          headers: authHeaders(),
        });
        const memData = await memRes.json();
        if (memRes.ok) listaMembros = memData.data || [];
      }
      if (user?.id) {
        const jaInclui = listaMembros.some((m) => m.id === user.id);
        if (!jaInclui) {
          listaMembros = [
            { id: user.id, name: user.name, email: user.email, role: user.role },
            ...listaMembros,
          ];
        }
      }
      setMembers(listaMembros);

      setForm((f) => ({
        ...f,
        memberId: f.memberId || user?.id || listaMembros[0]?.id || "",
        resourceId: f.resourceId || listaRecursos[0]?.id || "",
      }));

      await fetchBookings();
    } catch {
      setResources([]);
      setMembers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadOptions();
  }, [user?.id, user?.role]);

  const handleSeed = async () => {
    if (!resources.length) {
      alert("Cadastre pelo menos um recurso em Recursos antes.");
      return;
    }
    const memberId = form.memberId || user?.id;
    if (!memberId) {
      alert("Nenhum usuário disponível para o exemplo.");
      return;
    }
    const start = new Date();
    const end = new Date(Date.now() + 3600 * 1000);
    const res = await fetch("http://localhost:5000/api/bookings", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        memberId,
        resourceId: resources[0].id,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.message || "Erro ao criar exemplo.");
      return;
    }
    fetchBookings();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.resourceId || !form.memberId) {
      alert("Selecione o cliente e o recurso.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("http://localhost:5000/api/bookings", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          memberId: form.memberId,
          resourceId: form.resourceId,
          startTime: new Date(form.startTime).toISOString(),
          endTime: new Date(form.endTime).toISOString(),
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.message || "Erro ao criar booking.");
        return;
      }
      setForm((f) => ({ ...f, startTime: "", endTime: "" }));
      fetchBookings();
    } catch {
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancelar este booking?")) return;
    const res = await fetch(`http://localhost:5000/api/bookings/${id}/cancel`, {
      method: "PATCH",
      headers: authHeaders(),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      alert(err.message || "Erro ao cancelar.");
      return;
    }
    fetchBookings();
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
        margin: "-40px -16px",
        width: "calc(100% + 32px)",
      }}
    >
      <h1 style={{ color: "#fff", fontSize: 36, marginBottom: 0, fontWeight: 700 }}>Bookings</h1>

      <section style={cardStyle}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginTop: 0, marginBottom: 8 }}>
          Novo booking
        </h2>
        <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 0, marginBottom: 16 }}>
          Escolha o cliente e o recurso na lista — não precisa digitar IDs.
        </p>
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
          Popular booking de exemplo
        </button>

        {resources.length === 0 && !loading && (
          <p style={{ color: "#fbbf24", marginBottom: 12 }}>
            Nenhum recurso cadastrado. Crie em{" "}
            <a href="/resources" style={{ color: "#8be9fd" }}>
              Recursos
            </a>{" "}
            primeiro.
          </p>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}
        >
          <select
            style={inputStyle}
            value={form.memberId}
            required
            disabled={!isAdmin && members.length <= 1}
            onChange={(e) => setForm({ ...form, memberId: e.target.value })}
          >
            <option value="">Cliente / usuário</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.email})
              </option>
            ))}
          </select>
          <select
            style={inputStyle}
            value={form.resourceId}
            required
            onChange={(e) => setForm({ ...form, resourceId: e.target.value })}
          >
            <option value="">Recurso</option>
            {resources.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
          <input
            style={inputStyle}
            value={form.startTime}
            required
            type="datetime-local"
            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
          />
          <input
            style={inputStyle}
            value={form.endTime}
            required
            type="datetime-local"
            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
          />
          <button
            type="submit"
            disabled={saving || !resources.length}
            style={{
              padding: "12px 22px",
              borderRadius: 18,
              border: "none",
              background: "linear-gradient(90deg, #2563eb 60%, #089981 100%)",
              color: "#fff",
              fontWeight: 700,
              fontSize: 16,
              cursor: saving ? "wait" : "pointer",
              opacity: saving || !resources.length ? 0.7 : 1,
            }}
          >
            {saving ? "Salvando..." : "Criar booking"}
          </button>
        </form>
      </section>

      {loading && <p style={{ color: "#fff" }}>Carregando...</p>}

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
          bookings.map((b) => (
            <div
              key={b.id}
              style={{
                ...cardStyle,
                width: "auto",
                padding: "1.6rem 1.2rem",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 6 }}>
                {b.member?.name || "Cliente"} → {b.resource?.name || "Recurso"}
              </div>
              <div style={{ color: "#8be9fd", fontSize: 14, marginBottom: 8 }}>
                {new Date(b.startTime).toLocaleString("pt-BR")} —{" "}
                {new Date(b.endTime).toLocaleString("pt-BR")}
              </div>
              <div style={{ color: "#94a3b8", fontSize: 13, marginBottom: 12 }}>
                Status: {b.status}
              </div>
              {b.status !== "cancelled" && b.status !== "completed" && (
                <button
                  type="button"
                  onClick={() => handleCancel(b.id)}
                  style={{
                    marginTop: "auto",
                    padding: "10px 18px",
                    borderRadius: 18,
                    border: "1px solid rgba(248,113,113,0.5)",
                    background: "rgba(127,29,29,0.35)",
                    color: "#fca5a5",
                    fontWeight: 600,
                    fontSize: 15,
                    cursor: "pointer",
                    alignSelf: "flex-start",
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          ))}
      </div>

      {!loading && bookings.length === 0 && (
        <p style={{ color: "#94a3b8" }}>Nenhum booking ainda. Crie um acima.</p>
      )}
    </div>
  );
}
