import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre",
  description: "Saiba mais sobre mim e sobre este blog.",
};

export default function SobrePage() {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">Sobre</h1>

      <div className="prose">
        <p>
          Olá! Sou um desenvolvedor de software apaixonado por tecnologia e
          inovação. Criei este blog para compartilhar meus aprendizados,
          experiências e projetos.
        </p>

        <h2>O que você vai encontrar aqui</h2>
        <ul>
          <li>Tutoriais e dicas de programação</li>
          <li>Reflexões sobre carreira em tecnologia</li>
          <li>Análises de ferramentas e frameworks</li>
          <li>Projetos pessoais e open source</li>
        </ul>

        <h2>Tecnologias que uso</h2>
        <p>
          Trabalho principalmente com JavaScript/TypeScript, React, Node.js e
          diversas tecnologias do ecossistema web. Estou sempre explorando
          novas ferramentas e abordagens.
        </p>

        <h2>Contato</h2>
        <p>
          Quer trocar uma ideia? Me encontre no{" "}
          <a
            href="https://github.com/lucasdoti"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          .
        </p>
      </div>
    </div>
  );
}
