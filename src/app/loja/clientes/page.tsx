"use client";

import { useEffect, useState, useCallback } from "react";

interface Cliente {
  id: number;
  nome: string;
  email: string | null;
  telefone: string | null;
  endereco: string | null;
  total_compras: number;
  created_at: string;
}

interface ClienteDetalhe extends Cliente {
  compras: {
    venda_id: number;
    data_venda: string;
    produto: string;
    time: string;
    tamanho: string;
    quantidade: number;
    preco_unitario: number;
    subtotal: number;
  }[];
}

interface FormData {
  nome: string;
  email: string;
  telefone: string;
  endereco: string;
}

const emptyForm: FormData = { nome: "", email: "", telefone: "", endereco: "" };

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [selectedCliente, setSelectedCliente] =
    useState<ClienteDetalhe | null>(null);
  const [error, setError] = useState("");

  const fetchClientes = useCallback(() => {
    fetch("/api/clientes")
      .then((res) => res.json())
      .then(setClientes)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchClientes();
  }, [fetchClientes]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const url = editingId ? `/api/clientes/${editingId}` : "/api/clientes";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erro ao salvar cliente");
      return;
    }

    setForm(emptyForm);
    setShowForm(false);
    setEditingId(null);
    fetchClientes();
  }

  async function handleDelete(id: number) {
    if (!confirm("Tem certeza que deseja excluir este cliente?")) return;

    const res = await fetch(`/api/clientes/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Erro ao excluir");
      return;
    }
    fetchClientes();
  }

  function handleEdit(c: Cliente) {
    setForm({
      nome: c.nome,
      email: c.email || "",
      telefone: c.telefone || "",
      endereco: c.endereco || "",
    });
    setEditingId(c.id);
    setShowForm(true);
  }

  async function handleViewDetails(id: number) {
    const res = await fetch(`/api/clientes/${id}`);
    if (res.ok) {
      const data = await res.json();
      setSelectedCliente(data);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted mt-1">
            {clientes.length} cliente{clientes.length !== 1 ? "s" : ""}{" "}
            cadastrado{clientes.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-gradient-start to-gradient-end text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          {showForm ? "Cancelar" : "Novo Cliente"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-border bg-card p-6 mb-6"
        >
          <h2 className="text-lg font-semibold mb-4">
            {editingId ? "Editar Cliente" : "Novo Cliente"}
          </h2>
          {error && (
            <p className="text-red-500 text-sm mb-4 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nome *</label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Telefone
              </label>
              <input
                type="text"
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Endereço
              </label>
              <input
                type="text"
                value={form.endereco}
                onChange={(e) => setForm({ ...form, endereco: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 px-6 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {editingId ? "Salvar" : "Cadastrar"}
          </button>
        </form>
      )}

      {selectedCliente && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border border-border rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{selectedCliente.nome}</h2>
              <button
                onClick={() => setSelectedCliente(null)}
                className="p-1 hover:bg-card-hover rounded-lg transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
              <div>
                <span className="text-muted">Email:</span>{" "}
                {selectedCliente.email || "-"}
              </div>
              <div>
                <span className="text-muted">Telefone:</span>{" "}
                {selectedCliente.telefone || "-"}
              </div>
              <div className="col-span-2">
                <span className="text-muted">Endereço:</span>{" "}
                {selectedCliente.endereco || "-"}
              </div>
            </div>
            <h3 className="text-lg font-semibold mb-3">
              Histórico de Compras
            </h3>
            {selectedCliente.compras.length === 0 ? (
              <p className="text-muted text-sm">Nenhuma compra registrada</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 font-medium">Data</th>
                    <th className="text-left py-2 font-medium">Produto</th>
                    <th className="text-left py-2 font-medium">Tam.</th>
                    <th className="text-right py-2 font-medium">Qtd.</th>
                    <th className="text-right py-2 font-medium">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedCliente.compras.map((compra, i) => (
                    <tr key={i} className="border-b border-border last:border-0">
                      <td className="py-2">
                        {new Date(compra.data_venda).toLocaleDateString(
                          "pt-BR"
                        )}
                      </td>
                      <td className="py-2">
                        {compra.produto} ({compra.time})
                      </td>
                      <td className="py-2">{compra.tamanho}</td>
                      <td className="py-2 text-right">{compra.quantidade}</td>
                      <td className="py-2 text-right">
                        {formatCurrency(compra.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-card-hover">
              <th className="text-left px-4 py-3 font-medium">Nome</th>
              <th className="text-left px-4 py-3 font-medium hidden sm:table-cell">
                Email
              </th>
              <th className="text-left px-4 py-3 font-medium hidden md:table-cell">
                Telefone
              </th>
              <th className="text-right px-4 py-3 font-medium">Compras</th>
              <th className="text-right px-4 py-3 font-medium">Ações</th>
            </tr>
          </thead>
          <tbody>
            {clientes.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted">
                  Nenhum cliente cadastrado
                </td>
              </tr>
            ) : (
              clientes.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-border last:border-0 hover:bg-card-hover transition-colors"
                >
                  <td className="px-4 py-3 font-medium">{c.nome}</td>
                  <td className="px-4 py-3 text-muted hidden sm:table-cell">
                    {c.email || "-"}
                  </td>
                  <td className="px-4 py-3 text-muted hidden md:table-cell">
                    {c.telefone || "-"}
                  </td>
                  <td className="px-4 py-3 text-right">{c.total_compras}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleViewDetails(c.id)}
                        className="p-1.5 rounded-lg hover:bg-accent-bg text-muted hover:text-accent transition-colors"
                        title="Ver detalhes"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleEdit(c)}
                        className="p-1.5 rounded-lg hover:bg-accent-bg text-muted hover:text-accent transition-colors"
                        title="Editar"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(c.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-muted hover:text-red-500 transition-colors"
                        title="Excluir"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
