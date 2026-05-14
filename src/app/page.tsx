import Link from "next/link";
import { getSortedPosts } from "@/lib/posts";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Home() {
  const posts = getSortedPosts();

  return (
    <div>
      <section className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight mb-3">
          Olá, bem-vindo ao meu blog!
        </h1>
        <p className="text-muted text-lg leading-relaxed">
          Aqui compartilho ideias, aprendizados e projetos sobre
          desenvolvimento de software.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-6">Últimos posts</h2>
        <div className="flex flex-col gap-1">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group block rounded-lg p-4 -mx-4 hover:bg-card transition-colors"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-medium group-hover:text-accent transition-colors">
                    {post.title}
                  </h3>
                  <time
                    dateTime={post.date}
                    className="text-sm text-muted shrink-0"
                  >
                    {format(parseISO(post.date), "d 'de' MMM, yyyy", {
                      locale: ptBR,
                    })}
                  </time>
                </div>
                <p className="text-sm text-muted line-clamp-2">
                  {post.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
