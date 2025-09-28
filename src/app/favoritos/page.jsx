"use client";
import { useFavorites } from "../context/FavoritesContext";
import styles from "./page.module.css";
import Link from "next/link";

export default function FavoritosPage(){
  const { favorites, toggleFavorite } = useFavorites();
  return (
    <div className={styles.wrapper}>
      <h1>Meus Favoritos</h1>
      {favorites.length === 0 && <p>Nenhum favorito. Vá para a <Link href="/livros">Listagem</Link> e marque alguns livros!</p>}
      <div className={styles.grid}>
        {favorites.map(f => (
          <div key={f.id} className={styles.card}>
            <h3>{f.titulo}</h3>
            <p className={styles.meta}>{f.autor} • {f.ano || '—'}</p>
            <div className={styles.actions}>
              <Link href={`/livros/${f.id}`} className={styles.detailsBtn}>Detalhes</Link>
              <button onClick={() => toggleFavorite(f)} className={styles.removeBtn}>Remover</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
