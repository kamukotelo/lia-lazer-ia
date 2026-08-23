import React, { useState, useMemo } from 'react';
import { 
  Sparkles, Search, MapPin, DollarSign, ArrowRight, 
  ChevronRight, Star, Heart, CheckCircle2, MessageCircle, 
  SlidersHorizontal, X, Compass, Flame, ShieldCheck, Zap
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useLia } from '../context/LiaContext';
import { parseLiaQuery } from '../utils/nlu';
import SpotlightCard from '../components/lia/SpotlightCard';
import PriceBar from '../components/lia/PriceBar';

// ── Prompts de Inspiração / Intenções de Chat ──────────────────
const INTENT_PROMPTS = [
  { icon: '🏝️', label: 'Fim de semana em Benguela', prompt: 'resort em Benguela' },
  { icon: '⛵', label: 'Passeio & almoço no Mussulo', prompt: 'passeio barco Mussulo' },
  { icon: '🏄', label: 'Surf & praia no Cabo Ledo', prompt: 'praia surf Cabo Ledo' },
  { icon: '🦞', label: 'Jantar de marisco na Ilha', prompt: 'restaurante marisco Ilha de Luanda' },
  { icon: '🦁', label: 'Safari ecológico na Quiçama', prompt: 'safari natureza Quiçama' },
  { icon: '🏨', label: 'Hotel económico no Lobito', prompt: 'hotel barato no Lobito' },
];

// ── Opções Rápidas de Orçamento ───────────────────────────────
const BUDGET_OPTIONS = [
  { id: 'all',  label: 'Livre (Sem limite)', icon: '✨', maxAOA: null },
  { id: '50k',  label: 'Até 50 mil Kz',      icon: '🟢', maxAOA: 50000 },
  { id: '100k', label: 'Até 100 mil Kz',     icon: '🟡', maxAOA: 100000 },
  { id: '150k', label: 'Até 150 mil Kz',     icon: '🟠', maxAOA: 150000 },
  { id: '300k', label: 'Até 300 mil Kz',     icon: '💎', maxAOA: 300000 },
];

// ── Banners Promocionais de Parceiros Premium ─────────────────
const PROMO_BANNERS = [
  {
    id: 'pululukwa-resort',
    partnerId: 'pululukwa-resort',
    badge: '⭐ Escolha da Semana',
    badgeColor: '#FF5A1F',
    title: 'Pululukwa Resort',
    city: 'Benguela',
    tagline: 'Refúgio de luxo com animais soltos, lagos e alta gastronomia.',
    offer: 'Atendimento VIP & Reserva Direta',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80',
    priceAOA: 135000,
  },
  {
    id: 'resort-mangais',
    partnerId: 'resort-mangais',
    badge: '🔥 Destaque Exclusivo',
    badgeColor: '#10B981',
    title: 'Mangais Golf & Eco Resort',
    city: 'Barra do Kwanza, Luanda',
    tagline: 'Campo de Golfe 18 Buracos e passeios no Rio Kwanza.',
    offer: 'Bungalows com Vista Rio',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
    priceAOA: 110000,
  },
  {
    id: 'roca-das-mangueiras',
    partnerId: 'roca-das-mangueiras',
    badge: '🌊 Paraíso no Mussulo',
    badgeColor: '#0EA5E9',
    title: 'Roça das Mangueiras',
    city: 'Mussulo, Luanda',
    tagline: 'Bungalows à beira-mar, praia privativa e barco de travessia incluído.',
    offer: 'Travessia de Barco Inclusa',
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80',
    priceAOA: 95000,
  },
  {
    id: 'carpe-diem-resort',
    partnerId: 'carpe-diem-resort',
    badge: '🏄 Surf & Pôr do Sol',
    badgeColor: '#F59E0B',
    title: 'Carpe Diem Resort',
    city: 'Cabo Ledo',
    tagline: 'Falésias deslumbrantes, piscina no topo e o melhor pôr-do-sol de Angola.',
    offer: 'Ambiente Jovem & Surf Camp',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80',
    priceAOA: 75000,
  }
];

