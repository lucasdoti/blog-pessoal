import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Blog Pessoal",
    template: "%s | Blog Pessoal",
  },
  description: "Blog pessoal sobre desenvolvimento de software e tecnologia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-border">
          <nav className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
            <Link
              href="/"
              className="text-lg font-semibold tracking-tight hover:opacity-80 transition-opacity"
            >
              Blog Pessoal
            </Link>
            <div className="flex gap-6 text-sm font-medium text-muted">
              <Link
                href="/"
                className="hover:text-foreground transition-colors"
              >
                Home
              </Link>
              <Link
                href="/sobre"
                className="hover:text-foreground transition-colors"
              >
                Sobre
              </Link>
            </div>
          </nav>
        </header>

        <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-10">
          {children}
        </main>

        <footer className="border-t border-border">
          <div className="mx-auto max-w-3xl px-6 py-6 text-center text-sm text-muted">
            &copy; {new Date().getFullYear()} Blog Pessoal. Feito com Next.js.
          </div>
        </footer>
      </body>
    </html>
  );
}
