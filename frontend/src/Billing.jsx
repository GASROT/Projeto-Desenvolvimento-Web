import React, { useEffect, useState } from 'react';

export default function Billing() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ memberId: '', type: '', subtotal: '', total: '' });

  // Buscar invoices ao carregar
  const fetchInvoices = async () => {
    setLoading(true);
    const res = await fetch('http://localhost:5000/api/billing');
    const data = await res.json();
    setInvoices(data.data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  // Seed de exemplos
  const handleSeed = async () => {
    const seeds = [
      { memberId: 'userId01', type: 'subscription', subtotal: 200, total: 220 },
      { memberId: 'userId02', type: 'booking', subtotal: 100, total: 110 },
    ];
    for (const s of seeds) {
      await fetch('http://localhost:5000/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(s)
      });
    }
    fetchInvoices();
  };

  // Criação manual via formulário
  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch('http://localhost:5000/api/billing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, subtotal: +form.subtotal, total: +form.total })
    });
    setForm({ memberId: '', type: '', subtotal: '', total: '' });
    fetchInvoices();
  };

  return (
    <div className="max-w-2xl mx-auto mt-6">
      <h2 className="text-2xl font-semibold mb-4">Cobranças (Billing)</h2>
      <button onClick={handleSeed} className="px-4 py-2 bg-blue-600 text-white rounded mb-4">Popular cobranças exemplo</button>
      <form onSubmit={handleSubmit} className="flex gap-2 mb-6 flex-wrap">
        <input value={form.memberId} required onChange={e=>setForm({...form, memberId:e.target.value})} placeholder="ID do Usuário" className="border p-2 flex-1" />
        <select value={form.type} required onChange={e=>setForm({...form, type:e.target.value})} className="border p-2">
          <option value="">Tipo</option>
          <option value="subscription">Plano</option>
          <option value="booking">Reserva</option>
          <option value="service">Serviço</option>
        </select>
        <input value={form.subtotal} required type="number" min="0" onChange={e=>setForm({...form, subtotal:e.target.value})} placeholder="Subtotal" className="border p-2 w-20" />
        <input value={form.total} required type="number" min="0" onChange={e=>setForm({...form, total:e.target.value})} placeholder="Total" className="border p-2 w-20" />
        <button className="px-4 py-2 bg-green-600 text-white rounded">Criar</button>
      </form>
      {loading ? <div>Carregando...</div> : (
        <ul className="space-y-2">
          {invoices.map((inv,i) => (
            <li key={inv.id||i} className="p-3 bg-white/40 backdrop-blur-md rounded shadow">
              <strong>{inv.type}</strong> de <span className="italic">{inv.memberId}</span> — R$ {inv.total}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

