import React from 'react';
import { Heart, Compass } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useLia } from '../context/LiaContext';
import CatalogCard from '../components/lia/CatalogCard';

export default function SavedPage() {
  const { partners, savedPartnerIds, t } = useLia();
  const saved = partners.filter(p => savedPartnerIds.includes(p.id));

  return (
    <div className="flex flex-col min-h-full" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="p-4 bg-white border-b border-neutral-200">
        <h1 className="font-display font-black text-xl text-neutral-900 mb-1">
          {t.savedTitle || 'Destinos Guardados'}
        </h1>
        <p className="text-xs text-neutral-500">
          {saved.length > 0
            ? `${saved.length} favorito${saved.length !== 1 ? 's' : ''} para a sua próxima escapada`
            : 'Guarde os seus destinos favoritos para consultar e reservar mais tarde.'}
        </p>
      </div>

      {saved.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="m-4 p-10 rounded-3xl bg-white border border-neutral-200 text-center flex flex-col items-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mb-3">
            <Heart size={24} fill="none" strokeWidth={2} />
          </div>
          <h3 className="font-display font-bold text-base text-neutral-900 mb-1">
            {t.noSavedTitle || 'Nenhum destino guardado'}
          </h3>
          <p className="text-xs text-neutral-500 max-w-xs mb-5 leading-relaxed">
            {t.noSavedDesc || 'Clique no ícone de coração em qualquer opção para a adicionar à sua lista de desejos.'}
          </p>
          <NavLink
            to="/explorar"
            className="btn-primary inline-flex items-center gap-2 text-xs no-underline font-bold"
          >
            <Compass size={16} />
            <span>Explorar opções</span>
          </NavLink>
        </motion.div>
      ) : (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {saved.map((partner, i) => (
            <motion.div
              key={partner.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <CatalogCard partner={partner} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
