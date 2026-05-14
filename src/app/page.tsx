import Link from "next/link";
import { getSortedPosts } from "@/lib/posts";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Home() {
  const posts = getSortedPosts();

  return (
    <div>
      <section className="mb-16">
        <div className="relative">
          <div className="absolute -top-4 -left-4 w-24 h-24 bg-gradient-to-br from-gradient-start/20 to-gradient-end/20 rounded-full blur-2xl" />
          <div className="absolute top-8 right-0 w-32 h-32 bg-gradient-to-br from-gradient-end/10 to-gradient-start/10 rounded-full blur-3xl" />
          <div className="relative">
            <p className="text-sm font-semibold text-accent mb-3 tracking-wide uppercase">
              Blog Pessoal
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 leading-[1.1]">
              Olá, bem-vindo ao{" "}
              <span className="bg-gradient-to-r from-gradient-start to-gradient-end bg-clip-text text-transparent">
                meu blog!
              </span>
            </h1>
            <p className="text-muted text-lg leading-relaxed max-w-xl">
              Aqui compartilho ideias, aprendizados e projetos sobre
              desenvolvimento de software.
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-xl font-bold">Últimos posts</h2>
          <div className="flex-1 h-px bg-border" />
        </div>
        <div className="flex flex-col gap-4">
          {posts.map((post, index) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group relative block rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md hover:border-accent/30 transition-all duration-300"
            >
              <div className="absolute top-0 left-0 w-1 h-full rounded-l-xl bg-gradient-to-b from-gradient-start to-gradient-end opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-lg font-semibold group-hover:text-accent transition-colors">
                    {post.title}
                  </h3>
                  <time
                    dateTime={post.date}
                    className="text-xs font-medium text-muted bg-card-hover px-2.5 py-1 rounded-full shrink-0 mt-0.5"
                  >
                    {format(parseISO(post.date), "d 'de' MMM, yyyy", {
                      locale: ptBR,
                    })}
                  </time>
                </div>
                <p className="text-sm text-muted leading-relaxed line-clamp-2">
                  {post.excerpt}
                </p>
                <div className="flex items-center gap-1 text-xs font-medium text-accent opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                  Ler mais
                  <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                  </svg>
                </div>
              </div>
              {index === 0 && (
                <span className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider bg-accent-bg text-accent px-2 py-0.5 rounded-full">
                  Novo
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
