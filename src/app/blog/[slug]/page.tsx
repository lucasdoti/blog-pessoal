import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllPostSlugs, getPostBySlug } from "@/lib/posts";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Metadata } from "next";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const slugs = getAllPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

async function fetchPost(slug: string) {
  try {
    return await getPostBySlug(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPost(slug);

  if (!post) {
    return { title: "Post não encontrado" };
  }

  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await fetchPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <article>
      <header className="mb-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-accent transition-colors mb-8 group"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Voltar
        </Link>
        <div className="relative">
          <div className="absolute -top-4 -left-4 w-16 h-16 bg-gradient-to-br from-gradient-start/15 to-gradient-end/15 rounded-full blur-2xl" />
          <div className="relative">
            <time
              dateTime={post.date}
              className="inline-block text-xs font-medium text-accent bg-accent-bg px-3 py-1 rounded-full mb-4"
            >
              {format(parseISO(post.date), "d 'de' MMMM 'de' yyyy", {
                locale: ptBR,
              })}
            </time>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.15]">
              {post.title}
            </h1>
          </div>
        </div>
      </header>

      <div className="border-t border-border pt-8">
        <div
          className="prose"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </div>

      <footer className="mt-12 pt-8 border-t border-border">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-accent-light transition-colors group"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Ver todos os posts
        </Link>
      </footer>
    </article>
  );
}
