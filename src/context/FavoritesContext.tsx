import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { track } from '../services/analytics';

const FAVORITES_STORAGE_KEY = 'clc_imobiliaria_favorites_v1';
const COMPARE_STORAGE_KEY = 'clc_imobiliaria_compare_v1';
const MAX_COMPARE_ITEMS = 3;

interface FavoritesContextValue {
  favoriteIds: string[];
  compareIds: string[];
  isFavorite: (id: string) => boolean;
  isCompared: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  toggleCompare: (id: string) => { added: boolean; limitReached: boolean };
  clearFavorites: () => void;
  clearCompare: () => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function readStoredList(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    readStoredList(FAVORITES_STORAGE_KEY)
  );
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    readStoredList(COMPARE_STORAGE_KEY).slice(0, MAX_COMPARE_ITEMS)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
    } catch {
      // Ignora erro caso localStorage esteja bloqueado no navegador
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(compareIds));
    } catch {
      // Ignora erro caso localStorage esteja bloqueado
    }
  }, [compareIds]);

  const isFavorite = useCallback((id: string) => favoriteIds.includes(id), [favoriteIds]);
  const isCompared = useCallback((id: string) => compareIds.includes(id), [compareIds]);

  const toggleFavorite = useCallback(
    (id: string) => {
      if (!favoriteIds.includes(id)) {
        track('add_to_wishlist', { items: [{ item_id: id }] });
      }
      setFavoriteIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [favoriteIds]
  );

  const toggleCompare = useCallback(
    (id: string): { added: boolean; limitReached: boolean } => {
      if (compareIds.includes(id)) {
        setCompareIds((prev) => prev.filter((item) => item !== id));
        return { added: false, limitReached: false };
      }
      if (compareIds.length >= MAX_COMPARE_ITEMS) {
        return { added: false, limitReached: true };
      }
      setCompareIds((prev) => [...prev, id]);
      return { added: true, limitReached: false };
    },
    [compareIds]
  );

  const clearFavorites = useCallback(() => setFavoriteIds([]), []);
  const clearCompare = useCallback(() => setCompareIds([]), []);

  const value = useMemo(
    () => ({
      favoriteIds,
      compareIds,
      isFavorite,
      isCompared,
      toggleFavorite,
      toggleCompare,
      clearFavorites,
      clearCompare,
    }),
    [
      favoriteIds,
      compareIds,
      isFavorite,
      isCompared,
      toggleFavorite,
      toggleCompare,
      clearFavorites,
      clearCompare,
    ]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error('useFavorites must be used inside FavoritesProvider');
  }
  return ctx;
}
