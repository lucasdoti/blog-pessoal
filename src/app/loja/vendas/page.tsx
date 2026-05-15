"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";

interface Venda {
  id: number;
  data_venda: string;
  created_at: string;
  cliente_nome: string;
  cliente_id: number;
  total_itens: number;
  total_quantidade: number;
  valor_total: number;
  custo_total: number;
}

interface VendaDetalhe {
  id: number;
  data_venda: string;
  cliente_nome: string;
  cliente_id: number;
  itens: {
    id: number;
    produto_nome: string;
    time: string;
    tamanho: string;
    quantidade: number;
    preco_unitario: number;
    preco_custo: number;
  }[];
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function VendasPage() {
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVenda, setSelectedVenda] = useState<VendaDetalhe | null>(null);

  const fetchVendas = useCallback(() => {
    fetch("/api/vendas")
      .then((res) => res.json())
      .then(setVendas)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchVendas();
  }, [fetchVendas]);

  async function handleViewDetails(id: number) {
    const res = await fetch(`/api/vendas/${id}`);
    if (res.ok) {
      setSelectedVenda(await res.json());
    }
  }

  async function handleDelete(id: number) {
    if (
      !confirm(
        "Tem certeza que deseja excluir esta venda? O estoque será restaurado."
      )
    )
      return;

    const res = await fetch(`/api/vendas/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Erro ao excluir");
      return;
    }
    fetchVendas();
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
          <h1 className="text-3xl font-bold tracking-tight">Vendas</h1>
          <p className="text-muted mt-1">
            {vendas.length} venda{vendas.length !== 1 ? "s" : ""} registrada
            {vendas.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/loja/vendas/nova"
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-gradient-start to-gradient-end text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Nova Venda
        </Link>
      </div>

      {selectedVenda && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border border-border rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Venda #{selectedVenda.id}</h2>
              <button
                onClick={() => setSelectedVenda(null)}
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
                <span className="text-muted">Cliente:</span>{" "}
                {selectedVenda.cliente_nome}
              </div>
              <div>
                <span className="text-muted">Data:</span>{" "}
                {new Date(selectedVenda.data_venda).toLocaleDateString("pt-BR")}
              </div>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 font-medium">Produto</th>
                  <th className="text-center py-2 font-medium">Tam.</th>
                  <th className="text-right py-2 font-medium">Qtd.</th>
                  <th className="text-right py-2 font-medium">Unit.</th>
                  <th className="text-right py-2 font-medium">Custo</th>
                  <th className="text-right py-2 font-medium">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selectedVenda.itens.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="py-2">
                      {item.produto_nome} ({item.time})
                    </td>
                    <td className="py-2 text-center">{item.tamanho}</td>
                    <td className="py-2 text-right">{item.quantidade}</td>
                    <td className="py-2 text-right">
                      {formatCurrency(item.preco_unitario)}
                    </td>
                    <td className="py-2 text-right text-muted">
                      {formatCurrency(item.preco_custo)}
                    </td>
                    <td className="py-2 text-right font-medium">
                      {formatCurrency(item.quantidade * item.preco_unitario)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border">
                  <td colSpan={5} className="py-2 font-semibold text-right">
                    Total:
                  </td>
                  <td className="py-2 text-right font-bold text-accent">
                    {formatCurrency(
                      selectedVenda.itens.reduce(
                        (sum, i) => sum + i.quantidade * i.preco_unitario,
                        0
                      )
                    )}
                  </td>
                </tr>
                <tr>
                  <td colSpan={5} className="py-1 text-right text-muted text-xs">
                    Lucro:
                  </td>
                  <td className="py-1 text-right text-green-600 dark:text-green-400 text-xs font-medium">
                    {formatCurrency(
                      selectedVenda.itens.reduce(
                        (sum, i) =>
                          sum +
                          i.quantidade * (i.preco_unitario - i.preco_custo),
                        0
                      )
                    )}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-card-hover">
                <th className="text-left px-4 py-3 font-medium">#</th>
                <th className="text-left px-4 py-3 font-medium">Data</th>
                <th className="text-left px-4 py-3 font-medium">Cliente</th>
                <th className="text-right px-4 py-3 font-medium">Itens</th>
                <th className="text-right px-4 py-3 font-medium">
                  Valor Total
                </th>
                <th className="text-right px-4 py-3 font-medium hidden sm:table-cell">
                  Lucro
                </th>
                <th className="text-right px-4 py-3 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {vendas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-muted">
                    Nenhuma venda registrada
                  </td>
                </tr>
              ) : (
                vendas.map((v) => (
                  <tr
                    key={v.id}
                    className="border-b border-border last:border-0 hover:bg-card-hover transition-colors"
                  >
                    <td className="px-4 py-3 text-muted">{v.id}</td>
                    <td className="px-4 py-3">
                      {new Date(v.data_venda).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {v.cliente_nome}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {v.total_quantidade}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {formatCurrency(v.valor_total)}
                    </td>
                    <td className="px-4 py-3 text-right text-green-600 dark:text-green-400 hidden sm:table-cell">
                      {formatCurrency(v.valor_total - v.custo_total)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleViewDetails(v.id)}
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
                          onClick={() => handleDelete(v.id)}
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
