import React from 'react';
import { X, MessageCircle, Copy, CheckCircle, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLia } from '../../context/LiaContext';

export default function ReservationModal() {
  const { lang, format, t, activeReservationPartner, setActiveReservationPartner, showToast } = useLia();

  const partner = activeReservationPartner;
  if (!partner) return null;

  const priceFormatted = format(partner.priceAOA);
  const refCode = `LIA-${partner.id.substring(0, 4).toUpperCase()}-${1000 + Math.floor(Math.random() * 9000)}`;

  let msg = '';
  if (lang === 'en') {
    msg = `Hello ${partner.name}!\n\nI found your listing on LIA (Ref: ${refCode}).\nI'd like to check availability for the rate of ${priceFormatted}.\n\nPlease advise on availability and booking. Thank you!`;
  } else if (lang === 'fr') {
    msg = `Bonjour ${partner.name} !\n\nJ'ai trouvé votre offre sur LIA (Réf: ${refCode}).\nJe souhaite vérifier la disponibilité au tarif de ${priceFormatted}.\n\nMerci de me préciser les modalités.`;
  } else {
    msg = `Olá ${partner.name}!\n\nVi a vossa oferta no LIA (Ref: ${refCode}).\nGostaria de consultar disponibilidade para uma reserva pela tarifa de ${priceFormatted}.\n\nPoderiam informar os próximos passos? Obrigado!`;
  }

  const cleanPhone = partner.whatsapp.replace(/\D/g, '');
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(msg);
    showToast(t.msgCopied || 'Texto copiado para a área de transferência!');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-end justify-center">
        {/* Backdrop */}
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setActiveReservationPartner(null)}
        />

        {/* Bottom Sheet Modal */}
        <motion.div
          key="sheet"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 280 }}
          className="relative z-10 w-full max-w-[430px] rounded-t-3xl bg-white overflow-hidden shadow-2xl flex flex-col max-h-[85dvh]"
        >
          {/* Top Drag Handle */}
          <div className="pt-3 pb-1 flex justify-center">
            <div className="w-10 h-1 rounded-full bg-neutral-300" />
          </div>

          {/* Sheet Header */}
          <div className="px-5 py-3 flex items-center justify-between border-b border-neutral-100">
            <div className="flex items-center gap-3">
              <img
                src={partner.image}
                alt={partner.name}
                className="w-11 h-11 rounded-xl object-cover bg-neutral-100"
              />
              <div>
                <h3 className="font-display font-bold text-base text-neutral-900 leading-tight">
                  {partner.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-neutral-500">
                  <MapPin size={11} className="text-orange-500" />
                  <span>{partner.locationName}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveReservationPartner(null)}
              className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              <X size={16} />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-5 overflow-y-auto space-y-4">
            {/* Price Highlight */}
            <div className="p-3.5 rounded-2xl bg-orange-50/60 border border-orange-100 flex items-center justify-between">
              <div>
                <span className="text-2xs font-bold text-orange-600 uppercase tracking-wider">
                  Tarifa de referência
                </span>
                <div className="font-display font-extrabold text-lg text-orange-600">
                  {priceFormatted}
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xs font-semibold text-neutral-400">Código de Referência</span>
                <div className="font-mono text-xs font-bold text-neutral-700">{refCode}</div>
              </div>
            </div>

            {/* Message Preview */}
            <div>
              <label className="text-2xs font-bold uppercase tracking-wider text-neutral-400 block mb-1.5">
                Mensagem pronta para enviar
              </label>
              <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 text-xs font-mono leading-relaxed text-neutral-700 whitespace-pre-wrap select-all">
                {msg}
              </div>
            </div>

            {/* Direct WhatsApp guarantee note */}
            <div className="flex items-start gap-2 text-2xs text-neutral-500 px-1">
              <CheckCircle size={14} className="text-emerald-500 shrink-0 mt-0.5" />
              <span>
                Reserva sem comissões intermediárias — conversa e pagamento directo com o estabelecimento.
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-5 pt-3 border-t border-neutral-100 bg-white grid grid-cols-2 gap-3 safe-bottom">
            <button
              onClick={handleCopy}
              className="btn-ghost flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold"
            >
              <Copy size={15} />
              <span>Copiar Texto</span>
            </button>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setActiveReservationPartner(null)}
              className="btn-whatsapp flex items-center justify-center gap-2 py-3 rounded-2xl text-xs font-bold no-underline"
            >
              <MessageCircle size={16} />
              <span>Abrir WhatsApp</span>
            </a>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
