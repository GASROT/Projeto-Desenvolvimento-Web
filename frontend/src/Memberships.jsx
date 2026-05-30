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

export default function Memberships() {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    billingCycle: "monthly",
  });

  const fetchMemberships = () => {
    setLoading(true);
    fetch("http://localhost:5000/api/memberships")
      .then((res) => res.json())
      .then((data) => setMemberships(data.data || []))
      .catch(() => setMemberships([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMemberships();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("http://localhost:5000/api/memberships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description || undefined,
          price: parseFloat(form.price),
          billingCycle: form.billingCycle,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.message || "Erro ao criar plano.");
        return;
      }
      setForm({ name: "", description: "", price: "", billingCycle: "monthly" });
      fetchMemberships();
    } catch {
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Excluir o plano "${name}"?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`http://localhost:5000/api/memberships/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.message || "Erro ao excluir plano.");
        return;
      }
      fetchMemberships();
    } catch {
      alert("Não foi possível conectar ao servidor.");
    } finally {
      setDeletingId(null);
    }
  };

  const demo = [
    { name: "Mensal", description: "Acesso hot desk, internet", billingCycle: "mensal", price: 200 },
    { name: "VIP Anual", description: "Acesso ilimitado", billingCycle: "anual", price: 2000 },
  ];
  const lista = memberships.length ? memberships : demo;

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
        Planos de Membership
      </h1>

      <section style={cardStyle}>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 16, marginTop: 0 }}>
          Criar novo plano
        </h2>
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "flex-end" }}
        >
          <input
            style={inputStyle}
            value={form.name}
            required
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nome do plano"
          />
          <input
            style={inputStyle}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Descrição"
          />
          <input
            style={{ ...inputStyle, flex: "0 1 120px", minWidth: 100 }}
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            required
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="Preço (R$)"
          />
          <select
            style={inputStyle}
            value={form.billingCycle}
            onChange={(e) => setForm({ ...form, billingCycle: e.target.value })}
          >
            <option value="monthly">Mensal</option>
            <option value="yearly">Anual</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "12px 22px",
              borderRadius: 18,
              border: "none",
              background: "linear-gradient(90deg, #2563eb 60%, #089981 100%)",
              color: "#fff",
              fontWeight: 700,
              fontSize: 16,
              cursor: saving ? "wait" : "pointer",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? "Salvando..." : "Criar plano"}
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
        {lista.map((m, i) => (
          <div
            key={m.id || i}
            style={{
              ...cardStyle,
              width: "auto",
              padding: "2.2rem 1.1rem 1.6rem 1.1rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 27, marginBottom: 8 }}>{m.name}</div>
            <div style={{ color: "#8be9fd", fontWeight: 600, marginBottom: 12 }}>
              R$ {m.price} / {m.billingCycle}
            </div>
            <div style={{ color: "#fff", opacity: 0.95, fontSize: 17, marginBottom: 15 }}>
              {m.description}
            </div>
            <button
              type="button"
              style={{
                marginTop: 4,
                padding: "12px 18px",
                borderRadius: 18,
                border: "none",
                background: "linear-gradient(90deg, #2563eb 60%, #089981 100%)",
                color: "#fff",
                fontWeight: 700,
                fontSize: 18,
              }}
            >
              Quero esse plano
            </button>
            {m.id && (
              <button
                type="button"
                disabled={deletingId === m.id}
                onClick={() => handleDelete(m.id, m.name)}
                style={{
                  marginTop: 12,
                  padding: "10px 18px",
                  borderRadius: 18,
                  border: "1px solid rgba(248,113,113,0.5)",
                  background: "rgba(127,29,29,0.35)",
                  color: "#fca5a5",
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: deletingId === m.id ? "wait" : "pointer",
                  opacity: deletingId === m.id ? 0.6 : 1,
                }}
              >
                {deletingId === m.id ? "Excluindo..." : "Excluir"}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
