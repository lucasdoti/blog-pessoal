import { getDb } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  const produto = db
    .prepare("SELECT * FROM produtos WHERE id = ?")
    .get(id);

  if (!produto) {
    return Response.json({ error: "Produto não encontrado" }, { status: 404 });
  }

  return Response.json(produto);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { nome, time, tipo, tamanho, preco_custo, preco_venda, quantidade_estoque } = body;

  if (!nome || !time || !tipo || !tamanho || preco_custo == null || preco_venda == null) {
    return Response.json(
      { error: "Todos os campos obrigatórios devem ser preenchidos" },
      { status: 400 }
    );
  }

  const db = getDb();
  const result = db
    .prepare(
      `UPDATE produtos SET nome = ?, time = ?, tipo = ?, tamanho = ?, preco_custo = ?,
       preco_venda = ?, quantidade_estoque = ?, updated_at = datetime('now')
       WHERE id = ?`
    )
    .run(nome, time, tipo, tamanho, preco_custo, preco_venda, quantidade_estoque || 0, id);

  if (result.changes === 0) {
    return Response.json({ error: "Produto não encontrado" }, { status: 404 });
  }

  const produto = db
    .prepare("SELECT * FROM produtos WHERE id = ?")
    .get(id);

  return Response.json(produto);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  const vendas = db
    .prepare(
      "SELECT COUNT(*) as count FROM itens_venda WHERE produto_id = ?"
    )
    .get(id) as { count: number };

  if (vendas.count > 0) {
    return Response.json(
      { error: "Não é possível excluir produto com vendas registradas" },
      { status: 400 }
    );
  }

  const result = db
    .prepare("DELETE FROM produtos WHERE id = ?")
    .run(id);

  if (result.changes === 0) {
    return Response.json({ error: "Produto não encontrado" }, { status: 404 });
  }

  return Response.json({ success: true });
}