export default function HomePage() {
  const { partners, rates, format, t, setActiveReservationPartner } = useLia();
  
  // Estado de Intenção e Orçamento
  const [intentText, setIntentText] = useState('');
  const [selectedBudget, setSelectedBudget] = useState('all');
  const [hasSearched, setHasSearched] = useState(false);

  // Construção dinâmica da query baseada no texto + orçamento
  const effectiveQuery = useMemo(() => {
    let q = intentText.trim();
    const budgetObj = BUDGET_OPTIONS.find(b => b.id === selectedBudget);
    if (budgetObj && budgetObj.maxAOA) {
      q += ` até ${budgetObj.maxAOA / 1000} mil kwanzas`;
    }
    return q;
  }, [intentText, selectedBudget]);

  const { detected, bestChoice, cheapest, matches, savingsAOA } = useMemo(
    () => parseLiaQuery(effectiveQuery, partners, rates),
    [effectiveQuery, partners, rates]
  );
  const maxPrice = Math.max(...matches.map(m => m.priceAOA), 1);

  // Executa uma intenção pré-definida
  const handleSelectPrompt = (promptText) => {
    setIntentText(promptText);
    setHasSearched(true);
  };

  // Submissão do formulário de intenção
  const handleSubmit = (e) => {
    e.preventDefault();
    if (intentText.trim()) {
      setHasSearched(true);
    }
  };

  const handleClear = () => {
    setIntentText('');
    setSelectedBudget('all');
    setHasSearched(false);
  };

  return (
    <div className="flex flex-col min-h-full pb-8" style={{ background: 'var(--bg)' }}>

      {/* ── 1. Hero Amigável & Conversacional ──────────────────── */}
      <section className="bg-white border-b border-neutral-200 px-4 pt-5 pb-5">
        
        {/* Saudação e Boas-Vindas */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div 
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg font-black text-white shrink-0 shadow-sm"
              style={{ background: 'var(--brand)' }}
            >
              🌴
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold text-sm text-neutral-900 tracking-tight">
                  LIA Lazer Angola
                </span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-2xs font-bold bg-orange-100 text-orange-600">
                  <Sparkles size={10} /> Concierge
                </span>
              </div>
              <p className="text-2xs text-neutral-500 font-medium">
                Encontre o melhor lazer com o melhor preço em Angola
              </p>
            </div>
          </div>
        </div>

        {/* Pergunta de Abertura / Intenção */}
        <div className="mb-3.5">
          <h1 className="font-display font-black text-xl sm:text-2xl text-neutral-900 leading-tight">
            O que gostaria de fazer?
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Diga o que procura e a LIA compara opções e calcula a opção mais económica.
          </p>
        </div>

        {/* ── 2. Caixa de Intenção Estilo Prompt / Chat ────────── */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div 
            className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-neutral-50 border border-neutral-300 focus-within:border-orange-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-100 transition-all shadow-sm"
          >
            <Search size={18} className="text-neutral-400 shrink-0" />
            
            <input
              type="text"
              value={intentText}
              onChange={(e) => setIntentText(e.target.value)}
              placeholder="Ex: Quero um resort em Benguela para descansar..."
              className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm font-medium text-neutral-800 placeholder-neutral-400"
            />

            {intentText && (
              <button 
                type="button" 
                onClick={handleClear}
                className="w-6 h-6 rounded-full bg-neutral-200 text-neutral-600 flex items-center justify-center hover:bg-neutral-300 transition-colors shrink-0"
              >
                <X size={12} />
              </button>
            )}

            <button
              type="submit"
              className="btn-primary py-2 px-3.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1 shadow-sm"
            >
              <span>Buscar</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* ── 3. Controle Flexível de Orçamento ─────────────── */}
          <div className="pt-1">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-2xs font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                <DollarSign size={11} className="text-neutral-400" />
                Orçamento desejado:
              </span>
              {selectedBudget !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedBudget('all')}
                  className="text-2xs font-bold text-orange-600 hover:underline"
                >
                  Remover limite
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {BUDGET_OPTIONS.map((b) => {
                const isSelected = selectedBudget === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBudget(b.id);
                      setHasSearched(true);
                    }}
                    className={`chip ${isSelected ? 'active' : ''}`}
                    style={{ fontSize: '0.72rem' }}
                  >
                    <span>{b.icon}</span>
                    <span>{b.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </form>

        {/* ── 4. Prompts de Intenção Rápidos (Sugestões) ───────── */}
        <div className="mt-3.5 pt-3 border-t border-neutral-100">
          <div className="text-2xs font-bold text-neutral-400 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Flame size={12} className="text-orange-500" />
            Ideias rápidas para hoje:
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {INTENT_PROMPTS.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectPrompt(item.prompt)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap bg-neutral-100 hover:bg-orange-50 hover:text-orange-600 border border-neutral-200 transition-all text-neutral-700 active:scale-95 shrink-0"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

      </section>

      {/* ── 5. Banners Promocionais / Parceiros que Investem em Qualidade ── */}
      {(!hasSearched && !intentText) && (
        <section className="mt-4 px-4">
          <div className="flex items-center justify-between mb-2.5">
            <div>
              <h2 className="font-display font-black text-base text-neutral-900 flex items-center gap-1.5">
                <ShieldCheck size={18} className="text-orange-500" />
                Destaques Recomendados pela LIA
              </h2>
              <p className="text-2xs text-neutral-500">
                Parceiros certificados com infraestrutura de excelência e reserva direta
              </p>
            </div>
          </div>

          {/* Carrossel de Banners Patrocinados */}
          <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 pt-1">
            {PROMO_BANNERS.map((promo) => {
              const fullPartner = partners.find(p => p.id === promo.partnerId);
              return (
                <div
                  key={promo.id}
                  className="card shrink-0 flex flex-col justify-between overflow-hidden cursor-pointer transition-transform active:scale-[0.98]"
                  style={{
                    width: 290,
                    border: '1px solid var(--border)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.06)'
                  }}
                  onClick={() => {
                    if (fullPartner) setActiveReservationPartner(fullPartner);
                  }}
                >
                  {/* Foto com Overlay */}
                  <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                    <img 
                      src={promo.image} 
                      alt={promo.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" 
                    />
                    
                    {/* Badge Patrocinado / Destaque */}
                    <div className="absolute top-2.5 left-2.5">
                      <span 
                        className="px-2.5 py-0.5 rounded-full text-2xs font-extrabold uppercase tracking-wider text-white shadow-sm"
                        style={{ background: promo.badgeColor }}
                      >
                        {promo.badge}
                      </span>
                    </div>

                    {/* Preço sobre a imagem */}
                    <div 
                      className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-xl text-xs font-black backdrop-blur-md"
                      style={{
                        background: 'rgba(255,255,255,0.95)',
                        color: 'var(--text)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                      }}
                    >
                      {format(promo.priceAOA)} <span className="text-2xs font-normal text-neutral-500">/noite</span>
                    </div>
                  </div>

                  {/* Detalhes do Banner */}
                  <div className="p-3.5 flex flex-col flex-1 justify-between bg-white">
                    <div>
                      <div className="flex items-center gap-1 text-2xs font-semibold text-neutral-400 mb-0.5">
                        <MapPin size={10} className="text-orange-500" />
                        <span>{promo.city}</span>
                      </div>
                      <h3 className="font-display font-bold text-sm text-neutral-900 leading-tight">
                        {promo.title}
                      </h3>
                      <p className="text-xs text-neutral-500 mt-1 line-clamp-2 leading-relaxed">
                        {promo.tagline}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-neutral-100 flex items-center justify-between">
                      <span className="text-2xs font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        {promo.offer}
                      </span>
                      <button
                        type="button"
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white"
                        style={{ background: '#25D366' }}
                      >
                        <MessageCircle size={12} />
                        <span>Reservar</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── 6. Banner de Economia Calculada ────────────────── */}
      <AnimatePresence>
        {savingsAOA > 5000 && bestChoice?.id !== cheapest?.id && (
          <motion.div
            key="savings"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mx-4 mt-4 rounded-2xl p-3.5 flex items-center gap-3 bg-emerald-50 border border-emerald-200"
          >
            <span className="text-xl shrink-0">🎉</span>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-emerald-900">
                Economia inteligente encontrada!
              </div>
              <div className="text-2xs text-emerald-700">
                {t.savingsNotice?.replace('{savings}', format(savingsAOA)) || `Pode poupar até ${format(savingsAOA)} escolhendo a opção mais económica.`}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── 7. Resultados do Concierge LIA ──────────────────── */}
      <div className="section-header mt-2">
        <div>
          <h2 className="section-title">
            {hasSearched || intentText ? 'Recomendações da LIA' : 'Melhores Ofertas de Lazer'}
          </h2>
          {detected && (detected.location || detected.category || detected.budgetAOA) && (
            <div className="flex items-center gap-1.5 mt-1 flex-wrap">
              {detected.location && <span className="tag-brand">📍 {detected.location}</span>}
              {detected.category && <span className="tag">🏷️ {detected.category}</span>}
              {detected.budgetAOA && <span className="tag-success">💰 Até {format(detected.budgetAOA)}</span>}
            </div>
          )}
        </div>
        <span className="text-xs font-medium text-neutral-400">
          {matches.length} {matches.length === 1 ? 'opção' : 'opções'}
        </span>
      </div>

      {/* Cartões Principais (Melhor Escolha + Mais Económica) */}
      <div className="px-4 flex flex-col gap-3.5 mb-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={`best-${effectiveQuery}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <SpotlightCard partner={bestChoice} type="bestChoice" />
          </motion.div>
        </AnimatePresence>

        {cheapest?.id !== bestChoice?.id && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`cheap-${effectiveQuery}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.05 }}
            >
              <SpotlightCard partner={cheapest} type="cheapest" />
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* ── 8. Comparador de Preços em Barras ────────────────── */}
      {matches.length > 1 && (
        <div className="mx-4 mb-4">
          <div className="card p-4 border border-neutral-200">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-neutral-100">
              <span className="font-display font-bold text-xs text-neutral-800 flex items-center gap-1.5">
                <SlidersHorizontal size={14} className="text-orange-500" />
                Comparação de Tarifas por Noite
              </span>
              <span className="text-2xs font-semibold text-neutral-400">Valores reais</span>
            </div>
            <div className="space-y-3">
              {matches.slice(0, 5).map((item) => (
                <PriceBar
                  key={item.id}
                  item={item}
                  maxPrice={maxPrice}
                  isCheapest={item.id === cheapest?.id}
                  isBestChoice={item.id === bestChoice?.id}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── 9. Botão de Catálogo Geral ───────────────────────── */}
      <NavLink
        to="/explorar"
        className="mx-4 mt-1 rounded-2xl flex items-center gap-3 p-4 bg-white border border-neutral-200 shadow-sm no-underline transition-transform active:scale-[0.99]"
      >
        <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center text-lg shrink-0">
          <Compass size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold text-xs sm:text-sm text-neutral-900">
            Ver Catálogo Completo de Destinos
          </div>
          <div className="text-2xs text-neutral-500">
            21 estabelecimentos em Luanda, Benguela, Lobito, Cabo Ledo e Namibe
          </div>
        </div>
        <ChevronRight size={16} className="text-neutral-400 shrink-0" />
      </NavLink>

    </div>
  );
}
