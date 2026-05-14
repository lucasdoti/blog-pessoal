import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Saiba mais sobre mim e sobre este blog.",
};

export default function SobrePage() {
  return (
    <div>
      <section className="mb-12">
        <div className="relative">
          <div className="absolute -top-4 -left-4 w-20 h-20 bg-gradient-to-br from-gradient-start/20 to-gradient-end/20 rounded-full blur-2xl" />
          <div className="relative flex items-center gap-5">
            <div className="shrink-0 w-16 h-16 rounded-2xl bg-gradient-to-br from-gradient-start to-gradient-end flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              L
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight">Sobre</h1>
              <p className="text-muted text-sm mt-1">Desenvolvedor de software</p>
            </div>
          </div>
        </div>
      </section>

      <div className="space-y-8">
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="prose">
            <p>
              Olá! Sou um desenvolvedor de software apaixonado por tecnologia e
              inovação. Criei este blog para compartilhar meus aprendizados,
              experiências e projetos.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-gradient-start to-gradient-end" />
            O que você vai encontrar aqui
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              "Tutoriais e dicas de programação",
              "Reflexões sobre carreira em tecnologia",
              "Análises de ferramentas e frameworks",
              "Projetos pessoais e open source",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 text-sm text-muted p-3 rounded-lg bg-background"
              >
                <svg className="w-4 h-4 text-accent shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-gradient-start to-gradient-end" />
            Tecnologias que uso
          </h2>
          <div className="flex flex-wrap gap-2">
            {["JavaScript", "TypeScript", "React", "Next.js", "Node.js", "Tailwind CSS", "Git"].map(
              (tech) => (
                <span
                  key={tech}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-accent-bg text-accent"
                >
                  {tech}
                </span>
              )
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-gradient-start to-gradient-end" />
            Contato
          </h2>
          <p className="text-sm text-muted mb-4">
            Quer trocar uma ideia? Me encontre nas redes.
          </p>
          <a
            href="https://github.com/lucasdoti"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 text-sm font-medium bg-foreground text-background px-4 py-2.5 rounded-lg hover:opacity-90 transition-opacity"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
