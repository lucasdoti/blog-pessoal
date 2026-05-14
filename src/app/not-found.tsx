import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <h1 className="text-6xl font-bold mb-4">404</h1>
      <p className="text-lg text-muted mb-8">
        Página não encontrada.
      </p>
      <Link
        href="/"
        className="text-accent hover:opacity-80 transition-opacity font-medium"
      >
        &larr; Voltar para o início
      </Link>
    </div>
  );
}
