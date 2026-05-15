"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface DashboardData {
  faturamento_bruto: number;
  custo_total: number;
  faturamento_liquido: number;
  total_camisas_vendidas: number;
  total_vendas: number;
  total_clientes: number;
  total_produtos: number;
  estoque_baixo: {
    id: number;
    nome: string;
    time: string;
    tamanho: string;
    quantidade_estoque: number;
  }[];
  top_clientes: {
    id: number;
    nome: string;
    total_compras: number;
    total_gasto: number;
  }[];
  vendas_recentes: {
    id: number;
    data_venda: string;
    cliente_nome: string;
    valor_total: number;
  }[];
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    );
  }

  if (!data) return null;

  const cards = [
    {
      label: "Faturamento Bruto",
      value: formatCurrency(data.faturamento_bruto),
      color: "from-blue-500 to-blue-600",
    },
    {
      label: "Faturamento Líquido",
      value: formatCurrency(data.faturamento_liquido),
      color: "from-green-500 to-green-600",
    },
    {
      label: "Custo Total",
      value: formatCurrency(data.custo_total),
      color: "from-red-500 to-red-600",
    },
    {
      label: "Camisas Vendidas",
      value: data.total_camisas_vendidas.toString(),
      color: "from-purple-500 to-purple-600",
    },
    {
      label: "Total de Vendas",
      value: data.total_vendas.toString(),
      color: "from-orange-500 to-orange-600",
    },
    {
      label: "Clientes",
      value: data.total_clientes.toString(),
      color: "from-pink-500 to-pink-600",
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted mt-1">Visão geral da sua loja</p>
        </div>
        <Link
          href="/loja/vendas/nova"
          className="px-4 py-2 rounded-lg bg-gradient-to-r from-gradient-start to-gradient-end text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Nova Venda
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => (
          <div
            key={card.label}
            className="relative overflow-hidden rounded-xl border border-border bg-card p-6"
          >
            <div
              className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${card.color}`}
            />
            <p className="text-sm text-muted mb-1">{card.label}</p>
            <p className="text-2xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Top Clientes</h2>
          {data.top_clientes.length === 0 ? (
            <p className="text-muted text-sm">Nenhuma venda registrada</p>
          ) : (
            <div className="space-y-3">
              {data.top_clientes.map((c, i) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-accent-bg text-accent text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                    <span className="font-medium">{c.nome}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">
                      {c.total_compras} camisas
                    </p>
                    <p className="text-xs text-muted">
                      {formatCurrency(c.total_gasto)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold mb-4">Vendas Recentes</h2>
          {data.vendas_recentes.length === 0 ? (
            <p className="text-muted text-sm">Nenhuma venda registrada</p>
          ) : (
            <div className="space-y-3">
              {data.vendas_recentes.map((v) => (
                <Link
                  key={v.id}
                  href={`/loja/vendas`}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0 hover:bg-card-hover rounded px-2 -mx-2 transition-colors"
                >
                  <div>
                    <p className="font-medium">{v.cliente_nome}</p>
                    <p className="text-xs text-muted">
                      {new Date(v.data_venda).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <p className="font-semibold text-accent">
                    {formatCurrency(v.valor_total)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>

        {data.estoque_baixo.length > 0 && (
          <div className="lg:col-span-2 rounded-xl border border-red-300 bg-red-50 dark:bg-red-950/20 dark:border-red-900 p-6">
            <h2 className="text-lg font-semibold mb-4 text-red-700 dark:text-red-400">
              Estoque Baixo (3 ou menos)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {data.estoque_baixo.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-white dark:bg-card border border-border"
                >
                  <div>
                    <p className="font-medium text-sm">{p.nome}</p>
                    <p className="text-xs text-muted">
                      {p.time} - {p.tamanho}
                    </p>
                  </div>
                  <span className="text-red-600 dark:text-red-400 font-bold">
                    {p.quantidade_estoque}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
