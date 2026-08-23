import React from 'react';
import { motion } from 'framer-motion';
import { useLia } from '../../context/LiaContext';

export default function PriceBar({ item, maxPrice, isCheapest, isBestChoice }) {
  const { format } = useLia();

  const pct = Math.max(Math.round((item.priceAOA / maxPrice) * 100), 15);

  let barBg = 'var(--neutral-300)';
  let tagBg = 'var(--bg-2)';
  let tagText = 'var(--muted)';
  let label = '';

  if (isBestChoice) {
    barBg = 'var(--brand)';
    tagBg = 'var(--brand-lt)';
    tagText = 'var(--brand)';
    label = '⭐ Melhor Escolha';
  } else if (isCheapest) {
    barBg = 'var(--success)';
    tagBg = 'rgba(0,168,107,0.1)';
    tagText = 'var(--success)';
    label = '💰 Mais Barato';
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="truncate font-semibold text-neutral-800">
            {item.name}
          </span>
          {label && (
            <span 
              className="px-1.5 py-0.5 rounded text-2xs font-bold shrink-0"
              style={{ background: tagBg, color: tagText }}
            >
              {label}
            </span>
          )}
        </div>
        <span className="font-display font-bold text-neutral-900 shrink-0 ml-2">
          {format(item.priceAOA)}
        </span>
      </div>

      <div 
        className="h-2 rounded-full overflow-hidden"
        style={{ background: 'var(--bg-2)' }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="h-full rounded-full"
          style={{ background: barBg }}
        />
      </div>
    </div>
  );
}
