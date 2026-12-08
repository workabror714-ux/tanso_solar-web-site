import React, { createContext, useContext, useEffect, useState } from 'react';
import { Category, Product, SiteSettings, Lead } from '@tanso/shared/types';
import { initialSiteSettings } from '@tanso/shared/data/initialData';

/**
 * Reads from the exact same /api/categories, /api/products, /api/settings
 * endpoints the public site and admin panel use. There is no separate bot
 * database or duplicated content: when a product is marked out of stock,
 * edited, or removed in the admin panel, this mini app reflects it on the
 * next fetch — no manual sync step anywhere.
 */

interface MiniDataContextType {
  categories: Category[];
  products: Product[];
  settings: SiteSettings;
  isLoading: boolean;
  /** True once the first live fetch has succeeded. Until then nothing is rendered from data. */
  hasLoaded: boolean;
  loadError: boolean;
  refresh: () => Promise<void>;
  createLead: (leadData: Partial<Lead>) => Promise<{ success: boolean; error?: string }>;
}

const MiniDataContext = createContext<MiniDataContextType | undefined>(undefined);

export const MiniDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Start EMPTY — never seed the UI with the bundled demo data. Before,
  // every refresh briefly (or, if the API was slow/failed, permanently)
  // showed the static initialData catalog instead of the live database.
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  // Only a type-safe placeholder: the shell doesn't render pages until
  // hasLoaded is true, so these values are never shown to the user.
  const [settings, setSettings] = useState<SiteSettings>(initialSiteSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const getJson = async (url: string) => {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error(`${url} -> ${r.status}`);
    return r.json();
  };

  const fetchAll = async () => {
    try {
      setIsLoading(true);
      setLoadError(false);
      const [resCats, resProds, resSettings] = await Promise.all([
        getJson('/api/categories'),
        getJson('/api/products'),
        getJson('/api/settings'),
      ]);
      setCategories(Array.isArray(resCats) ? resCats : []);
      setProducts(Array.isArray(resProds) ? resProds : []);
      if (resSettings && typeof resSettings === 'object') setSettings(resSettings);
      setHasLoaded(true);
    } catch (err) {
      console.error('[MiniApp] Failed to load live data.', err);
      setLoadError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const createLead = async (leadData: Partial<Lead>) => {
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadData),
      });
      const data = await res.json();
      if (!res.ok) return { success: false, error: data?.error || 'Xatolik yuz berdi.' };
      return { success: true };
    } catch (err) {
      return { success: false, error: 'Internet aloqasi bilan muammo.' };
    }
  };

  return (
    <MiniDataContext.Provider value={{ categories, products, settings, isLoading, hasLoaded, loadError, refresh: fetchAll, createLead }}>
      {children}
    </MiniDataContext.Provider>
  );
};

export const useMiniData = () => {
  const ctx = useContext(MiniDataContext);
  if (!ctx) throw new Error('useMiniData must be used within MiniDataProvider');
  return ctx;
};
