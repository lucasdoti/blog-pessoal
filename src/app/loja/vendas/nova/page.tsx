"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Cliente {
  id: number;
  nome: string;
}

interface Produto {
  id: number;
  nome: string;
  time: string;
  tamanho: string;
  preco_venda: number;
  quantidade_estoque: number;
}

interface ItemCarrinho {
  produto_id: number;
  produto_nome: string;
  time: string;
  tamanho: string;
  preco_venda: number;
  quantidade: number;
  estoque_disponivel: number;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function NovaVendaPage() {
  const router = useRouter();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [clienteId, setClienteId] = useState("");
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [produtoSelecionado, setProdutoSelecionado] = useState("");
  const [quantidade, setQuantidade] = useState("1");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/clientes").then((res) => res.json()),
      fetch("/api/produtos").then((res) => res.json()),
    ])
      .then(([c, p]) => {
        setClientes(c);
        setProdutos(p);
      })
      .finally(() => setLoading(false));
  }, []);

  function addToCart() {
    const produto = produtos.find(
      (p) => p.id === parseInt(produtoSelecionado)
    );
    if (!produto) return;

    const qty = parseInt(quantidade);
    if (qty <= 0) return;

    const existingIndex = carrinho.findIndex(
      (item) => item.produto_id === produto.id
    );

    if (existingIndex >= 0) {
      const updated = [...carrinho];
      const newQty = updated[existingIndex].quantidade + qty;
      if (newQty > produto.quantidade_estoque) {
        setError(
          `Estoque insuficiente. Disponível: ${produto.quantidade_estoque}`
        );
        return;
      }
      updated[existingIndex].quantidade = newQty;
      setCarrinho(updated);
    } else {
      if (qty > produto.quantidade_estoque) {
        setError(
          `Estoque insuficiente. Disponível: ${produto.quantidade_estoque}`
        );
        return;
      }
      setCarrinho([
        ...carrinho,
        {
          produto_id: produto.id,
          produto_nome: produto.nome,
          time: produto.time,
          tamanho: produto.tamanho,
          preco_venda: produto.preco_venda,
          quantidade: qty,
          estoque_disponivel: produto.quantidade_estoque,
        },
      ]);
    }

    setProdutoSelecionado("");
    setQuantidade("1");
    setError("");
  }

  function removeFromCart(index: number) {
    setCarrinho(carrinho.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clienteId || carrinho.length === 0) {
      setError("Selecione um cliente e adicione pelo menos um produto");
      return;
    }

    setSubmitting(true);
    setError("");

    const res = await fetch("/api/vendas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cliente_id: parseInt(clienteId),
        itens: carrinho.map((item) => ({
          produto_id: item.produto_id,
          quantidade: item.quantidade,
        })),
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erro ao registrar venda");
      setSubmitting(false);
      return;
    }

    router.push("/loja/vendas");
  }

  const total = carrinho.reduce(
    (sum, item) => sum + item.preco_venda * item.quantidade,
    0
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Nova Venda</h1>
        <p className="text-muted mt-1">Registre uma nova venda</p>
      </div>

      <form onSubmit={handleSubmit}>
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold mb-4">Cliente</h2>
              <select
                required
                value={clienteId}
                onChange={(e) => setClienteId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="">Selecione um cliente</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg font-semibold mb-4">
                Adicionar Produto
              </h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <select
                  value={produtoSelecionado}
                  onChange={(e) => setProdutoSelecionado(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="">Selecione um produto</option>
                  {produtos
                    .filter((p) => p.quantidade_estoque > 0)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} ({p.time} - {p.tamanho}) -{" "}
                        {formatCurrency(p.preco_venda)} [Est:{" "}
                        {p.quantidade_estoque}]
                      </option>
                    ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={quantidade}
                  onChange={(e) => setQuantidade(e.target.value)}
                  className="w-20 px-3 py-2 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
                />
                <button
                  type="button"
                  onClick={addToCart}
                  disabled={!produtoSelecionado}
                  className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  Adicionar
                </button>
              </div>
            </div>

            {carrinho.length > 0 && (
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-card-hover">
                      <th className="text-left px-4 py-3 font-medium">
                        Produto
                      </th>
                      <th className="text-center px-4 py-3 font-medium">
                        Tam.
                      </th>
                      <th className="text-right px-4 py-3 font-medium">
                        Preço
                      </th>
                      <th className="text-right px-4 py-3 font-medium">
                        Qtd.
                      </th>
                      <th className="text-right px-4 py-3 font-medium">
                        Subtotal
                      </th>
                      <th className="text-right px-4 py-3 font-medium" />
                    </tr>
                  </thead>
                  <tbody>
                    {carrinho.map((item, index) => (
                      <tr
                        key={index}
                        className="border-b border-border last:border-0"
                      >
                        <td className="px-4 py-3">
                          {item.produto_nome} ({item.time})
                        </td>
                        <td className="px-4 py-3 text-center">
                          {item.tamanho}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {formatCurrency(item.preco_venda)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {item.quantidade}
                        </td>
                        <td className="px-4 py-3 text-right font-medium">
                          {formatCurrency(
                            item.preco_venda * item.quantidade
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => removeFromCart(index)}
                            className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-muted hover:text-red-500 transition-colors"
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
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            <div className="rounded-xl border border-border bg-card p-6 sticky top-20">
              <h2 className="text-lg font-semibold mb-4">Resumo</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Itens:</span>
                  <span>{carrinho.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Quantidade:</span>
                  <span>
                    {carrinho.reduce((sum, i) => sum + i.quantidade, 0)}
                  </span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between">
                  <span className="font-semibold">Total:</span>
                  <span className="text-xl font-bold text-accent">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
              <button
                type="submit"
                disabled={
                  submitting || !clienteId || carrinho.length === 0
                }
                className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-gradient-start to-gradient-end text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {submitting ? "Registrando..." : "Finalizar Venda"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
