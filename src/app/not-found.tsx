import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-gradient-to-br from-gradient-start/20 to-gradient-end/20 rounded-full blur-3xl" />
        <h1 className="relative text-8xl font-black bg-gradient-to-r from-gradient-start to-gradient-end bg-clip-text text-transparent">
          404
        </h1>
      </div>
      <p className="text-lg text-muted mb-2">
        Página não encontrada.
      </p>
      <p className="text-sm text-muted mb-8">
        A página que você procura não existe ou foi movida.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium bg-gradient-to-r from-gradient-start to-gradient-end text-white px-5 py-2.5 rounded-lg shadow-sm hover:opacity-90 transition-opacity"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        Voltar para o início
      </Link>
    </div>
  );
}
