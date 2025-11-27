import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import CampaignManager from './components/CampaignManager';
import AnalyticsView from './components/AnalyticsView';
import AITutor from './components/AITutor';
import { Campaign, AppState, DailyLog, CampaignStatus, Channel } from './types';

// Simulation Constants (Indian Market Context)
// CPM in INR (Cost Per Mille)
const BASE_CPM = {
  [Channel.SMO]: 50,  // Very cheap, mostly organic effort + boost
  [Channel.MetaAds]: 120, // Facebook/Insta ads
  [Channel.GoogleAds]: 450, // Search/Display is pricier
  [Channel.EmailMarketing]: 20, // Cheap per send
  [Channel.Ecommerce]: 300 // Amazon/Flipkart ads
};

const BASE_CTR = {
  [Channel.SMO]: 0.008, // 0.8% - Organic reach is tough
  [Channel.MetaAds]: 0.015, // 1.5%
  [Channel.GoogleAds]: 0.045, // 4.5% - High intent
  [Channel.EmailMarketing]: 0.025, // 2.5%
  [Channel.Ecommerce]: 0.035 // 3.5%
};

const BASE_CVR = { // Conversion Rate
  [Channel.SMO]: 0.01,
  [Channel.MetaAds]: 0.025,
  [Channel.GoogleAds]: 0.045,
  [Channel.EmailMarketing]: 0.03,
  [Channel.Ecommerce]: 0.06 // High conversion on marketplaces
};

// Avg revenue per conversion in INR (e.g. typical cart value)
const REVENUE_PER_CONVERSION = 1200; 

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSimulating, setIsSimulating] = useState(false);
  
  // App State - Start with ₹5 Lakhs
  const [state, setState] = useState<AppState>({
    currentDay: 1,
    totalBudget: 500000,
    balance: 500000,
    campaigns: [],
    logs: []
  });

  const addCampaign = (campaign: Campaign) => {
    setState(prev => ({
      ...prev,
      campaigns: [...prev.campaigns, campaign]
    }));
  };

  const updateCampaignStatus = (id: string, status: CampaignStatus) => {
    setState(prev => ({
      ...prev,
      campaigns: prev.campaigns.map(c => c.id === id ? { ...c, status } : c)
    }));
  };

  const deleteCampaign = (id: string) => {
     setState(prev => ({
       ...prev,
       campaigns: prev.campaigns.filter(c => c.id !== id)
     }));
  };

  const advanceDay = useCallback(() => {
    setIsSimulating(true);
    
    // Simulate slight delay for effect
    setTimeout(() => {
      setState(prev => {
        const newLogs: DailyLog[] = [];
        let dailyTotalSpend = 0;
        let dailyTotalRevenue = 0;

        const updatedCampaigns = prev.campaigns.map(campaign => {
          if (campaign.status !== CampaignStatus.Active) return campaign;
          
          // Check budget
          if (campaign.budget <= 0) {
             return { ...campaign, status: CampaignStatus.Completed };
          }

          // Simulation Logic
          const dailySpend = Math.min(campaign.dailySpend, campaign.budget, prev.balance - dailyTotalSpend);
          
          if (dailySpend <= 0) return campaign; // No budget left

          // Factors
          const qualityMultiplier = campaign.qualityScore; // 0.5 to 1.5
          const channelCpm = BASE_CPM[campaign.channel];
          
          // Calculate Metrics
          // Impressions = (Spend / CPM) * 1000 * Quality Bonus
          const impressions = Math.floor((dailySpend / channelCpm) * 1000);
          
          // Clicks = Impressions * CTR * Quality Multiplier
          const randomCtrVariation = 0.8 + Math.random() * 0.4; // +/- 20%
          const ctr = BASE_CTR[campaign.channel] * qualityMultiplier * randomCtrVariation;
          const clicks = Math.floor(impressions * ctr);

          // Conversions = Clicks * CVR
          const randomCvrVariation = 0.8 + Math.random() * 0.4;
          const cvr = BASE_CVR[campaign.channel] * qualityMultiplier * randomCvrVariation;
          const conversions = Math.floor(clicks * cvr);

          const revenue = conversions * REVENUE_PER_CONVERSION;

          dailyTotalSpend += dailySpend;
          dailyTotalRevenue += revenue;

          // Log
          newLogs.push({
            day: prev.currentDay,
            campaignId: campaign.id,
            impressions,
            clicks,
            conversions,
            spend: dailySpend,
            revenue
          });

          // Update Campaign Totals
          return {
            ...campaign,
            budget: campaign.budget - dailySpend, // Remaining budget for campaign
            impressions: campaign.impressions + impressions,
            clicks: campaign.clicks + clicks,
            conversions: campaign.conversions + conversions,
            revenue: campaign.revenue + revenue
          };
        });

        return {
          ...prev,
          currentDay: prev.currentDay + 1,
          balance: prev.balance - dailyTotalSpend + dailyTotalRevenue,
          campaigns: updatedCampaigns,
          logs: [...prev.logs, ...newLogs]
        };
      });
      setIsSimulating(false);
    }, 800);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard campaigns={state.campaigns} logs={state.logs} day={state.currentDay} />;
      case 'campaigns':
        return <CampaignManager 
          campaigns={state.campaigns} 
          addCampaign={addCampaign} 
          updateCampaignStatus={updateCampaignStatus} 
          deleteCampaign={deleteCampaign}
          currentDay={state.currentDay}
        />;
      case 'analytics':
        return <AnalyticsView logs={state.logs} campaigns={state.campaigns} />;
      case 'tutor':
        return <AITutor campaigns={state.campaigns} />;
      default:
        return <Dashboard campaigns={state.campaigns} logs={state.logs} day={state.currentDay} />;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      day={state.currentDay}
      balance={state.balance}
      advanceDay={advanceDay}
      isSimulating={isSimulating}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;