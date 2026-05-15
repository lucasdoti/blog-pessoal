import { getDb } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  const cliente = db
    .prepare("SELECT * FROM clientes WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;

  if (!cliente) {
    return Response.json({ error: "Cliente não encontrado" }, { status: 404 });
  }

  const compras = db
    .prepare(
      `SELECT v.id as venda_id, v.data_venda,
        p.nome as produto, p.time, p.tamanho,
        iv.quantidade, iv.preco_unitario,
        (iv.quantidade * iv.preco_unitario) as subtotal
      FROM vendas v
      JOIN itens_venda iv ON v.id = iv.venda_id
      JOIN produtos p ON iv.produto_id = p.id
      WHERE v.cliente_id = ?
      ORDER BY v.data_venda DESC`
    )
    .all(id);

  return Response.json({ ...cliente, compras });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { nome, email, telefone, endereco } = body;

  if (!nome) {
    return Response.json({ error: "Nome é obrigatório" }, { status: 400 });
  }

  const db = getDb();
  const result = db
    .prepare(
      "UPDATE clientes SET nome = ?, email = ?, telefone = ?, endereco = ? WHERE id = ?"
    )
    .run(nome, email || null, telefone || null, endereco || null, id);

  if (result.changes === 0) {
    return Response.json({ error: "Cliente não encontrado" }, { status: 404 });
  }

  const cliente = db
    .prepare("SELECT * FROM clientes WHERE id = ?")
    .get(id);

  return Response.json(cliente);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  const vendas = db
    .prepare("SELECT COUNT(*) as count FROM vendas WHERE cliente_id = ?")
    .get(id) as { count: number };

  if (vendas.count > 0) {
    return Response.json(
      { error: "Não é possível excluir cliente com vendas registradas" },
      { status: 400 }
    );
  }

  const result = db
    .prepare("DELETE FROM clientes WHERE id = ?")
    .run(id);

  if (result.changes === 0) {
    return Response.json({ error: "Cliente não encontrado" }, { status: 404 });
  }

  return Response.json({ success: true });
}
