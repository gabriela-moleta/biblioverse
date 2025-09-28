"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./page.module.css";
import { useFavorites } from "../../context/FavoritesContext";
import Link from "next/link";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function LivroDetalhes(){
  const params = useParams();
  const router = useRouter();
  const { favorites, toggleFavorite } = useFavorites();
  const [livro, setLivro] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { (async () => {
    if(!params?.id) return;
    try {
      const url = `${API_BASE}/books/${params.id}`;
      console.log('Detalhes: Fazendo requisição para:', url);
      
      const res = await fetch(url);
      console.log('Detalhes: Status da resposta:', res.status, res.statusText);
      
      if(!res.ok) {
        const errorText = await res.text();
        console.error('Detalhes: Erro do backend:', errorText);
        throw new Error(`Livro não encontrado: ${res.status} - ${errorText}`);
      }
      
      const b = await res.json();
      console.log('Detalhes: Resposta do backend:', b);
      
      const mapped = {
        id: String(b.id),
        titulo: b.title,
        autor: b.author,
        ano: b.publishYear,
        sinopse: b.description,
        tags: b.tags || [],
        capa: b.coverImage,
        media: b.averageRating,
        favoritosCount: b._count?.favorites || 0,
        reviews: b.reviews || []
      };
      setLivro(mapped);
    } catch(e){
      console.error('Detalhes: Erro completo:', e);
      setLivro(null);
    } finally {
      setLoading(false);
    }
  })(); }, [params?.id]);

  const isFav = favorites.some(f => f.id === params?.id);

  if(loading) return <p>Carregando...</p>;
  if(!livro) return <div className={styles.notFound}><p>Livro não encontrado.</p><Link href="/livros">Voltar</Link></div>;

  return (
    <div className={styles.wrapper}>
      <button onClick={() => router.back()} className={styles.backBtn}>← Voltar</button>
      <div className={styles.top}>
        <div className={styles.coverWrapper}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={livro.capa} alt={`Capa de ${livro.titulo}`} className={styles.cover} />
        </div>
        <div className={styles.meta}> 
          <h1>{livro.titulo}</h1>
          <p className={styles.autor}>{livro.autor} • {livro.ano}</p>
          <div className={styles.tags}>{livro.tags.map(t => <span key={t}>{t}</span>)}</div>
          <div className={styles.actions}>
            <button onClick={() => toggleFavorite(livro)} className={isFav? styles.favActive : styles.favBtn}>{isFav? '★ Remover Favorito' : '☆ Favoritar'}</button>
            <Link href="/" className={styles.secondaryBtn}>Home</Link>
            <Link href="/livros" className={styles.secondaryBtn}>Listagem</Link>
          </div>
        </div>
      </div>
      <section className={styles.sinopse}>
        <h2>Sinopse</h2>
        <p>{livro.sinopse}</p>
      </section>
      {/* Área de avaliações futura */}
      <section className={styles.avaliacoes}>
        <h2>Avaliações ({livro.reviews.length})</h2>
        {livro.reviews.length === 0 && <p>Nenhuma avaliação ainda.</p>}
        <ul className={styles.reviewList}>
          {livro.reviews.map(r => (
            <li key={r.id} className={styles.reviewItem}>
              <div className={styles.reviewHeader}>
                <span className={styles.stars}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</span>
                <span className={styles.reviewer}>{r.user?.name || 'Usuário'}</span>
                <time className={styles.reviewTime}>{new Date(r.createdAt).toLocaleDateString('pt-BR')}</time>
              </div>
              {r.comment && <p className={styles.reviewComment}>{r.comment}</p>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
