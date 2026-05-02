import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UserProfileContext } from '../context/UserProfileContext';
import { fetchFinancialProducts } from '../services/dataService';
import ProductCard from '../components/ProductCard';
import FilterPanel from '../components/FilterPanel';
import { Sparkles, ArrowRight, UserCircle, Settings, Search } from 'lucide-react';

export default function Recommendations() {
  const { profile, getRecommendations, isProfileComplete } = useContext(UserProfileContext);
  const [baseRecommendations, setBaseRecommendations] = useState([]);
  const [filteredRecs, setFilteredRecs] = useState([]);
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
      const all = await fetchFinancialProducts();
      if (isProfileComplete()) {
        const recs = getRecommendations(all);
        setBaseRecommendations(recs);
        setFilteredRecs(recs);
        
        // Update budget filter to match profile capacity
        setFilters(prev => ({ ...prev, maxInvestment: parseInt(profile.monthlyCapacity) || 1000000 }));
      }
      setLoading(false);
    }
    load();
  }, [profile]);

  useEffect(() => {
    let result = [...baseRecommendations];

    if (searchTerm) {
      result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (filters.category.length > 0) {
      result = result.filter(p => filters.category.includes(p.category));
    }
    if (filters.risk.length > 0) {
      result = result.filter(p => filters.risk.includes(p.riskLevel));
    }
    if (filters.liquidity !== 'all') {
      result = result.filter(p => p.liquidity === filters.liquidity);
    }
    if (filters.horizon !== 'all') {
      result = result.filter(p => p.timeHorizon === filters.horizon);
    }
    if (filters.minReturn > 0) {
      result = result.filter(p => p.expectedReturn >= filters.minReturn);
    }
    result = result.filter(p => p.minInvestment <= filters.maxInvestment);

    setFilteredRecs(result);
  }, [filters, baseRecommendations, searchTerm]);

  const handleFilterChange = (type, value) => {
    if (type === 'all') {
      setFilters(value);
    } else {
      setFilters(prev => ({ ...prev, [type]: value }));
    }
  };

  if (!isProfileComplete()) {
    return (
      <div className="incomplete-profile max-w-4xl mx-auto py-20 text-center space-y-8 card-flair p-12">
        <div className="warning-icon-box bg-yellow-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto border-4 border-yellow-100">
          <UserCircle className="w-10 h-10 text-yellow-500" />
        </div>
        <div className="warning-text space-y-4">
           <h1 className="text-4xl font-black tracking-tight leading-tight">Your Advisor is Ready. Are you?</h1>
           <p className="text-gray-500 font-medium max-w-md mx-auto text-lg leading-relaxed">
             We need a few details about your financial goals and risk tolerance in Pakistan to find your perfect asset match.
           </p>
        </div>
        <Link 
          to="/profile"
          className="btn-flair inline-flex gap-3 mx-auto px-10 py-4"
        >
          <Settings className="w-6 h-6" />
          Setup My Profile
          <ArrowRight className="w-6 h-6" />
        </Link>
      </div>
    );
  }

  return (
    <div className="recommendations-container space-y-12 pb-20">
      <header className="recommendations-header flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-6">
        <div className="flex-grow">
          <div className="analysis-engine-tag flex items-center gap-2 mb-2">
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-vestor-green">Market Analysis Engine</span>
          </div>
          <h1 className="text-2xl font-black text-vestor-text tracking-tight uppercase">Tailored Recommendations</h1>
          <p className="text-xs text-vestor-secondary font-medium">
            Personalized selection for <span className="text-vestor-text font-bold">{profile.riskTolerance}</span> investors with budget <span className="text-vestor-text font-bold">Rs. {(parseInt(profile.monthlyCapacity) || 0).toLocaleString()}</span>.
          </p>
        </div>

        <div className="search-wrapper relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search within recommendations..."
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
            productCount={filteredRecs.length}
          />
        </aside>

        <main className="recommendations-main flex-grow space-y-10">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {[1,2,3].map(i => <div key={i} className="skeleton-card bg-gray-50 h-64 border rounded" />)}
            </div>
          ) : filteredRecs.length === 0 ? (
            <div className="no-recommendations card-flair py-20 text-center space-y-4">
               <h2 className="text-lg font-black uppercase">Zero Matches in this Segment</h2>
               <p className="text-xs text-vestor-secondary font-medium italic">Adjust your filters or profile risk classification to re-evaluate potential investments.</p>
               <button 
                 onClick={() => handleFilterChange('all', {
                    risk: [],
                    category: [],
                    liquidity: 'all',
                    horizon: 'all',
                    minReturn: 0,
                    maxInvestment: parseInt(profile.monthlyCapacity) || 1000000
                 })}
                 className="btn-flair-outline"
               >
                 Reset Local Filters
               </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {filteredRecs.map(product => (
                 <div key={product.id} className="animate-slide-up">
                    <ProductCard product={product} />
                 </div>
               ))}
            </div>
          )}

          {baseRecommendations.length > 0 && (
             <div className="expert-banner card-flair bg-gray-900 border-none relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 p-10 mt-12">
                <div className="relative z-10 max-w-lg">
                   <h3 className="banner-title text-xl text-white font-black mb-4 tracking-tight uppercase">Expert Consultation</h3>
                   <p className="banner-text text-gray-400 text-xs font-medium leading-relaxed italic">
                     "Our transformation engine is robust, but the Pakistani market is dynamic. We recommend professional verification for large-scale allocations."
                   </p>
                </div>
                <button className="white-btn px-8 py-3 rounded text-gray-900 font-bold text-xs uppercase tracking-widest">
                  Engage Analyst
                </button>
             </div>
          )}
        </main>
      </div>
    </div>
  );
}
