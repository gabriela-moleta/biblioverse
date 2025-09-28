"use client";
import { useEffect, useState } from "react";
import styles from "./page.module.css";
import Link from "next/link";
import { useFavorites } from "../context/FavoritesContext";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function ListagemPage(){
  const { favorites, toggleFavorite } = useFavorites();
  const [filtros, setFiltros] = useState({ titulo:"", autor:"", ano:"", tag:"" });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [livros, setLivros] = useState([]);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => { 
    carregar(); 
  }, []); // inicial
  
  useEffect(() => { 
    carregar();
  /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [page]);

  async function carregar(){
    setCarregando(true);
    try {
      const params = new URLSearchParams();
      
      // Adiciona filtros se tiverem valores
      if(filtros.titulo) params.append('title', filtros.titulo);
      if(filtros.autor) params.append('author', filtros.autor);
      if(filtros.ano) params.append('year', filtros.ano);
      if(filtros.tag) params.append('tag', filtros.tag);
      
      params.append('page', String(page));
      params.append('limit', '20');
      params.append('sort','title');
      params.append('order','asc');
      
      const url = `${API_BASE}/books?${params.toString()}`;
      console.log('Fazendo requisição para:', url);
      
      const res = await fetch(url);
      console.log('Status da resposta:', res.status, res.statusText);
      
      if(!res.ok) {
        const errorText = await res.text();
        console.error('Erro do backend:', errorText);
        throw new Error(`Falha ao obter livros: ${res.status} - ${errorText}`);
      }
      
      const json = await res.json();
      console.log('Resposta do backend:', json);
      
      const mapped = (json.data || []).map(b => ({
        id: String(b.id),
        titulo: b.title,
        autor: b.author,
        ano: b.publishYear,
        tags: b.tags || []
      }));
      setLivros(mapped);
      if(json.pagination) setTotalPages(json.pagination.pages || 1);
    } catch(e){
      console.error('Erro completo:', e);
      setLivros([]); // Garante que a lista não fica indefinida
    } finally {
      setCarregando(false);
    }
  }

  function onChange(e){
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  }

  function submit(e){
    e.preventDefault();
    setPage(1);
    carregar();
  }

  const favoritedIds = new Set(favorites.map(f => f.id));

  return (
    <div className={styles.wrapper}>
      <h1>Catálogo de Livros</h1>
      <form onSubmit={submit} className={styles.filters}>
        <input name="titulo" placeholder="Título" value={filtros.titulo} onChange={onChange} />
        <input name="autor" placeholder="Autor" value={filtros.autor} onChange={onChange} />
        <input name="ano" placeholder="Ano" value={filtros.ano} onChange={onChange} />
        <input name="tag" placeholder="Tag" value={filtros.tag} onChange={onChange} />
        <button type="submit">Filtrar</button>
      </form>
      <div className={styles.paginationBar}>
        <button disabled={page<=1} onClick={()=> setPage(p=> Math.max(1,p-1))}>Anterior</button>
        <span>Página {page} de {totalPages}</span>
        <button disabled={page>=totalPages} onClick={()=> setPage(p=> Math.min(totalPages,p+1))}>Próxima</button>
      </div>
      {carregando && <p>Carregando...</p>}
      {!carregando && livros.length === 0 && <p>Nenhum livro encontrado.</p>}
      <div className={styles.table} role="table" aria-label="Listagem de livros">
        <div className={`${styles.row} ${styles.headerRow}`} role="row">
          <div role="columnheader">Título</div>
          <div role="columnheader">Autor</div>
          <div role="columnheader">Ano</div>
          <div role="columnheader">Tags</div>
          <div role="columnheader">Ações</div>
        </div>
        {livros.map(l => (
          <div key={l.id} className={styles.row} role="row">
            <div role="cell">{l.titulo}</div>
            <div role="cell">{l.autor}</div>
            <div role="cell">{l.ano}</div>
            <div role="cell" className={styles.tagsCell}>{l.tags.map(t => <span key={t} className={styles.tag}>{t}</span>)}</div>
            <div role="cell" className={styles.actions}>
              <Link href={`/livros/${l.id}`} className={styles.detailsBtn}>Detalhes</Link>
              <button type="button" onClick={() => toggleFavorite(l)} className={favoritedIds.has(l.id)? styles.favActive : styles.favBtn} aria-pressed={favoritedIds.has(l.id)}>
                {favoritedIds.has(l.id)? '★' : '☆'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
