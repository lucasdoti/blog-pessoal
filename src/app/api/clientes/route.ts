import { getDb } from "@/lib/db";
import { NextRequest } from "next/server";

export async function GET() {
  const db = getDb();
  const clientes = db
    .prepare(
      `SELECT c.*,
        COALESCE(SUM(iv.quantidade), 0) as total_compras
      FROM clientes c
      LEFT JOIN vendas v ON c.id = v.cliente_id
      LEFT JOIN itens_venda iv ON v.id = iv.venda_id
      GROUP BY c.id
      ORDER BY c.nome`
    )
    .all();
  return Response.json(clientes);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { nome, email, telefone, endereco } = body;

  if (!nome) {
    return Response.json({ error: "Nome é obrigatório" }, { status: 400 });
  }

  const db = getDb();
  const result = db
    .prepare(
      "INSERT INTO clientes (nome, email, telefone, endereco) VALUES (?, ?, ?, ?)"
    )
    .run(nome, email || null, telefone || null, endereco || null);

  const cliente = db
    .prepare("SELECT * FROM clientes WHERE id = ?")
    .get(result.lastInsertRowid);

  return Response.json(cliente, { status: 201 });
}
