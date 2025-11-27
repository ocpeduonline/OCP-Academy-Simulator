import React from 'react';
import { DailyLog, Campaign } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface AnalyticsViewProps {
  logs: DailyLog[];
  campaigns: Campaign[];
}

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ logs, campaigns }) => {
  // Aggregate data by day
  const dailyData = logs.reduce((acc: any[], log) => {
    const existing = acc.find(d => d.day === log.day);
    if (existing) {
      existing.impressions += log.impressions;
      existing.clicks += log.clicks;
      existing.conversions += log.conversions;
      existing.revenue += log.revenue;
      existing.spend += log.spend;
    } else {
      acc.push({
        day: log.day,
        name: `Day ${log.day}`,
        impressions: log.impressions,
        clicks: log.clicks,
        conversions: log.conversions,
        revenue: log.revenue,
        spend: log.spend
      });
    }
    return acc;
  }, []).sort((a, b) => a.day - b.day);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div>
           <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Performance Analytics</h1>
           <p className="text-slate-500 mt-1">Detailed breakdown of your campaign metrics.</p>
       </div>

       {dailyData.length === 0 ? (
         <div className="bg-white p-16 rounded-2xl text-center shadow-sm border border-slate-200">
            <div className="text-6xl mb-4">📊</div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No Data Yet</h3>
            <p className="text-slate-400">Launch a campaign and advance the day to see analytics.</p>
         </div>
       ) : (
         <>
           <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-bold text-slate-800 mb-6">Traffic & Conversion Trends</h2>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} 
                    />
                    <Legend />
                    <Area type="monotone" dataKey="clicks" name="Clicks" stroke="#3b82f6" fillOpacity={1} fill="url(#colorClicks)" />
                    <Area type="monotone" dataKey="conversions" name="Conversions" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorConv)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
           </div>

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-800 mb-6">Financial Performance</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={(val) => `₹${val/1000}k`} />
                      <Tooltip 
                        formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, '']}
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={3} dot={false} />
                      <Line type="monotone" dataKey="spend" name="Spend" stroke="#ef4444" strokeWidth={3} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-lg font-bold text-slate-800 mb-6">Ad Efficiency (CTR %)</h2>
                <div className="h-72">
                   <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyData.map(d => ({ ...d, ctr: d.impressions ? (d.clicks/d.impressions)*100 : 0 }))}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                      <Tooltip 
                        formatter={(value: number) => [`${value.toFixed(2)}%`, 'CTR']}
                        contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                      />
                      <Line type="monotone" dataKey="ctr" name="Click Through Rate" stroke="#f97316" strokeWidth={3} dot={{r: 4, fill: '#f97316'}} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
           </div>
         </>
       )}
    </div>
  );
};

export default AnalyticsView;