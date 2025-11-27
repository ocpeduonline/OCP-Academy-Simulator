import React, { useState } from 'react';
import { Campaign } from '../types';
import { getStrategicAdvice } from '../services/geminiService';
import { MessageSquare, Bot, Loader2, Sparkles } from 'lucide-react';

interface AITutorProps {
  campaigns: Campaign[];
}

const AITutor: React.FC<AITutorProps> = ({ campaigns }) => {
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");
  const [advice, setAdvice] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const activeCampaigns = campaigns.filter(c => c.status !== 'Draft');

  const handleGetAdvice = async () => {
    if (!selectedCampaignId) return;
    
    const campaign = campaigns.find(c => c.id === selectedCampaignId);
    if (!campaign) return;

    setLoading(true);
    setAdvice("");

    // Calculate basic metrics for the prompt
    const roi = campaign.revenue > 0 ? campaign.revenue / (campaign.budget || 1) : 0; 
    const ctr = campaign.impressions > 0 ? campaign.clicks / campaign.impressions : 0;
    const cvr = campaign.clicks > 0 ? campaign.conversions / campaign.clicks : 0;

    const result = await getStrategicAdvice({ roi, ctr, cvr }, campaign.name, campaign.channel);
    setAdvice(result);
    setLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-4 py-8">
        <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl mb-2 shadow-lg shadow-indigo-200">
           <Bot className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight">AI Strategy Consultant</h1>
        <p className="text-slate-500 max-w-xl mx-auto text-lg">
          Leverage advanced AI to analyze your Indian market campaigns and receive actionable optimization strategies.
        </p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100">
         <div className="flex flex-col md:flex-row gap-6 items-end">
            <div className="flex-1 w-full">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Select Active Campaign</label>
              <select 
                value={selectedCampaignId} 
                onChange={(e) => setSelectedCampaignId(e.target.value)}
                className="w-full p-4 border border-slate-200 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-slate-700"
              >
                <option value="">-- Choose a Campaign to Analyze --</option>
                {activeCampaigns.map(c => (
                  <option key={c.id} value={c.id}>{c.brand} - {c.name} ({c.channel})</option>
                ))}
              </select>
            </div>
            <button
              onClick={handleGetAdvice}
              disabled={!selectedCampaignId || loading}
              className="w-full md:w-auto px-8 py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-black transition-all disabled:opacity-50 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl transform active:scale-95"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} className="text-yellow-400" />}
              <span>Generate Insights</span>
            </button>
         </div>

         {advice && (
           <div className="mt-10 animate-in slide-in-from-bottom-4 duration-500">
             <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-2xl p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Bot size={120} />
                </div>
                <h3 className="font-bold text-indigo-900 mb-6 flex items-center text-xl relative z-10">
                   <MessageSquare className="w-6 h-6 mr-3 text-indigo-600" /> 
                   Strategic Recommendations
                </h3>
                <div className="prose prose-indigo text-indigo-900 leading-relaxed whitespace-pre-line relative z-10 font-medium">
                  {advice}
                </div>
             </div>
           </div>
         )}

         {!advice && !loading && (
           <div className="mt-16 text-center text-slate-400 pb-8">
              <p>Select a campaign above to unlock AI-powered growth strategies.</p>
           </div>
         )}
      </div>
    </div>
  );
};

export default AITutor;