import React, { ReactNode } from 'react';
import { LayoutDashboard, Megaphone, BarChart3, GraduationCap, Menu, X, Calendar, ArrowRight, LogOut } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  day: number;
  balance: number;
  advanceDay: () => void;
  isSimulating: boolean;
}

const SidebarItem = ({ 
  icon: Icon, 
  label, 
  id, 
  activeTab, 
  onClick 
}: { 
  icon: any, 
  label: string, 
  id: string, 
  activeTab: string, 
  onClick: (id: string) => void 
}) => (
  <button
    onClick={() => onClick(id)}
    className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
      activeTab === id 
        ? 'bg-[#1e3a8a] text-white shadow-lg shadow-blue-900/20' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-[#1e3a8a]'
    }`}
  >
    <Icon size={20} className={`${activeTab === id ? 'text-white' : 'text-slate-400 group-hover:text-[#1e3a8a]'}`} />
    <span className="font-medium tracking-wide text-sm">{label}</span>
  </button>
);

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  activeTab, 
  setActiveTab,
  day,
  balance,
  advanceDay,
  isSimulating
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  
  // OCP Academy Logo Base64
  const ocpLogo = "data:image/png;base64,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";

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden">
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200 flex flex-col transform transition-transform duration-300 ease-in-out shadow-xl md:shadow-none
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        <div className="p-8 pb-6 flex flex-col items-start">
          <div className="flex items-center space-x-3 mb-4">
             <div className="w-12 h-12 flex items-center justify-center">
                <img src={ocpLogo} alt="OCP Academy Logo" className="w-full h-full object-contain" />
             </div>
             <div>
                <h1 className="text-xl font-bold text-[#1e3a8a] tracking-tight leading-none">OCP Academy</h1>
                <p className="text-xs text-slate-500 font-medium mt-1">Marketing Simulator</p>
             </div>
          </div>
          <div className="h-px w-full bg-slate-100"></div>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-2">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" id="dashboard" activeTab={activeTab} onClick={setActiveTab} />
          <SidebarItem icon={Megaphone} label="Campaign Manager" id="campaigns" activeTab={activeTab} onClick={setActiveTab} />
          <SidebarItem icon={BarChart3} label="Analytics" id="analytics" activeTab={activeTab} onClick={setActiveTab} />
          <SidebarItem icon={GraduationCap} label="AI Strategy Tutor" id="tutor" activeTab={activeTab} onClick={setActiveTab} />
        </nav>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
           <div className="space-y-4">
               <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative overflow-hidden group">
                   <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                      <Calendar className="w-12 h-12 text-[#1e3a8a]" />
                   </div>
                   <div className="flex items-center justify-between mb-2 relative z-10">
                       <div className="flex items-center text-slate-500 text-xs font-semibold uppercase tracking-wider">
                           <Calendar className="w-3 h-3 mr-1.5" />
                           <span>Current Day</span>
                       </div>
                       <span className="text-xl font-bold text-slate-900">{day}</span>
                   </div>
                   <div className="flex flex-col relative z-10">
                       <span className="text-xs text-slate-500">Available Balance</span>
                       <span className={`text-lg font-bold font-mono ${balance < 0 ? 'text-red-500' : 'text-[#059669]'}`}>
                           ₹{balance.toLocaleString('en-IN')}
                       </span>
                   </div>
               </div>

               <button
                onClick={advanceDay}
                disabled={isSimulating}
                className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center space-x-2
                  ${isSimulating 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-[#1e3a8a] hover:bg-[#172554] text-white shadow-lg shadow-blue-900/30 hover:shadow-xl transform hover:-translate-y-0.5'
                  }
                `}
               >
                 <span>{isSimulating ? 'Simulating Market...' : 'Next Day'}</span>
                 {!isSimulating && <ArrowRight size={16} />}
               </button>
           </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-[#f8fafc]">
        {/* Mobile Header */}
        <header className="md:hidden bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 flex items-center justify-between sticky top-0 z-20">
           <div className="flex items-center space-x-2">
              <img src={ocpLogo} alt="OCP Academy" className="h-8 w-8 object-contain" />
              <span className="font-bold text-[#1e3a8a]">OCP Academy</span>
           </div>
           <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
             {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
           </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10 scroll-smooth">
            <div className="max-w-7xl mx-auto">
                {children}
            </div>
        </main>
      </div>
      
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-20 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;