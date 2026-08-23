export const CURRENCIES = {
  AOA: { code: 'AOA', symbol: 'Kz', name: 'Kwanza Angolano', flag: '🇦🇴', rateFromAOA: 1 },
  USD: { code: 'USD', symbol: '$', name: 'Dólar Americano', flag: '🇺🇸', rateFromAOA: 0.0011 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', flag: '🇪🇺', rateFromAOA: 0.0010 },
};

export async function fetchLiveExchangeRates() {
  try {
    const res = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/aoa.json');
    if (res.ok) {
      const data = await res.json();
      if (data && data.aoa) {
        return {
          AOA: 1,
          USD: data.aoa.usd || 0.0011,
          EUR: data.aoa.eur || 0.0010,
        };
      }
    }
  } catch (err) {
    console.warn('Usando taxas locais de fallback para AOA:', err);
  }
  return { AOA: 1, USD: 0.0011, EUR: 0.0010 };
}

export function formatPrice(amountAOA, currency = 'AOA', rates = { AOA: 1, USD: 0.0011, EUR: 0.0010 }) {
  const rate = rates[currency] || CURRENCIES[currency]?.rateFromAOA || 1;
  const converted = amountAOA * rate;

  if (currency === 'AOA') {
    return `${Math.round(converted).toLocaleString('pt-AO')} Kz`;
  } else if (currency === 'USD') {
    return `$${converted.toFixed(2)}`;
  } else if (currency === 'EUR') {
    return `${converted.toFixed(2)} €`;
  }
  return `${Math.round(converted)} ${currency}`;
}
