import { useState } from "react";

const MOCK_RESOURCES = [
  {
    name: "Sala Reunião 1",
    location: "2º andar",
    description: "Sala para até 10 pessoas com TV"
  },
  {
    name: "Cowork Aberto",
    location: "Térreo",
    description: "Espaço amplo e colaborativo"
  },
  {
    name: "Auditório",
    location: "1º andar",
    description: "Auditório equipado para eventos"
  }
];

export default function Admin() {
  const [msg, setMsg] = useState("");

  async function popularRecursos() {
    setMsg("");
    const token = localStorage.getItem("token");
    if (!token) {
      setMsg("Usuário não autenticado como admin!");
      return;
    }
    let success = 0;
    for (const recurso of MOCK_RESOURCES) {
      const resp = await fetch("http://localhost:5000/api/resources", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(recurso)
      });
      if (resp.ok) success++;
    }
    setMsg(success ? `${success} recursos criados com sucesso!` : "Falha ao criar recursos (verifique permissões ou conexão).");
  }

  return (
    <div className="glass-panel max-w-2xl mx-auto mt-16">
      <h1 className="text-3xl font-bold mb-8 text-[hsl(var(--primary))]">Painel Admin</h1>
      <p className="mb-4">Ferramentas administrativas para usuários, bookings, faturas e permissões.</p>
      <ul className="text-lg list-disc ml-8 mb-6">
        <li>Gerenciamento de usuários (coming soon)</li>
        <li>Gestão de bookings (coming soon)</li>
        <li>Permissões e configurações (coming soon)</li>
      </ul>
      <button onClick={popularRecursos} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold shadow">
        Popular recursos de exemplo
      </button>
      {msg && (<div className="mt-4 font-bold text-green-700">{msg}</div>)}
    </div>
  );
}

