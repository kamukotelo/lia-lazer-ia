import React from 'react';
import { Star, MapPin, Check, Heart, MessageCircle, Copy, Share2 } from 'lucide-react';
import { useLia } from '../../context/LiaContext';

export default function SpotlightCard({ partner, type = 'bestChoice' }) {
  const { lang, format, t, savedPartnerIds, toggleSavePartner, setActiveReservationPartner, showToast } = useLia();

  if (!partner) return null;

  const isBest = type === 'bestChoice';
  const isSaved = savedPartnerIds.includes(partner.id);
  const desc = partner[`description_${lang}`] || partner.description_pt;
  const unit = partner[`priceUnit_${lang}`] || partner.priceUnit_pt;

  const handleCopy = (e) => {
    e.stopPropagation();
    const ref = `LIA-${partner.id.substring(0, 4).toUpperCase()}-${1000 + Math.floor(Math.random() * 9000)}`;
    navigator.clipboard.writeText(
      `Olá ${partner.name}! Vi a vossa oferta no LIA (Ref: ${ref}). Gostaria de consultar reserva pela tarifa de ${format(partner.priceAOA)}.`
    );
    showToast(t.msgCopied || 'Texto de reserva copiado!');
  };

  return (
    <div
      className="card flex flex-col"
      style={{
        border: '1px solid var(--border)',
        background: 'var(--white)'
      }}
    >
      {/* ── Top Status Strip ── */}
      <div 
        className="flex items-center justify-between px-3.5 py-2 text-xs font-bold"
        style={{
          background: isBest ? 'var(--brand-lt)' : 'rgba(0,168,107,0.08)',
          color: isBest ? 'var(--brand)' : 'var(--success)',
          borderBottom: '1px solid var(--border)'
        }}
      >
        <span className="flex items-center gap-1.5">
          <span>{isBest ? '⭐' : '💰'}</span>
          <span>{isBest ? t.bestChoiceBadge || 'Melhor Escolha' : t.cheapestBadge || 'Mais Económica'}</span>
        </span>
        <span className="text-2xs uppercase tracking-wider font-semibold opacity-80">
          {partner.bestFor || partner.city}
        </span>
      </div>

      {/* ── Image Banner ── */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={partner.image}
          alt={partner.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span 
            className="px-2.5 py-1 rounded-lg text-2xs font-bold uppercase tracking-wider backdrop-blur-md"
            style={{
              background: 'rgba(255,255,255,0.92)',
              color: 'var(--text)',
              boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
            }}
          >
            {partner.category}
          </span>
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleSavePartner(partner.id);
          }}
          className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-transform active:scale-90"
          style={{
            background: isSaved ? '#FF385C' : 'rgba(255,255,255,0.90)',
            color: isSaved ? '#FFFFFF' : 'var(--text)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)'
          }}
          title="Guardar favorito"
        >
          <Heart size={16} fill={isSaved ? 'currentColor' : 'none'} strokeWidth={2.2} />
        </button>

        {/* Location & Rating overlay on bottom */}
        <div 
          className="absolute bottom-0 inset-x-0 p-3 flex items-end justify-between"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 100%)'
          }}
        >
          <div className="text-white drop-shadow">
            <h3 className="font-display font-bold text-base text-white leading-tight">
              {partner.name}
            </h3>
            <div className="flex items-center gap-1 text-xs opacity-90 mt-0.5">
              <MapPin size={12} className="text-orange-400" />
              <span>{partner.locationName}</span>
            </div>
          </div>

          <div 
            className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold"
            style={{
              background: 'rgba(255,255,255,0.95)',
              color: 'var(--text)'
            }}
          >
            <Star size={11} fill="#F59E0B" className="text-amber-500" />
            <span>{partner.rating}</span>
          </div>
        </div>
      </div>

      {/* ── Content Details ── */}
      <div className="p-4 flex flex-col gap-3">
        <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
          {desc}
        </p>

        {/* Amenities chips */}
        <div className="flex flex-wrap gap-1.5">
          {partner.amenities?.slice(0, 3).map((a, i) => (
            <span key={i} className="tag">
              <Check size={10} className="text-emerald-600" />
              {a}
            </span>
          ))}
          {partner.amenities?.length > 3 && (
            <span className="tag">+{partner.amenities.length - 3}</span>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: 'var(--border)' }} />

        {/* Price & CTA row */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <div className="text-2xs font-semibold text-neutral-400 uppercase tracking-wider">
              {unit || 'tarifa'}
            </div>
            <div className="font-display font-extrabold text-xl" style={{ color: 'var(--brand)' }}>
              {format(partner.priceAOA)}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors active:scale-95"
              style={{
                background: 'var(--bg-2)',
                color: 'var(--text-2)',
                border: '1px solid var(--border)'
              }}
              title="Copiar mensagem"
            >
              <Copy size={16} />
            </button>

            <button
              onClick={() => setActiveReservationPartner(partner)}
              className="btn-whatsapp text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5"
            >
              <MessageCircle size={16} />
              <span>{t.bookViaWhatsApp || 'Reservar'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
