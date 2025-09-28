import styles from "./page.module.css";

export const metadata = { title: "Sobre Mim - Biblioverse" };

export default function SobreMimPage(){
  return (
    <div className={styles.wrapper}>
      <h1>Sobre Mim</h1>
      <div className={styles.card}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/eu.jpg" alt="Avatar" className={styles.avatar} />
        <div className={styles.info}>
          <h2>Gabriela Moleta</h2>
          <p className={styles.bio}>Estudante desenvolvedor apaixonado por livros, construindo o Biblioverse para conectar leitores e facilitar a descoberta de novos mundos literários.</p>
          <ul className={styles.meta}>
            <li><strong>Turma:</strong> 2TDS2</li>
            <li><strong>Escola:</strong> SENAI</li>
          </ul>
          <div className={styles.links}>
            <a href="mailto:gabriela.moleta@aluno.senai.br">Email</a>
            <a href="https://github.com/gabriela-moleta" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
      </div>
      <section className={styles.section}>
        <h3>Visão do Projeto</h3>
        <p>O Biblioverse quer ser um ecossistema social onde a organização da leitura e a descoberta de novos gêneros caminham juntas. A base agora é estática, mas será integrada a um backend para buscas, recomendações e avaliações.</p>
      </section>
    </div>
  );
}
