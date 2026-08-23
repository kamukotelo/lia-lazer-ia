import React, { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLia } from '../context/LiaContext';
import { CATEGORIES, LOCATIONS } from '../data/partners';
import CatalogCard from '../components/lia/CatalogCard';

export default function ExplorePage() {
  const { partners, lang, t } = useLia();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLocation, setSelectedLocation]  = useState('all');
  const [sortOption, setSortOption]              = useState('recommended');
  const [searchQuery, setSearchQuery]            = useState('');

  const filtered = useMemo(() => {
    let r = [...partners];
    if (selectedCategory !== 'all') r = r.filter(p => p.category === selectedCategory);
    if (selectedLocation  !== 'all') r = r.filter(p => p.locationId === selectedLocation);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      r = r.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.locationName.toLowerCase().includes(q)
      );
    }
    if (sortOption === 'price-asc')  r.sort((a, b) => a.priceAOA - b.priceAOA);
    else if (sortOption === 'price-desc') r.sort((a, b) => b.priceAOA - a.priceAOA);
    else if (sortOption === 'rating')     r.sort((a, b) => b.rating - a.rating);
    else r.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating);
    return r;
  }, [partners, selectedCategory, selectedLocation, sortOption, searchQuery]);

  return (
    <div className="flex flex-col min-h-full" style={{ background: 'var(--bg)' }}>

      {/* ── Top Search Header ─────────────────────────── */}
      <div className="p-4 bg-white border-b border-neutral-200">
        <h1 className="font-display font-black text-xl text-neutral-900 mb-1">
          {t.exploreCatalog || 'Explorar Destinos'}
        </h1>
        <p className="text-xs text-neutral-500 mb-3">
          Descubra resorts, hotéis, praias e experiências em Angola
        </p>

        {/* Search input bar */}
        <div className="search-bar">
          <Search size={16} className="text-neutral-400 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Pesquisar por nome ou cidade..."
            className="flex-1 bg-transparent border-none outline-none text-xs font-medium text-neutral-800"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-neutral-400 font-bold hover:text-neutral-600 px-1"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* ── Category Chips Bar ─────────────────────────── */}
      <div className="px-4 py-3 bg-white border-b border-neutral-100 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {CATEGORIES.map(cat => {
          const isActive = selectedCategory === cat.id;
          const label    = cat[`label_${lang}`] || cat.label_pt;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`chip ${isActive ? 'active' : ''}`}
            >
              <span>{cat.icon}</span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* ── Filters and Sorting Bar ────────────────────── */}
      <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200 grid grid-cols-2 gap-2">
        {/* Location select */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-neutral-200 text-xs">
          <MapPin size={13} className="text-neutral-400 shrink-0" />
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="w-full bg-transparent border-none outline-none font-semibold text-neutral-700 cursor-pointer text-2xs sm:text-xs"
          >
            {LOCATIONS.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>

        {/* Sort select */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-neutral-200 text-xs">
          <SlidersHorizontal size={13} className="text-neutral-400 shrink-0" />
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="w-full bg-transparent border-none outline-none font-semibold text-neutral-700 cursor-pointer text-2xs sm:text-xs"
          >
            <option value="recommended">⭐ {t.sortRecommended || 'Recomendados'}</option>
            <option value="price-asc">💰 {t.sortPriceAsc || 'Mais Baratos'}</option>
            <option value="price-desc">💎 {t.sortPriceDesc || 'Mais Exclusivos'}</option>
            <option value="rating">🌟 {t.sortRating || 'Melhor Avaliados'}</option>
          </select>
        </div>
      </div>

      {/* ── Results Info ──────────────────────────────── */}
      <div className="px-4 pt-3 pb-1 flex items-center justify-between">
        <span className="text-2xs font-bold text-neutral-500 uppercase tracking-wider">
          {filtered.length} {filtered.length === 1 ? 'resultado' : 'resultados'}
        </span>
      </div>

      {/* ── Cards Grid ────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="m-4 p-12 rounded-3xl bg-white border border-neutral-200 text-center">
          <div className="text-3xl mb-2">🔍</div>
          <h3 className="font-display font-bold text-sm text-neutral-900 mb-1">
            Nenhum resultado encontrado
          </h3>
          <p className="text-xs text-neutral-500">
            Tente alterar os filtros ou o termo de pesquisa.
          </p>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filtered.map((partner, i) => (
            <motion.div
              key={partner.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
            >
              <CatalogCard partner={partner} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
