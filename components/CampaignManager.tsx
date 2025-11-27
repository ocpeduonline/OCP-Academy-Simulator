import React, { useState } from 'react';
import { Plus, Wand2, Play, Pause, Trash2, Tag, Target, Megaphone } from 'lucide-react';
import { Campaign, Channel, CampaignStatus } from '../types';
import { generateAdCopy, evaluateCampaignQuality } from '../services/geminiService';

interface CampaignManagerProps {
  campaigns: Campaign[];
  addCampaign: (campaign: Campaign) => void;
  updateCampaignStatus: (id: string, status: CampaignStatus) => void;
  deleteCampaign: (id: string) => void;
  currentDay: number;
}

const INDIAN_BRANDS = [
  "Nykaa", "Zomato", "Boat Lifestyle", "Lenskart", "Mamaearth", 
  "Ola Electric", "PhysicsWallah", "FabIndia", "Cult.fit", "Tata Cliq"
];

const CampaignManager: React.FC<CampaignManagerProps> = ({ 
  campaigns, 
  addCampaign, 
  updateCampaignStatus, 
  deleteCampaign,
  currentDay
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [brand, setBrand] = useState(INDIAN_BRANDS[0]);
  const [channel, setChannel] = useState<Channel>(Channel.SMO);
  const [targetAudience, setTargetAudience] = useState('');
  const [adCopy, setAdCopy] = useState('');
  const [budget, setBudget] = useState(50000);
  const [dailySpend, setDailySpend] = useState(5000);

  const handleGenerateCopy = async () => {
    if (!name || !targetAudience) return alert("Please enter a campaign name and target audience first.");
    setLoadingAI(true);
    const copy = await generateAdCopy(name, brand, targetAudience, channel);
    setAdCopy(copy);
    setLoadingAI(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingAI(true);
    
    // Evaluate quality before creating
    const evaluation = await evaluateCampaignQuality({ channel, targetAudience, adCopy, brand });
    
    const newCampaign: Campaign = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      brand,
      channel,
      targetAudience,
      adCopy,
      budget,
      dailySpend,
      status: CampaignStatus.Active,
      startDate: currentDay,
      duration: Math.ceil(budget / dailySpend),
      qualityScore: evaluation.score,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      revenue: 0
    };

    addCampaign(newCampaign);
    setLoadingAI(false);
    setIsCreating(false);
    resetForm();
    
    if (evaluation.score < 1.0) {
      alert(`Campaign Created! Note: AI rated this strategy ${evaluation.score.toFixed(1)}/1.5. Reason: ${evaluation.reason}`);
    }
  };

  const resetForm = () => {
    setName('');
    setBrand(INDIAN_BRANDS[0]);
    setChannel(Channel.SMO);
    setTargetAudience('');
    setAdCopy('');
    setBudget(50000);
    setDailySpend(5000);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Campaign Center</h1>
           <p className="text-slate-500 mt-1">Manage your multi-channel digital strategy.</p>
        </div>
        {!isCreating && (
          <button 
            onClick={() => setIsCreating(true)}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium transition-all shadow-lg shadow-indigo-200"
          >
            <Plus size={18} />
            <span>New Campaign</span>
          </button>
        )}
      </div>

      {isCreating && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 animate-in slide-in-from-top-4 duration-300">
           <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100">
             <div>
                <h2 className="text-xl font-bold text-slate-900">Create New Campaign</h2>
                <p className="text-sm text-slate-500">Configure your targeting and budget for the Indian market.</p>
             </div>
             <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-colors">
               <span className="sr-only">Close</span>
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
             </button>
           </div>
           
           <form onSubmit={handleCreate} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
                    <Target size={16} className="mr-2 text-indigo-500" />
                    Select Brand
                  </label>
                  <select value={brand} onChange={e => setBrand(e.target.value)} className="w-full border border-slate-200 bg-slate-50 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
                    {INDIAN_BRANDS.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Campaign Name (Product/Offer)</label>
                  <input required type="text" value={name} onChange={e => setName(e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="e.g. Diwali Sale, Summer Collection" />
                </div>
                
                <div>
                  <label className="flex items-center text-sm font-semibold text-slate-700 mb-2">
                    <Megaphone size={16} className="mr-2 text-indigo-500" />
                    Marketing Channel
                  </label>
                  <select value={channel} onChange={e => setChannel(e.target.value as Channel)} className="w-full border border-slate-200 bg-slate-50 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all">
                    {Object.values(Channel).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Target Audience</label>
                  <input required type="text" value={targetAudience} onChange={e => setTargetAudience(e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="e.g. Gen Z in Metro Cities, Working Professionals" />
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                   <div className="flex justify-between items-center mb-3">
                      <label className="block text-sm font-semibold text-slate-700">Ad Creative (Copy)</label>
                      <button 
                        type="button" 
                        onClick={handleGenerateCopy}
                        disabled={loadingAI || !name || !targetAudience}
                        className="text-xs flex items-center space-x-1.5 text-white bg-gradient-to-r from-purple-500 to-indigo-500 px-3 py-1.5 rounded-full font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                      >
                        <Wand2 size={12} />
                        <span>{loadingAI ? 'Generating...' : 'Auto-Write with AI'}</span>
                      </button>
                   </div>
                   <textarea required value={adCopy} onChange={e => setAdCopy(e.target.value)} className="w-full h-32 border border-slate-200 rounded-lg px-4 py-3 outline-none resize-none focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="Enter your ad copy here..." />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Total Budget (₹)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400">₹</span>
                      <input type="number" min="1000" value={budget} onChange={e => setBudget(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg pl-8 pr-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Daily Limit (₹)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-3 text-slate-400">₹</span>
                      <input type="number" min="500" max={budget} value={dailySpend} onChange={e => setDailySpend(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg pl-8 pr-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2 pt-6 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-6 py-3 rounded-xl text-slate-600 font-medium hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loadingAI}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all disabled:opacity-50 flex items-center space-x-2 shadow-lg shadow-indigo-200 transform active:scale-95"
                >
                   {loadingAI ? (
                     <><span>Optimizing...</span></>
                   ) : (
                     <><span>Launch Campaign</span><Play size={18} /></>
                   )}
                </button>
              </div>
           </form>
        </div>
      )}

      {/* Campaign List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Campaign Details</th>
                <th className="px-6 py-5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                <th className="px-6 py-5 font-semibold text-slate-600 text-xs uppercase tracking-wider">Metrics (India)</th>
                <th className="px-6 py-5 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {campaigns.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center text-slate-400">
                    <Megaphone className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>No active campaigns. Start by creating your first strategy above!</p>
                  </td>
                </tr>
              ) : (
                campaigns.map((c) => (
                  <tr key={c.id} className="group hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                          {c.brand.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{c.name}</p>
                          <div className="flex items-center space-x-2 text-xs text-slate-500 mt-0.5">
                            <span className="font-medium text-indigo-600">{c.brand}</span>
                            <span>•</span>
                            <span>{c.channel}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`
                        inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border
                        ${c.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : ''}
                        ${c.status === 'Paused' ? 'bg-amber-50 text-amber-700 border-amber-100' : ''}
                        ${c.status === 'Completed' ? 'bg-slate-100 text-slate-600 border-slate-200' : ''}
                      `}>
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${c.status === 'Active' ? 'bg-emerald-500' : c.status === 'Paused' ? 'bg-amber-500' : 'bg-slate-400'}`}></span>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                       <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                          <div className="text-xs text-slate-500">Clicks: <span className="font-semibold text-slate-900">{c.clicks.toLocaleString('en-IN')}</span></div>
                          <div className="text-xs text-slate-500">Conv: <span className="font-semibold text-slate-900">{c.conversions.toLocaleString('en-IN')}</span></div>
                          <div className="text-xs text-slate-500 col-span-2 mt-1">
                            ROI: <span className={`font-mono font-bold ${c.revenue > (c.dailySpend * (currentDay - c.startDate + 1)) ? 'text-emerald-600' : 'text-slate-600'}`}>
                              {c.clicks > 0 ? (((c.revenue - (c.dailySpend * Math.min(c.duration, Math.max(1, currentDay - c.startDate)))) / (c.dailySpend * Math.min(c.duration, Math.max(1, currentDay - c.startDate)))) * 100).toFixed(0) : 0}%
                            </span>
                          </div>
                       </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {c.status === 'Active' && (
                          <button onClick={() => updateCampaignStatus(c.id, CampaignStatus.Paused)} className="text-amber-600 hover:bg-amber-50 p-2 rounded-lg transition-colors" title="Pause">
                            <Pause size={18} />
                          </button>
                        )}
                        {c.status === 'Paused' && (
                          <button onClick={() => updateCampaignStatus(c.id, CampaignStatus.Active)} className="text-emerald-600 hover:bg-emerald-50 p-2 rounded-lg transition-colors" title="Resume">
                            <Play size={18} />
                          </button>
                        )}
                        <button onClick={() => deleteCampaign(c.id)} className="text-red-400 hover:bg-red-50 hover:text-red-600 p-2 rounded-lg transition-colors" title="Delete">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CampaignManager;