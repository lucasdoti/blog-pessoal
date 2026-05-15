import { getDb } from "@/lib/db";
import { NextRequest } from "next/server";

interface ItemVenda {
  produto_id: number;
  quantidade: number;
}

export async function GET() {
  const db = getDb();
  const vendas = db
    .prepare(
      `SELECT v.id, v.data_venda, v.created_at,
        c.nome as cliente_nome, c.id as cliente_id,
        COUNT(iv.id) as total_itens,
        SUM(iv.quantidade) as total_quantidade,
        SUM(iv.quantidade * iv.preco_unitario) as valor_total,
        SUM(iv.quantidade * iv.preco_custo) as custo_total
      FROM vendas v
      JOIN clientes c ON v.cliente_id = c.id
      LEFT JOIN itens_venda iv ON v.id = iv.venda_id
      GROUP BY v.id
      ORDER BY v.data_venda DESC`
    )
    .all();
  return Response.json(vendas);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { cliente_id, itens } = body as {
    cliente_id: number;
    itens: ItemVenda[];
  };

  if (!cliente_id || !itens || itens.length === 0) {
    return Response.json(
      { error: "Cliente e pelo menos um item são obrigatórios" },
      { status: 400 }
    );
  }

  const db = getDb();

  const cliente = db
    .prepare("SELECT id FROM clientes WHERE id = ?")
    .get(cliente_id);

  if (!cliente) {
    return Response.json({ error: "Cliente não encontrado" }, { status: 404 });
  }

  const insertVenda = db.prepare(
    "INSERT INTO vendas (cliente_id) VALUES (?)"
  );
  const insertItem = db.prepare(
    `INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario, preco_custo)
     VALUES (?, ?, ?, ?, ?)`
  );
  const getProduto = db.prepare("SELECT * FROM produtos WHERE id = ?");
  const updateEstoque = db.prepare(
    "UPDATE produtos SET quantidade_estoque = quantidade_estoque - ?, updated_at = datetime('now') WHERE id = ?"
  );

  const transaction = db.transaction(() => {
    const vendaResult = insertVenda.run(cliente_id);
    const vendaId = vendaResult.lastInsertRowid;

    for (const item of itens) {
      const produto = getProduto.get(item.produto_id) as {
        id: number;
        preco_venda: number;
        preco_custo: number;
        quantidade_estoque: number;
      } | undefined;

      if (!produto) {
        throw new Error(`Produto ${item.produto_id} não encontrado`);
      }

      if (produto.quantidade_estoque < item.quantidade) {
        throw new Error(
          `Estoque insuficiente para o produto ${item.produto_id}. Disponível: ${produto.quantidade_estoque}`
        );
      }

      insertItem.run(
        vendaId,
        item.produto_id,
        item.quantidade,
        produto.preco_venda,
        produto.preco_custo
      );

      updateEstoque.run(item.quantidade, item.produto_id);
    }

    return vendaId;
  });

  try {
    const vendaId = transaction();

    const venda = db
      .prepare(
        `SELECT v.id, v.data_venda, v.created_at,
          c.nome as cliente_nome
        FROM vendas v
        JOIN clientes c ON v.cliente_id = c.id
        WHERE v.id = ?`
      )
      .get(vendaId) as Record<string, unknown>;

    const itensVenda = db
      .prepare(
        `SELECT iv.*, p.nome as produto_nome, p.time, p.tamanho
        FROM itens_venda iv
        JOIN produtos p ON iv.produto_id = p.id
        WHERE iv.venda_id = ?`
      )
      .all(vendaId);

    return Response.json({ ...venda, itens: itensVenda }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao registrar venda";
    return Response.json({ error: message }, { status: 400 });
  }
}
