import { useEffect, useState } from "react";

const cardStyle = {
  background: "rgba(20,30,46,0.96)",
  borderRadius: 24,
  padding: "1.8rem 1.4rem",
  boxShadow: "0 12px 28px 0 rgba(0,0,0,0.13)",
  color: "#fff",
  width: "90%",
  maxWidth: 520,
};

const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: 12,
  border: "1px solid rgba(139,233,253,0.25)",
  background: "rgba(9,9,11,0.6)",
  color: "#fff",
  fontSize: 16,
  boxSizing: "border-box",
};

function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export default function Profile({ user, onUserUpdate }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "" });

  useEffect(() => {
    fetch("http://localhost:5000/api/auth/me", { headers: authHeaders() })
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) {
          setProfile(d.data);
          setForm({ name: d.data.name || "", phone: d.data.phone || "" });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("http://localhost:5000/api/auth/me", {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify({ name: form.name, phone: form.phone || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.message || "Erro ao salvar.");
        return;
      }
      setProfile(data.data);
      if (onUserUpdate && data.data) {
        onUserUpdate({
          ...user,
          name: data.data.name,
          email: data.data.email,
          role: data.data.role,
        });
      }
    } catch {
      alert("Não foi possível salvar.");
    } finally {
      setSaving(false);
    }
  };

  const email = profile?.email || user?.email || "—";
  const role = profile?.role || user?.role || "member";
  const membership = profile?.membership;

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
        gap: 24,
        margin: "-40px -16px",
        width: "calc(100% + 32px)",
      }}
    >
      <h1 style={{ color: "#fff", fontSize: 36, margin: 0, fontWeight: 700 }}>Perfil</h1>
      <p style={{ color: "#94a3b8", margin: 0, fontSize: 16 }}>
        Suas informações e assinatura
      </p>

      {loading ? (
        <p style={{ color: "#fff" }}>Carregando...</p>
      ) : (
        <>
          <section style={cardStyle}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginTop: 0, marginBottom: 20 }}>
              Dados pessoais
            </h2>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 14, color: "#94a3b8" }}>Nome</span>
                <input
                  style={inputStyle}
                  value={form.name}
                  required
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 14, color: "#94a3b8" }}>E-mail</span>
                <input style={{ ...inputStyle, opacity: 0.7 }} value={email} disabled />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ fontSize: 14, color: "#94a3b8" }}>Telefone</span>
                <input
                  style={inputStyle}
                  value={form.phone}
                  placeholder="Opcional"
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <button
                type="submit"
                disabled={saving}
                style={{
                  marginTop: 8,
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
                {saving ? "Salvando..." : "Salvar alterações"}
              </button>
            </form>
          </section>

          <section style={cardStyle}>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginTop: 0, marginBottom: 16 }}>
              Conta
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 16 }}>
              <div>
                <span style={{ color: "#94a3b8" }}>Tipo: </span>
                <span style={{ color: "#8be9fd", textTransform: "capitalize" }}>{role}</span>
              </div>
              <div>
                <span style={{ color: "#94a3b8" }}>Assinatura: </span>
                {membership ? (
                  <span>
                    {membership.name} — R$ {membership.price} / {membership.billingCycle}
                  </span>
                ) : (
                  <span style={{ color: "#64748b" }}>Nenhuma</span>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
