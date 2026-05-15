import { getDb } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET() {
  const db = getDb();
  const produtos = db
    .prepare("SELECT * FROM produtos ORDER BY nome")
    .all();
  return Response.json(produtos);
}

export async function POST(request: NextRequest) {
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
      `INSERT INTO produtos (nome, time, tipo, tamanho, preco_custo, preco_venda, quantidade_estoque)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(nome, time, tipo, tamanho, preco_custo, preco_venda, quantidade_estoque || 0);

  const produto = db
    .prepare("SELECT * FROM produtos WHERE id = ?")
    .get(result.lastInsertRowid);

  return Response.json(produto, { status: 201 });
}
