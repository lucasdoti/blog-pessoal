import { getDb } from "@/lib/db";

export async function GET() {
  const db = getDb();

  const resumo = db
    .prepare(
      `SELECT
        COALESCE(SUM(iv.quantidade * iv.preco_unitario), 0) as faturamento_bruto,
        COALESCE(SUM(iv.quantidade * iv.preco_custo), 0) as custo_total,
        COALESCE(SUM(iv.quantidade * iv.preco_unitario) - SUM(iv.quantidade * iv.preco_custo), 0) as faturamento_liquido,
        COALESCE(SUM(iv.quantidade), 0) as total_camisas_vendidas,
        COUNT(DISTINCT v.id) as total_vendas
      FROM vendas v
      LEFT JOIN itens_venda iv ON v.id = iv.venda_id`
    )
    .get() as {
    faturamento_bruto: number;
    custo_total: number;
    faturamento_liquido: number;
    total_camisas_vendidas: number;
    total_vendas: number;
  };

  const totalClientes = db
    .prepare("SELECT COUNT(*) as count FROM clientes")
    .get() as { count: number };

  const totalProdutos = db
    .prepare("SELECT COUNT(*) as count FROM produtos")
    .get() as { count: number };

  const estoqueBaixo = db
    .prepare(
      "SELECT * FROM produtos WHERE quantidade_estoque <= 3 ORDER BY quantidade_estoque ASC"
    )
    .all();

  const topClientes = db
    .prepare(
      `SELECT c.id, c.nome,
        SUM(iv.quantidade) as total_compras,
        SUM(iv.quantidade * iv.preco_unitario) as total_gasto
      FROM clientes c
      JOIN vendas v ON c.id = v.cliente_id
      JOIN itens_venda iv ON v.id = iv.venda_id
      GROUP BY c.id
      ORDER BY total_compras DESC
      LIMIT 5`
    )
    .all();

  const vendasRecentes = db
    .prepare(
      `SELECT v.id, v.data_venda,
        c.nome as cliente_nome,
        SUM(iv.quantidade * iv.preco_unitario) as valor_total
      FROM vendas v
      JOIN clientes c ON v.cliente_id = c.id
      LEFT JOIN itens_venda iv ON v.id = iv.venda_id
      GROUP BY v.id
      ORDER BY v.data_venda DESC
      LIMIT 5`
    )
    .all();

  return Response.json({
    ...resumo,
    total_clientes: totalClientes.count,
    total_produtos: totalProdutos.count,
    estoque_baixo: estoqueBaixo,
    top_clientes: topClientes,
    vendas_recentes: vendasRecentes,
  });
}
