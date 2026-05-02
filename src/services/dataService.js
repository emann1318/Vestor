/**
 * dataService.js
 * Handles fetching financial products from an external API and transforming them.
 */


const API_URL = 'https://fakestoreapi.com/products';

const assignLiquidity = (category, riskLevel) => {
  if (category === 'savings') return 'easy';
  if (category === 'crypto') return 'easy';
  if (category === 'insurance') return 'locked';
  if (riskLevel === 'high') return 'moderate';
  return 'moderate';
};

const assignTimeHorizon = (riskLevel) => {
  if (riskLevel === 'high') return 'long';
  if (riskLevel === 'medium') return 'medium';
  return 'short';
};

function transformToFinancialProduct(apiProduct) {
  // Map categories to financial categories for Pakistan Market context
  const categoryMapping = {
    'electronics': 'investment', // Map to high-tech stocks/funds
    'jewelery': 'savings',      // Map to gold/savings
    "men's clothing": 'insurance', 
    "women's clothing": 'crypto'
  };

  const riskMapping = {
    'investment': 'medium',
    'savings': 'low',
    'insurance': 'low',
    'crypto': 'high'
  };

  const returnMapping = {
    'low': (id) => 8 + ((id * 0.1) % 4),    // 8-12% (Deterministic based on ID)
    'medium': (id) => 15 + ((id * 0.1) % 8), // 15-23%
    'high': (id) => 25 + ((id * 0.1) % 20)  // 25-45%
  };

  const category = categoryMapping[apiProduct.category] || 'investment';
  const riskLevel = riskMapping[category];

  // Logic for systematic names based on Pakistani Financial Entities
  const names = {
    'savings': ['National Savings Certificate', 'Meezan Bachat Account', 'HBL Savings Plan'],
    'investment': ['PSX Top 100 Index Fund', 'Alfalah Aggressive Fund', 'Corporate Bond Series A'],
    'insurance': ['EFU Life Protection', 'Jubilee Healthcare Plus', 'Allianz Takaful Plan'],
    'crypto': ['Bitcoin Digital Asset', 'Ethereum Tech Fund', 'Solana Growth Portfolio']
  };

  const randomName = names[category][apiProduct.id % names[category].length];

  const financialDescriptions = {
    'savings': 'Low-risk instrument backed by the Government of Pakistan. Ideal for capital preservation and steady monthly returns with minimum volatility.',
    'investment': 'Diversified portfolio focusing on top-performing equities in the KSE-100 index. Designed for capital appreciation over a medium-to-long term horizon.',
    'insurance': 'Comprehensive protection plan offering both life cover and a savings component. Tailored to provide financial security for your family in unforeseen events.',
    'crypto': 'High-volatility digital asset exposure. Targets significant capital growth through decentralized finance indices and leading blockchain protocols.'
  };

  return {
    id: apiProduct.id,
    name: randomName,
    originalCategory: apiProduct.category,
    category: category,
    description: financialDescriptions[category] || apiProduct.description,
    // PKR conversion (mock: 1 USD = 280 PKR, Scaling significantly for min investment)
    minInvestment: Math.round(apiProduct.price * 500), 
    riskLevel: riskLevel,
    expectedReturn: parseFloat(returnMapping[riskLevel](apiProduct.id).toFixed(2)),
    liquidity: assignLiquidity(category, riskLevel),
    timeHorizon: assignTimeHorizon(riskLevel),
    image: apiProduct.image
  };
}

export async function fetchFinancialProducts() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return data.map(transformToFinancialProduct);
  } catch (error) {
    console.error('Failed to fetch products:', error);
    return [];
  }
}
