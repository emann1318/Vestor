import React, { useState, useContext, useEffect } from 'react';
import { UserProfileContext } from '../context/UserProfileContext';
import { Save, User, MapPin, Briefcase, Clock, Coins, Filter, CheckCircle2 } from 'lucide-react';

export default function Profile() {
  const { profile, updateProfile } = useContext(UserProfileContext);
  const [formData, setFormData] = useState({
    riskTolerance: '',
    investmentHorizon: '',
    monthlyCapacity: '',
    liquidityPreference: '',
    investmentGoal: ''
  });
  const [saved, setSaved] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const validate = () => {
    const newErrors = {};
    if (!formData.riskTolerance) newErrors.riskTolerance = "Please select your risk tolerance";
    if (!formData.investmentHorizon) newErrors.investmentHorizon = "Select your planned horizon";
    if (!formData.monthlyCapacity || formData.monthlyCapacity < 1000) newErrors.monthlyCapacity = "Capacity must be at least Rs. 1,000";
    if (!formData.liquidityPreference) newErrors.liquidityPreference = "Select a liquidity preference";
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    updateProfile(formData);
    setSaved(true);
    setErrors({});
    setTimeout(() => setSaved(false), 3000);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const n = { ...prev };
        delete n[field];
        return n;
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <header className="border-b border-gray-100 pb-6">
        <h1 className="text-2xl font-black text-vestor-text tracking-tight uppercase">User Financial Profile</h1>
        <p className="text-xs text-vestor-secondary font-medium italic">Focused on Pakistan Market Data. Mandatory for recommendations.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">
        <aside className="space-y-6">
           <div className="card-flair text-center">
              <div className="profile-icon profile-avatar mx-auto mb-4 text-2xl">👤</div>
              <div className="font-bold text-base">{formData.monthlyCapacity ? 'Active Profile' : 'New Profile'}</div>
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest italic">{formData.monthlyCapacity ? `Budget: Rs. ${parseInt(formData.monthlyCapacity).toLocaleString()}` : 'Not Set'}</div>
           </div>
           
           <div className="card-flair">
             <h2 className="section-title text-sm font-black mb-3">System Connectivity</h2>
             <div className={`sync-badge text-[10px] font-black px-3 py-2 rounded text-center border ${profile ? 'synced' : 'action-required'}`}>
                {profile ? 'PROFILE SYNCED ✓' : 'ACTION REQUIRED: SETUP PROFILE'}
             </div>
             {!profile && (
               <p className="text-[10px] text-vestor-secondary mt-2 italic text-center">
                 Personalization is inactive until you save your details.
               </p>
             )}
           </div>
        </aside>

        <form onSubmit={handleSubmit} className="profile-form card-flair p-8 space-y-10">
          {/* Section 1: Risk & Horizon */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="field-group space-y-4">
               <label className="input-label text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                 Risk Classification
               </label>
               <div className="radio-options space-y-1.5">
                 {['conservative', 'moderate', 'aggressive'].map(val => (
                   <label key={val} className={`radio-label flex items-center p-3 border rounded cursor-pointer transition-all ${formData.riskTolerance === val ? 'selected' : ''}`}>
                      <input 
                        type="radio" 
                        name="risk" 
                        checked={formData.riskTolerance === val}
                        onChange={() => handleChange('riskTolerance', val)}
                        className="radio-bullet w-3.5 h-3.5"
                      />
                      <span className="ml-3 text-xs font-bold text-gray-700 capitalize">{val} Profile</span>
                   </label>
                 ))}
               </div>
               {errors.riskTolerance && <p className="error-text text-red-700 text-[10px] font-bold">{errors.riskTolerance}</p>}
            </div>

            <div className="field-group space-y-4">
               <label className="input-label text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                 Investment Tenure
               </label>
               <div className="radio-options space-y-1.5">
                 {['short', 'medium', 'long'].map(val => (
                   <label key={val} className={`radio-label flex items-center p-3 border rounded cursor-pointer transition-all ${formData.investmentHorizon === val ? 'selected' : ''}`}>
                      <input 
                        type="radio" 
                        name="horizon" 
                        checked={formData.investmentHorizon === val}
                        onChange={() => handleChange('investmentHorizon', val)}
                        className="radio-bullet w-3.5 h-3.5"
                      />
                      <span className="ml-3 text-xs font-bold text-gray-700 capitalize">{val} Term</span>
                   </label>
                 ))}
               </div>
               {errors.investmentHorizon && <p className="error-text text-red-700 text-[10px] font-bold">{errors.investmentHorizon}</p>}
            </div>
          </div>

          {/* Section 2: Capacity & Liquidity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
             <div className="field-group space-y-4">
                <label className="input-label text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                 Allocated Capital (PKR)
               </label>
               <div className="relative">
                 <span className="input-prefix absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">Rs.</span>
                 <input 
                   type="number"
                   value={formData.monthlyCapacity}
                   onChange={(e) => handleChange('monthlyCapacity', e.target.value)}
                   className="form-input w-full p-2.5 pl-9 text-sm font-bold text-gray-700 focus:border-vestor-green outline-none"
                 />
               </div>
               {errors.monthlyCapacity && <p className="error-text text-red-700 text-[10px] font-bold">{errors.monthlyCapacity}</p>}
             </div>

             <div className="field-group space-y-4">
                <label className="input-label text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                  Primary Investment Goal
                </label>
                <select 
                  value={formData.investmentGoal}
                  onChange={(e) => handleChange('investmentGoal', e.target.value)}
                  className="form-select w-full p-2.5 text-sm font-bold text-gray-700 focus:border-vestor-green outline-none appearance-none"
                >
                   <option value="">Define your goal...</option>
                   <option value="wealth">Wealth Multiplier</option>
                   <option value="retirement">Retirement Security</option>
                   <option value="emergency">Emergency Fund</option>
                   <option value="education">Education Planning</option>
                </select>
             </div>

             <div className="field-group space-y-4">
               <label className="input-label text-[10px] font-black text-gray-400 uppercase tracking-widest block">
                 Asset Liquidity
               </label>
               <select 
                 value={formData.liquidityPreference}
                 onChange={(e) => handleChange('liquidityPreference', e.target.value)}
                 className="form-select w-full p-2.5 text-sm font-bold text-gray-700 focus:border-vestor-green outline-none appearance-none"
               >
                  <option value="">Choose preference...</option>
                  <option value="easy">Easy (On-demand)</option>
                  <option value="moderate">Moderate (Standard)</option>
                  <option value="locked">Locked (Fixed Term)</option>
               </select>
               {errors.liquidityPreference && <p className="error-text text-red-700 text-[10px] font-bold">{errors.liquidityPreference}</p>}
             </div>
          </div>

          <div className="form-footer pt-6 border-t flex items-center justify-between">
              <div className={`sync-status flex items-center text-vestor-green font-bold text-xs transition-opacity duration-500 ${saved ? 'opacity-100' : 'opacity-0'}`}>
                Settings Synchronized ✓
              </div>
              
              <button 
                type="submit"
                className="btn-flair px-10"
              >
                Save My Profile
              </button>
          </div>
        </form>
      </div>
    </div>
  );
}
