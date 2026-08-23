import React from 'react';
import { Star, MapPin, Heart, MessageCircle } from 'lucide-react';
import { useLia } from '../../context/LiaContext';

export default function CatalogCard({ partner }) {
  const { lang, format, t, savedPartnerIds, toggleSavePartner, setActiveReservationPartner } = useLia();

  if (!partner) return null;
  const isSaved = savedPartnerIds.includes(partner.id);
  const desc = partner[`description_${lang}`] || partner.description_pt;
  const unit = partner[`priceUnit_${lang}`] || partner.priceUnit_pt;

  return (
    <div
      className="card flex flex-col cursor-pointer transition-all duration-200"
      style={{
        border: '1px solid var(--border)',
        background: 'var(--white)'
      }}
      onClick={() => setActiveReservationPartner(partner)}
    >
      {/* Photo Container */}
      <div className="relative h-40 w-full overflow-hidden bg-slate-100">
        <img
          src={partner.image}
          alt={partner.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />

        {/* Favorite button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleSavePartner(partner.id);
          }}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-transform active:scale-90"
          style={{
            background: isSaved ? '#FF385C' : 'rgba(255,255,255,0.9)',
            color: isSaved ? '#FFFFFF' : 'var(--text)',
            boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
          }}
        >
          <Heart size={14} fill={isSaved ? 'currentColor' : 'none'} strokeWidth={2.2} />
        </button>

        {/* Featured Tag */}
        {partner.featured && (
          <div className="absolute top-2.5 left-2.5">
            <span
              className="px-2 py-0.5 rounded-md text-2xs font-bold uppercase tracking-wider text-white"
              style={{ background: 'var(--brand)' }}
            >
              Destaque
            </span>
          </div>
        )}

        {/* Rating Pill */}
        <div
          className="absolute bottom-2.5 left-2.5 flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold backdrop-blur-md"
          style={{
            background: 'rgba(255,255,255,0.92)',
            color: 'var(--text)'
          }}
        >
          <Star size={11} fill="#F59E0B" className="text-amber-500" />
          <span>{partner.rating}</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex flex-col flex-1 gap-2">
        <div>
          <h4 className="font-display font-bold text-sm text-neutral-800 line-clamp-1 leading-tight">
            {partner.name}
          </h4>
          <div className="flex items-center gap-1 text-xs text-neutral-500 mt-0.5">
            <MapPin size={11} className="text-neutral-400 shrink-0" />
            <span className="line-clamp-1">{partner.locationName}</span>
          </div>
        </div>

        <p className="text-xs text-neutral-500 leading-relaxed line-clamp-2 flex-1">
          {desc}
        </p>

        {/* Price & CTA */}
        <div
          className="flex items-center justify-between pt-2 mt-auto"
          style={{ borderTop: '1px solid var(--border)' }}
        >
          <div>
            <div className="font-display font-black text-base" style={{ color: 'var(--brand)' }}>
              {format(partner.priceAOA)}
            </div>
            <div className="text-2xs text-neutral-400 font-medium">{unit}</div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveReservationPartner(partner);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white transition-transform active:scale-95"
            style={{
              background: '#25D366',
              boxShadow: '0 2px 6px rgba(37,211,102,0.2)'
            }}
          >
            <MessageCircle size={13} />
            <span>Reservar</span>
          </button>
        </div>
      </div>
    </div>
  );
}
