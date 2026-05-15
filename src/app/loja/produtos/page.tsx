"use client";

import { useEffect, useState, useCallback } from "react";

interface Produto {
  id: number;
  nome: string;
  time: string;
  tipo: string;
  tamanho: string;
  preco_custo: number;
  preco_venda: number;
  quantidade_estoque: number;
  created_at: string;
  updated_at: string;
}

interface FormData {
  nome: string;
  time: string;
  tipo: string;
  tamanho: string;
  preco_custo: string;
  preco_venda: string;
  quantidade_estoque: string;
}

const emptyForm: FormData = {
  nome: "",
  time: "",
  tipo: "clube",
  tamanho: "M",
  preco_custo: "",
  preco_venda: "",
  quantidade_estoque: "",
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function ProdutosPage() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [error, setError] = useState("");

  const fetchProdutos = useCallback(() => {
    fetch("/api/produtos")
      .then((res) => res.json())
      .then(setProdutos)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchProdutos();
  }, [fetchProdutos]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const payload = {
      ...form,
      preco_custo: parseFloat(form.preco_custo),
      preco_venda: parseFloat(form.preco_venda),
      quantidade_estoque: parseInt(form.quantidade_estoque) || 0,
    };

    const url = editingId ? `/api/produtos/${editingId}` : "/api/produtos";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erro ao salvar produto");
      return;
    }

    setForm(emptyForm);
    setShowForm(false);
    setEditingId(null);
    fetchProdutos();
  }

  async function handleDelete(id: number) {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return;

    const res = await fetch(`/api/produtos/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Erro ao excluir");
      return;
    }
    fetchProdutos();
  }

  function handleEdit(p: Produto) {
    setForm({
      nome: p.nome,
      time: p.time,
      tipo: p.tipo,
      tamanho: p.tamanho,
      preco_custo: p.preco_custo.toString(),
      preco_venda: p.preco_venda.toString(),
      quantidade_estoque: p.quantidade_estoque.toString(),
    });
    setEditingId(p.id);
    setShowForm(true);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    );
  }

  const totalEstoque = produtos.reduce(
    (sum, p) => sum + p.quantidade_estoque,
    0
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Produtos</h1>
          <p className="text-muted mt-1">
            {produtos.length} produto{produtos.length !== 1 ? "s" : ""} &middot;{" "}
            {totalEstoque} em estoque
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
          {showForm ? "Cancelar" : "Novo Produto"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-border bg-card p-6 mb-6"
        >
          <h2 className="text-lg font-semibold mb-4">
            {editingId ? "Editar Produto" : "Novo Produto"}
          </h2>
          {error && (
            <p className="text-red-500 text-sm mb-4 p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Nome *</label>
              <input
                type="text"
                required
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                placeholder="Ex: Camisa Flamengo 2024"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Time *</label>
              <input
                type="text"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="Ex: Flamengo"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Tipo *</label>
              <select
                value={form.tipo}
                onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="clube">Clube</option>
                <option value="selecao">Seleção</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Tamanho *
              </label>
              <select
                value={form.tamanho}
                onChange={(e) => setForm({ ...form, tamanho: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="P">P</option>
                <option value="M">M</option>
                <option value="G">G</option>
                <option value="GG">GG</option>
                <option value="XG">XG</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Preço de Custo (R$) *
              </label>
              <input
                type="number"
                required
                step="0.01"
                min="0"
                value={form.preco_custo}
                onChange={(e) =>
                  setForm({ ...form, preco_custo: e.target.value })
                }
                placeholder="0.00"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Preço de Venda (R$) *
              </label>
              <input
                type="number"
                required
                step="0.01"
                min="0"
                value={form.preco_venda}
                onChange={(e) =>
                  setForm({ ...form, preco_venda: e.target.value })
                }
                placeholder="0.00"
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Quantidade em Estoque
              </label>
              <input
                type="number"
                min="0"
                value={form.quantidade_estoque}
                onChange={(e) =>
                  setForm({ ...form, quantidade_estoque: e.target.value })
                }
                placeholder="0"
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

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-card-hover">
                <th className="text-left px-4 py-3 font-medium">Produto</th>
                <th className="text-left px-4 py-3 font-medium hidden sm:table-cell">
                  Time
                </th>
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell">
                  Tipo
                </th>
                <th className="text-center px-4 py-3 font-medium">Tam.</th>
                <th className="text-right px-4 py-3 font-medium hidden sm:table-cell">
                  Custo
                </th>
                <th className="text-right px-4 py-3 font-medium">Venda</th>
                <th className="text-right px-4 py-3 font-medium">Lucro</th>
                <th className="text-center px-4 py-3 font-medium">Estoque</th>
                <th className="text-right px-4 py-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-muted">
                    Nenhum produto cadastrado
                  </td>
                </tr>
              ) : (
                produtos.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-border last:border-0 hover:bg-card-hover transition-colors"
                  >
                    <td className="px-4 py-3 font-medium">{p.nome}</td>
                    <td className="px-4 py-3 text-muted hidden sm:table-cell">
                      {p.time}
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          p.tipo === "clube"
                            ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                            : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        }`}
                      >
                        {p.tipo === "clube" ? "Clube" : "Seleção"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">{p.tamanho}</td>
                    <td className="px-4 py-3 text-right text-muted hidden sm:table-cell">
                      {formatCurrency(p.preco_custo)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(p.preco_venda)}
                    </td>
                    <td className="px-4 py-3 text-right text-green-600 dark:text-green-400">
                      {formatCurrency(p.preco_venda - p.preco_custo)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold ${
                          p.quantidade_estoque <= 3
                            ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                            : p.quantidade_estoque <= 10
                            ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                            : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        }`}
                      >
                        {p.quantidade_estoque}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleEdit(p)}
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
                          onClick={() => handleDelete(p.id)}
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
    </div>
  );
}
