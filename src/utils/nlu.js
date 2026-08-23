/**
 * Motor de Compreensão de Linguagem Natural e Ranking para o LIA LAZER IA
 */

const LOCATIONS_MAP = [
  { id: "benguela", terms: ["benguela", "baia azul", "baía azul", "praia morena", "morena"], label: "Benguela" },
  { id: "lobito", terms: ["lobito", "restinga", "flamingo"], label: "Lobito" },
  { id: "mussulo", terms: ["mussulo", "ilha do mussulo", "contra-costa", "kapossoka"], label: "Mussulo" },
  { id: "cabo-ledo", terms: ["cabo ledo", "ledo", "quiçama", "quissama", "quicama"], label: "Cabo Ledo & Quiçama" },
  { id: "namibe", terms: ["namibe", "desert", "deserto", "welwitschia"], label: "Namibe" },
  { id: "luanda", terms: ["luanda", "talatona", "ilha de luanda", "ilha", "miradouro da lua", "belas", "kwanza", "rio kwanza", "barra do kwanza"], label: "Luanda" }
];

const CATEGORIES_MAP = [
  { id: "resort", terms: ["resort", "resorts", "lodge", "lodges", "bungalow", "bungalows", "eco-lodge", "chalé", "chalet"], label: "Resorts & Lodges" },
  { id: "hotel", terms: ["hotel", "hotéis", "hoteis", "pousada", "pousadas", "hospedagem", "dormir", "quarto", "suite"], label: "Hotéis & Pousadas" },
  { id: "praia", terms: ["praia", "praias", "beach", "beach club", "plage", "surf", "banho de mar", "areia"], label: "Beach Clubs & Praias" },
  { id: "restaurante", terms: ["restaurante", "restaurantes", "jantar", "almoço", "almoco", "comer", "marisco", "sushi", "lounge", "bar", "dinner", "lunch", "gastronomia"], label: "Gastronomia & Lounges" },
  { id: "experiencia", terms: ["passeio", "passeios", "experiencia", "experiência", "barco", "lancha", "safari", "tour", "tours", "miradouro", "aventura", "mergulho", "excursão", "paddle"], label: "Experiências & Aventuras" }
];

export function parseLiaQuery(query, partners = [], rates = { USD: 0.0011, EUR: 0.0010 }) {
  const raw = (query || "").trim().toLowerCase();

  if (!raw) {
    const defaultSorted = [...partners].sort((a, b) => a.priceAOA - b.priceAOA);
    return {
      query: "",
      detected: {},
      bestChoice: partners.find(p => p.featured) || partners[0],
      cheapest: defaultSorted[0],
      matches: partners,
      savingsAOA: 0
    };
  }

  // 1. Deteção de Localização
  let detectedLocation = null;
  for (const loc of LOCATIONS_MAP) {
    if (loc.terms.some(t => raw.includes(t))) {
      detectedLocation = loc;
      break;
    }
  }

  // 2. Deteção de Categoria
  let detectedCategory = null;
  for (const cat of CATEGORIES_MAP) {
    if (cat.terms.some(t => raw.includes(t))) {
      detectedCategory = cat;
      break;
    }
  }

  // 3. Deteção de Orçamento (Budget) em AOA
  let detectedBudgetAOA = null;

  // 3a. "X mil kwanzas" ou "X mil" ou "X k"
  const milMatch = raw.match(/(?:até|ate|menos de|max|máximo de|no maximo|under|jusqu'à|budget|orçamento|orcamento)?\s*(\d+(?:[.,]\d+)?)\s*(?:mil|k)\s*(?:kwanzas|kwanza|kz|aoa)?/i);
  if (milMatch && milMatch[1]) {
    const val = parseFloat(milMatch[1].replace(',', '.'));
    if (!isNaN(val)) detectedBudgetAOA = val * 1000;
  }

  // 3b. Formato com separador "150.000"
  if (!detectedBudgetAOA) {
    const fullMatch = raw.match(/(\d{1,3}(?:[.\s]\d{3})+)\s*(?:kwanzas|kwanza|kz|aoa)?/i);
    if (fullMatch && fullMatch[1]) {
      const cleanNum = parseInt(fullMatch[1].replace(/[.\s]/g, ''), 10);
      if (!isNaN(cleanNum) && cleanNum > 1000) detectedBudgetAOA = cleanNum;
    }
  }

  // 3c. Formato USD ou EUR
  if (!detectedBudgetAOA) {
    const usdMatch = raw.match(/(?:\$|usd|dolares|dólares)\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*(?:\$|usd|dolares|dólares)/i);
    if (usdMatch) {
      const val = parseFloat((usdMatch[1] || usdMatch[2]).replace(',', '.'));
      if (!isNaN(val) && val < 5000) {
        detectedBudgetAOA = Math.round(val / (rates.USD || 0.0011));
      }
    }
  }

  // 4. Filtragem
  let matches = partners.filter(p => {
    if (detectedLocation) {
      const locMatch = p.locationId === detectedLocation.id || 
                       p.city.toLowerCase().includes(detectedLocation.id) ||
                       p.locationName.toLowerCase().includes(detectedLocation.id);
      if (!locMatch) return false;
    }

    if (detectedCategory) {
      if (p.category !== detectedCategory.id) return false;
    }

    if (detectedBudgetAOA && detectedBudgetAOA > 0) {
      if (p.priceAOA > detectedBudgetAOA) return false;
    }

    return true;
  });

  // Fallback suave se o orçamento for estrito demais
  if (matches.length === 0 && (detectedLocation || detectedCategory)) {
    matches = partners.filter(p => {
      if (detectedLocation && (p.locationId === detectedLocation.id || p.city.toLowerCase().includes(detectedLocation.id))) return true;
      if (detectedCategory && p.category === detectedCategory.id) return true;
      return false;
    });
  }

  if (matches.length === 0) {
    matches = [...partners];
  }

  // 5. Ranking: Mais Barato vs Melhor Escolha
  const sortedByPrice = [...matches].sort((a, b) => a.priceAOA - b.priceAOA);
  const cheapest = sortedByPrice[0];

  const scoredMatches = [...matches].map(p => {
    const maxPrice = Math.max(...matches.map(m => m.priceAOA), 1);
    const minPrice = Math.min(...matches.map(m => m.priceAOA), 1);
    const priceNorm = maxPrice === minPrice ? 0.5 : (p.priceAOA - minPrice) / (maxPrice - minPrice);

    const ratingScore = (p.rating / 5.0) * 55;
    const valueScore = (1 - priceNorm) * 35;
    const verifiedScore = p.verified ? 10 : 0;
    const featuredScore = p.featured ? 5 : 0;

    return { partner: p, score: ratingScore + valueScore + verifiedScore + featuredScore };
  });

  scoredMatches.sort((a, b) => b.score - a.score);
  const bestChoice = scoredMatches[0]?.partner || cheapest;

  const maxPriceOption = sortedByPrice[sortedByPrice.length - 1];
  const savingsAOA = Math.max(0, (bestChoice.id !== cheapest.id ? bestChoice.priceAOA : maxPriceOption.priceAOA) - cheapest.priceAOA);

  return {
    query,
    detected: {
      location: detectedLocation ? detectedLocation.label : null,
      category: detectedCategory ? detectedCategory.label : null,
      budgetAOA: detectedBudgetAOA,
    },
    bestChoice,
    cheapest,
    matches,
    sortedByPrice,
    savingsAOA,
  };
}
