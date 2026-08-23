import React, { useState, useEffect } from 'react';
import { Building2, Save, FileCode, Check, ChevronRight, Phone, DollarSign, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLia } from '../context/LiaContext';

const SCHEMA_SQL = `-- ═══════════════════════════════════════════════════
--  LIA — Schema Supabase (PostgreSQL)
-- ═══════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.partners (
  id            VARCHAR(100) PRIMARY KEY,
  name          VARCHAR(200) NOT NULL,
  category      VARCHAR(50)  NOT NULL CHECK (category IN ('resort','hotel','praia','restaurante','experiencia')),
  location_id   VARCHAR(50)  NOT NULL,
  location_name VARCHAR(255) NOT NULL,
  city          VARCHAR(100) NOT NULL,
  price_aoa     NUMERIC(12,2) NOT NULL CHECK (price_aoa > 0),
  price_unit_pt VARCHAR(50)  DEFAULT 'por noite',
  whatsapp      VARCHAR(50)  NOT NULL,
  rating        NUMERIC(3,2) DEFAULT 4.5 CHECK (rating BETWEEN 0 AND 5),
  review_count  INTEGER DEFAULT 0,
  image_url     TEXT,
  description_pt TEXT,
  description_en TEXT,
  description_fr TEXT,
  amenities     TEXT[],
  verified      BOOLEAN DEFAULT false,
  featured      BOOLEAN DEFAULT false,
  best_for      VARCHAR(100),
  updated_at    TIMESTAMPTZ DEFAULT now(),
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER partners_updated_at
  BEFORE UPDATE ON public.partners
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read" ON public.partners FOR SELECT USING (true);
`;

export default function PartnersPage() {
  const { partners, updatePartnerRate, format, t, showToast } = useLia();
  const [selectedId, setSelectedId] = useState(partners[0]?.id || '');
  const [priceAOA, setPriceAOA]     = useState('');
  const [whatsapp, setWhatsapp]     = useState('');
  const [desc, setDesc]             = useState('');
  const [saved, setSaved]           = useState(false);

  const selected = partners.find(p => p.id === selectedId);

  useEffect(() => {
    if (selected) {
      setPriceAOA(selected.priceAOA.toString());
      setWhatsapp(selected.whatsapp);
      setDesc(selected.description_pt || '');
      setSaved(false);
    }
  }, [selectedId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = parseInt(priceAOA, 10);
    if (isNaN(num) || num < 500) { 
      alert('Preço inválido. Mínimo 500 AOA.'); 
      return; 
    }
    updatePartnerRate(selectedId, { priceAOA: num, whatsapp, description_pt: desc });
    setSaved(true);
    showToast('Tarifa e dados actualizados com sucesso! ✨');
    setTimeout(() => setSaved(false), 3000);
  };

  const copySchema = () => {
    navigator.clipboard.writeText(SCHEMA_SQL);
    showToast('Schema SQL copiado para o clipboard! 📋');
  };

  return (
    <div className="flex flex-col min-h-full" style={{ background: 'var(--bg)' }}>

      {/* Header */}
      <div className="p-4 bg-white border-b border-neutral-200">
        <h1 className="font-display font-black text-xl text-neutral-900 mb-1">
          {t.partnerPortalTitle || 'Portal de Parceiros'}
        </h1>
        <p className="text-xs text-neutral-500">
          Gerencie tarifas e dados de reserva directa para o seu estabelecimento
        </p>
      </div>

      <div className="p-4 space-y-4">

        {/* Selected Partner Preview Card */}
        {selected && (
          <div className="card border border-neutral-200 p-3.5 flex items-center gap-3">
            <img
              src={selected.image}
              alt={selected.name}
              className="w-14 h-14 rounded-2xl object-cover bg-neutral-100 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <span className="tag-brand mb-1 inline-block">
                {selected.category.toUpperCase()}
              </span>
              <h3 className="font-display font-bold text-sm text-neutral-900 truncate">
                {selected.name}
              </h3>
              <div className="text-xs text-neutral-500">
                {selected.city} · Tarifa actual: <strong className="text-orange-600">{format(selected.priceAOA)}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Establishment Selector Dropdown */}
        <div className="card p-4 border border-neutral-200">
          <label className="text-2xs font-bold uppercase tracking-wider text-neutral-400 block mb-1.5">
            Seleccionar Estabelecimento
          </label>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-xs font-semibold text-neutral-800 outline-none cursor-pointer"
          >
            {partners.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.city})
              </option>
            ))}
          </select>
        </div>

        {/* Update Form */}
        <form onSubmit={handleSubmit} className="card p-4 border border-neutral-200 space-y-3.5">
          <h2 className="font-display font-bold text-sm text-neutral-900">
            Actualizar Tarifas e Contactos
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Price */}
            <div>
              <label className="text-2xs font-bold uppercase tracking-wider text-neutral-500 block mb-1">
                Tarifa (AOA)
              </label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200">
                <DollarSign size={14} className="text-neutral-400" />
                <input
                  type="number"
                  value={priceAOA}
                  onChange={(e) => { setPriceAOA(e.target.value); setSaved(false); }}
                  min="500"
                  step="500"
                  required
                  className="w-full bg-transparent border-none outline-none font-display font-bold text-sm text-neutral-800"
                />
              </div>
            </div>

            {/* WhatsApp */}
            <div>
              <label className="text-2xs font-bold uppercase tracking-wider text-neutral-500 block mb-1">
                WhatsApp de Reservas
              </label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-50 border border-neutral-200">
                <Phone size={14} className="text-neutral-400" />
                <input
                  type="text"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+244923000000"
                  required
                  className="w-full bg-transparent border-none outline-none text-xs font-semibold text-neutral-800"
                />
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-2xs font-bold uppercase tracking-wider text-neutral-500 block mb-1">
              Destaque do Estabelecimento (PT)
            </label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              rows={3}
              className="w-full p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-700 outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center gap-2.5">
            <button
              type="submit"
              className={`flex-1 btn ${saved ? 'bg-emerald-600 text-white' : 'btn-primary'} text-xs font-bold py-3`}
            >
              {saved ? <Check size={16} /> : <Save size={16} />}
              <span>{saved ? 'Guardado com sucesso' : (t.saveChanges || 'Salvar Alterações')}</span>
            </button>

            <button
              type="button"
              onClick={copySchema}
              className="btn-ghost px-3.5 py-3 rounded-2xl text-xs font-bold flex items-center gap-1.5"
              title="Copiar schema SQL"
            >
              <FileCode size={15} />
              <span>SQL</span>
            </button>
          </div>
        </form>

        {/* Benefits Cards */}
        <div className="card p-4 border border-neutral-200 space-y-2.5">
          <span className="text-2xs font-bold uppercase tracking-wider text-neutral-400 block">
            Vantagens do modelo directo
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { icon: '🚫', title: '0% Comissões', text: 'Sem taxas de intermediação sobre os seus hóspedes.' },
              { icon: '💬', title: 'Canal WhatsApp', text: 'Contato imediato e directo com o seu comercial.' },
              { icon: '🇦🇴', title: 'Foco Nacional', text: 'Feito para a realidade e turismo em Angola.' },
              { icon: '⚡', title: 'Tempo Real', text: 'Actualizações instantâneas de tarifas e vagas.' }
            ].map((b, i) => (
              <div key={i} className="p-3 rounded-2xl bg-neutral-50 border border-neutral-100">
                <div className="text-base mb-1">{b.icon}</div>
                <div className="text-xs font-bold text-neutral-800">{b.title}</div>
                <div className="text-2xs text-neutral-500 leading-snug mt-0.5">{b.text}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
