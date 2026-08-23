import React, { createContext, useContext, useState, useEffect } from 'react';
import { CURATED_PARTNERS } from '../data/partners';
import { TRANSLATIONS } from '../data/i18n';
import { CURRENCIES, fetchLiveExchangeRates, formatPrice } from '../utils/currency';

const LiaContext = createContext(null);

export function LiaProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('lia_lang') || 'pt');
  const [currency, setCurrency] = useState(() => localStorage.getItem('lia_currency') || 'AOA');
  const [rates, setRates] = useState({ AOA: 1, USD: 0.0011, EUR: 0.0010 });
  const [partners, setPartners] = useState(() => {
    try {
      const saved = localStorage.getItem('lia_custom_partners');
      return saved ? JSON.parse(saved) : CURATED_PARTNERS;
    } catch {
      return CURATED_PARTNERS;
    }
  });

  const [savedPartnerIds, setSavedPartnerIds] = useState(() => {
    try {
      const saved = localStorage.getItem('lia_saved_partners');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeReservationPartner, setActiveReservationPartner] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Buscar taxas ao iniciar
  useEffect(() => {
    fetchLiveExchangeRates().then(newRates => setRates(newRates));
  }, []);

  const changeLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('lia_lang', newLang);
  };

  const changeCurrency = (newCurrency) => {
    setCurrency(newCurrency);
    localStorage.setItem('lia_currency', newCurrency);
  };

  const toggleSavePartner = (partnerId) => {
    setSavedPartnerIds(prev => {
      const isSaved = prev.includes(partnerId);
      const next = isSaved ? prev.filter(id => id !== partnerId) : [...prev, partnerId];
      localStorage.setItem('lia_saved_partners', JSON.stringify(next));
      showToast(isSaved ? 'Removido dos guardados' : 'Guardado com sucesso! ⭐');
      return next;
    });
  };

  const updatePartnerRate = (partnerId, { priceAOA, whatsapp, description_pt }) => {
    setPartners(prev => {
      const next = prev.map(p => {
        if (p.id === partnerId) {
          return {
            ...p,
            priceAOA: priceAOA ?? p.priceAOA,
            whatsapp: whatsapp ?? p.whatsapp,
            description_pt: description_pt ?? p.description_pt,
          };
        }
        return p;
      });
      localStorage.setItem('lia_custom_partners', JSON.stringify(next));
      return next;
    });
    showToast('Tarifa actualizada com sucesso! 💾');
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const t = TRANSLATIONS[lang] || TRANSLATIONS.pt;

  const format = (amountAOA) => formatPrice(amountAOA, currency, rates);

  return (
    <LiaContext.Provider
      value={{
        lang,
        setLang: changeLang,
        currency,
        setCurrency: changeCurrency,
        rates,
        partners,
        savedPartnerIds,
        toggleSavePartner,
        updatePartnerRate,
        activeReservationPartner,
        setActiveReservationPartner,
        toastMessage,
        showToast,
        t,
        format,
      }}
    >
      {children}
    </LiaContext.Provider>
  );
}

export function useLia() {
  const context = useContext(LiaContext);
  if (!context) throw new Error('useLia deve ser usado dentro de um LiaProvider');
  return context;
}
