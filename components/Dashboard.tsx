import React from 'react';
import { TrendingUp, Users, Wallet, MousePointer2, ArrowUpRight, ArrowDownRight, IndianRupee } from 'lucide-react';
import { Campaign, DailyLog } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';

interface DashboardProps {
  campaigns: Campaign[];
  logs: DailyLog[];
  day: number;
}

const StatCard = ({ title, value, subtext, icon: Icon, trend, trendValue }: any) => (
  <div className="bg-white p-6 rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-100 transition-all hover:-translate-y-1 hover:shadow-lg group">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3.5 rounded-xl ${trend === 'up' ? 'bg-emerald-50 text-[#059669]' : 'bg-blue-50 text-[#1e3a8a]'} group-hover:scale-110 transition-transform duration-300`}>
        <Icon className="w-6 h-6" />
      </div>
      {trendValue && (
        <div className={`flex items-center text-xs font-bold px-2.5 py-1 rounded-full ${trend === 'up' ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50'}`}>
           {trend === 'up' ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
           {trendValue}
        </div>
      )}
    </div>
    <div>
      <p className="text-sm font-semibold text-slate-500 mb-1 tracking-wide">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{value}</h3>
      {subtext && <p className="text-xs text-slate-400 mt-2 font-medium">{subtext}</p>}
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ campaigns, logs, day }) => {
  // Aggregate data
  const totalSpend = logs.reduce((acc, log) => acc + log.spend, 0);
  const totalRevenue = logs.reduce((acc, log) => acc + log.revenue, 0);
  const totalImpressions = logs.reduce((acc, log) => acc + log.impressions, 0);
  const totalClicks = logs.reduce((acc, log) => acc + log.clicks, 0);
  
  const roi = totalSpend > 0 ? ((totalRevenue - totalSpend) / totalSpend) * 100 : 0;
  const ctr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

  // Prepare chart data (last 7 recorded days)
  const recentDays = Array.from({ length: 7 }, (_, i) => day - 6 + i).filter(d => d > 0);
  const chartData = recentDays.map(d => {
    const dayLogs = logs.filter(l => l.day === d);
    return {
      day: `Day ${d}`,
      spend: dayLogs.reduce((acc, l) => acc + l.spend, 0),
      revenue: dayLogs.reduce((acc, l) => acc + l.revenue, 0)
    };
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#1e3a8a] tracking-tight">Executive Dashboard</h1>
          <p className="text-slate-500 mt-1">Real-time performance metrics for Indian Market Strategy.</p>
        </div>
        <div className="bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm text-sm text-slate-600 font-medium flex items-center space-x-2">
           <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
           <span>Market Status: <span className="text-[#1e3a8a] font-bold">Active (IN)</span></span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          subtext={`Net Profit: ₹${(totalRevenue - totalSpend).toLocaleString('en-IN')}`}
          icon={Wallet} 
          trend={roi >= 0 ? 'up' : 'down'}
          trendValue={`${roi.toFixed(1)}% ROI`}
        />
        <StatCard 
          title="Ad Spend" 
          value={`₹${totalSpend.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
          subtext={`${campaigns.filter(c => c.status === 'Active').length} Active Campaigns`}
          icon={IndianRupee} 
          trend="up"
        />
        <StatCard 
          title="Total Impressions" 
          value={totalImpressions.toLocaleString('en-IN')}
          subtext="Brand Reach"
          icon={Users} 
          trend="up"
        />
        <StatCard 
          title="Click Through Rate" 
          value={`${ctr.toFixed(2)}%`}
          subtext={`${totalClicks.toLocaleString('en-IN')} Clicks`}
          icon={MousePointer2} 
          trend={ctr > 2 ? 'up' : 'down'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-100 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-900 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-[#1e3a8a]" />
              Revenue vs Spend Trend
            </h3>
            <div className="flex items-center space-x-3 text-xs font-medium">
               <span className="flex items-center text-slate-500"><span className="w-2 h-2 rounded-full bg-emerald-500 mr-1"></span>Revenue</span>
               <span className="flex items-center text-slate-500"><span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span>Spend</span>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} tickFormatter={(value) => `₹${value/1000}k`} />
                <Tooltip 
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, '']}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="spend" name="Spend" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorSpend)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-slate-100 flex flex-col">
           <h3 className="text-lg font-bold text-slate-900 mb-6">Top Performing Brands</h3>
           <div className="flex-1 overflow-auto pr-2 space-y-4">
             {campaigns.filter(c => c.status === 'Active').length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                   <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-2">
                     <TrendingUp size={20} />
                   </div>
                   <p className="text-sm">No active campaigns.</p>
                </div>
             )}
             {campaigns
                .filter(c => c.status === 'Active')
                .sort((a, b) => b.revenue - a.revenue)
                .slice(0, 5)
                .map(campaign => (
               <div key={campaign.id} className="group p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-default">
                 <div className="flex justify-between items-start mb-2">
                    <div>
                       <span className="text-[10px] uppercase tracking-wider font-bold text-[#1e3a8a] bg-blue-50 px-2 py-0.5 rounded-full mb-1 inline-block border border-blue-100">{campaign.brand}</span>
                       <h4 className="font-semibold text-slate-900 text-sm">{campaign.name}</h4>
                    </div>
                    <div className="text-right">
                       <p className="text-xs font-semibold text-emerald-600">+₹{campaign.revenue.toLocaleString('en-IN')}</p>
                    </div>
                 </div>
                 <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{campaign.channel}</span>
                    <span className="font-mono">ROI: {campaign.revenue > 0 ? (((campaign.revenue - (campaign.dailySpend * (day - campaign.startDate + 1))) / (campaign.dailySpend * (day - campaign.startDate + 1))) * 100).toFixed(0) : 0}%</span>
                 </div>
               </div>
             ))}
           </div>
           <button className="mt-4 w-full py-2.5 text-sm text-[#1e3a8a] font-semibold hover:bg-blue-50 rounded-lg transition-colors border border-transparent hover:border-blue-100">
             View All Campaigns
           </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;