"use client";
import Link from "next/link";
import styles from "./page.module.css";
import { useFavorites } from "./context/FavoritesContext";
import { useEffect, useState } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function Home() {
  const { favorites } = useFavorites();
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRecent() {
      try {
        const url = `${API_BASE}/books?sort=createdAt&order=desc&limit=6`;
        console.log('Home: Fazendo requisição para:', url);
        
        const res = await fetch(url, { signal: controller.signal });
        console.log('Home: Status da resposta:', res.status, res.statusText);
        
        if (!res.ok) {
          const errorText = await res.text();
          console.error('Home: Erro do backend:', errorText);
          throw new Error(`Falha ao carregar livros recentes: ${res.status} - ${errorText}`);
        }
        
        const json = await res.json();
        console.log('Home: Resposta do backend:', json);
        
        const mapped = (json.data || []).map(b => ({
          id: String(b.id),
            titulo: b.title,
            autor: b.author,
            ano: b.publishYear,
            capa: b.coverImage
        }));
        setRecent(mapped);
      } catch (e) {
        if (e.name !== 'AbortError') {
          console.error('Home: Erro completo:', e);
        }
      }
    }
    loadRecent();
    return () => controller.abort();
  }, []);

  return (
    <div className={styles.home}>
      <section className={styles.hero}>
        <h1>Biblioverse</h1>
        <p>Descubra. Organize. Compartilhe sua jornada literária em todos os gêneros.</p>
        <div className={styles.actions}>
          <Link href="/livros" className={styles.primaryBtn}>Explorar Catálogo</Link>
          <Link href="/sobre-mim" className={styles.secondaryBtn}>Sobre o Projeto</Link>
        </div>
      </section>

      <section className={styles.gridSection}>
        <header className={styles.sectionHeader}>
          <h2>Últimos adicionados</h2>
          <Link href="/livros" className={styles.linkInline}>Ver todos </Link>
        </header>
        <div className={styles.cards}>
          {recent.map(b => (
            <div key={b.id} className={styles.card}>
              <div className={styles.cardBody}>
                <h3>{b.titulo}</h3>
                <p className={styles.meta}>{b.autor} • {b.ano}</p>
              </div>
              <Link className={styles.detailsBtn} href={`/livros/${b.id}`}>Detalhes</Link>
            </div>
          ))}
          {recent.length === 0 && <p>Nenhum livro ainda.</p>}
        </div>
      </section>

      <section className={styles.gridSection}>
        <header className={styles.sectionHeader}>
          <h2>Favoritos Recentes</h2>
          <Link href="/favoritos" className={styles.linkInline}>Abrir favoritos </Link>
        </header>
        <div className={styles.cards}>
          {favorites.slice(0, 6).map(f => (
            <div key={f.id} className={styles.card}>
              <div className={styles.cardBody}>
                <h3>{f.titulo}</h3>
                <p className={styles.meta}>{f.autor} • {f.ano || '—'}</p>
              </div>
              <Link className={styles.detailsBtn} href={`/livros/${f.id}`}>Detalhes</Link>
            </div>
          ))}
          {favorites.length === 0 && <p>Nenhum favorito ainda. Comece explorando a <Link href="/livros">Listagem</Link>.</p>}
        </div>
      </section>
    </div>
  );
}
