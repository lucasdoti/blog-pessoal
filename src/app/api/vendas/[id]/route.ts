import { getDb } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  const venda = db
    .prepare(
      `SELECT v.id, v.data_venda, v.created_at,
        c.nome as cliente_nome, c.id as cliente_id
      FROM vendas v
      JOIN clientes c ON v.cliente_id = c.id
      WHERE v.id = ?`
    )
    .get(id) as Record<string, unknown> | undefined;

  if (!venda) {
    return Response.json({ error: "Venda não encontrada" }, { status: 404 });
  }

  const itens = db
    .prepare(
      `SELECT iv.*, p.nome as produto_nome, p.time, p.tamanho
      FROM itens_venda iv
      JOIN produtos p ON iv.produto_id = p.id
      WHERE iv.venda_id = ?`
    )
    .all(id);

  return Response.json({ ...venda, itens });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  const venda = db
    .prepare("SELECT id FROM vendas WHERE id = ?")
    .get(id);

  if (!venda) {
    return Response.json({ error: "Venda não encontrada" }, { status: 404 });
  }

  const restoreEstoque = db.transaction(() => {
    const itens = db
      .prepare(
        "SELECT produto_id, quantidade FROM itens_venda WHERE venda_id = ?"
      )
      .all(id) as { produto_id: number; quantidade: number }[];

    for (const item of itens) {
      db.prepare(
        "UPDATE produtos SET quantidade_estoque = quantidade_estoque + ?, updated_at = datetime('now') WHERE id = ?"
      ).run(item.quantidade, item.produto_id);
    }

    db.prepare("DELETE FROM itens_venda WHERE venda_id = ?").run(id);
    db.prepare("DELETE FROM vendas WHERE id = ?").run(id);
  });

  restoreEstoque();

  return Response.json({ success: true });
}
