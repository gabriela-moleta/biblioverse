"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

const FavoritesContext = createContext();

export default function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState([]);

  // Carrega do localStorage (poderá ser migrado para backend depois)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("biblioverse:favorites");
      if (raw) setFavorites(JSON.parse(raw));
    } catch (e) {
      console.warn("Falha ao carregar favoritos", e);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("biblioverse:favorites", JSON.stringify(favorites));
    } catch (e) {
      console.warn("Falha ao persistir favoritos", e);
    }
  }, [favorites]);

  const toggleFavorite = useCallback(async (book) => {
    setFavorites(prev => {
      const exists = prev.some(b => b.id === book.id);
      if (exists) {
        return prev.filter(b => b.id !== book.id);
      }
      return [{ id: book.id, titulo: book.titulo, autor: book.autor, ano: book.ano }, ...prev];
    });
    // Tentativa opcional de sincronização com backend (ignora erros enquanto não há auth)
    try {
      await fetch(`${API_BASE}/favorites/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookId: Number(book.id) })
      });
    } catch (e) {
      // Silencioso: backend pode não suportar ainda ou estar offline
      console.info('Sync favoritos backend falhou (ignorado).');
    }
  }, []);

  const value = { favorites, toggleFavorite };
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(){
  const ctx = useContext(FavoritesContext);
  if(!ctx) throw new Error("useFavorites deve ser usado dentro de FavoritesProvider");
  return ctx;
}
