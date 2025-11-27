export enum Channel {
  SMO = 'Social Media Optimization',
  MetaAds = 'Meta Ads (FB/Insta)',
  GoogleAds = 'Google Ads',
  EmailMarketing = 'Email Marketing',
  Ecommerce = 'Ecommerce (Amazon/Flipkart)'
}

export enum CampaignStatus {
  Draft = 'Draft',
  Active = 'Active',
  Paused = 'Paused',
  Completed = 'Completed'
}

export interface Campaign {
  id: string;
  name: string;
  brand: string; // New field for the selected Indian brand
  channel: Channel;
  budget: number;
  dailySpend: number;
  targetAudience: string;
  adCopy: string;
  status: CampaignStatus;
  startDate: number; // Day number
  duration: number; // Days
  qualityScore: number; // 0.5 to 1.5 multiplier based on AI assessment
  
  // Performance Metrics
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
}

export interface DailyLog {
  day: number;
  campaignId: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
}

export interface AppState {
  currentDay: number;
  totalBudget: number;
  balance: number;
  campaigns: Campaign[];
  logs: DailyLog[];
}