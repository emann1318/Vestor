import React, { useState, useEffect } from 'react';
import { fetchFinancialProducts } from '../services/dataService';
import ProductCard from '../components/ProductCard';
import FilterPanel from '../components/FilterPanel';
import { Search, SlidersHorizontal } from 'lucide-react';

export default function ProductListing() {
  const [allProducts, setAllProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    risk: [],
    category: [],
    liquidity: 'all',
    horizon: 'all',
    minReturn: 0,
    maxInvestment: 1000000
  });

  useEffect(() => {
    async function load() {
      const data = await fetchFinancialProducts();
      setAllProducts(data);
      setFiltered(data);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    let result = [...allProducts];

    // Search
    if (searchTerm) {
      result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    // Category
    if (filters.category.length > 0) {
      result = result.filter(p => filters.category.includes(p.category));
    }

    // Risk
    if (filters.risk.length > 0) {
      result = result.filter(p => filters.risk.includes(p.riskLevel));
    }

    // Liquidity
    if (filters.liquidity !== 'all') {
      result = result.filter(p => p.liquidity === filters.liquidity);
    }

    // Horizon
    if (filters.horizon !== 'all') {
      result = result.filter(p => p.timeHorizon === filters.horizon);
    }

    // Return
    if (filters.minReturn > 0) {
      result = result.filter(p => p.expectedReturn >= filters.minReturn);
    }

    // Affordability
    result = result.filter(p => p.minInvestment <= filters.maxInvestment);

    setFiltered(result);
  }, [filters, allProducts, searchTerm]);

  const handleFilterChange = (type, value) => {
    if (type === 'all') {
      setFilters(value);
    } else {
      setFilters(prev => ({ ...prev, [type]: value }));
    }
  };

  return (
    <div className="listing-container space-y-8">
      <header className="listing-header flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-2xl font-black text-vestor-text tracking-tight uppercase shadow-none">Investment Assets</h1>
          <p className="text-xs text-vestor-secondary font-medium italic">Comprehensive market data for Pakistan.</p>
        </div>
        
        <div className="search-wrapper relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search market..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input w-full p-2.5 pl-9 text-xs font-medium"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
        <aside className="w-full">
          <FilterPanel 
            filters={filters} 
            onFilterChange={handleFilterChange} 
            productCount={filtered.length}
          />
        </aside>

        <main className="listing-main flex-grow">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton-card bg-gray-50 h-64 border rounded" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="no-products card-flair py-20 text-center">
               <h3 className="text-lg font-bold mb-2">No instruments matching filters</h3>
               <p className="text-xs text-vestor-secondary font-medium max-w-xs mx-auto mb-6 italic">
                 The current market scenario for these parameters is unavailable.
               </p>
               <button 
                 onClick={() => handleFilterChange('all', {
                    risk: [],
                    category: [],
                    liquidity: 'all',
                    horizon: 'all',
                    minReturn: 0,
                    maxInvestment: 1000000
                 })}
                 className="btn-flair-outline"
               >
                 Clear Market Filters
               </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {filtered.map(product => (
                 <div key={product.id} className="animate-slide-up">
                    <ProductCard product={product} />
                 </div>
               ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
