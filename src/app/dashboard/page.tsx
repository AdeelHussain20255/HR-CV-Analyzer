"use client";

import { useState, useEffect, useCallback } from "react";
import { Users, UserCheck, UserX, Clock, TrendingUp, Plus, Download, LayoutDashboard, Settings, LogOut, Bell, Search } from "lucide-react";
import CandidateTable from "@/components/CandidateTable";
import CandidateModal from "@/components/CandidateModal";
import { CardSkeleton } from "@/components/Skeleton";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function Dashboard() {
  const [candidates, setCandidates] = useState<any[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState("dashboard");

  const fetchCandidates = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCandidates(data || []);
    } catch (error) {
      console.error("Error fetching candidates:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const stats = [
    { label: "Total Candidates", value: candidates.length, icon: Users, color: "text-blue-600 bg-blue-100" },
    { label: "Qualified", value: candidates.filter(c => c.status === "qualified").length, icon: UserCheck, color: "text-success bg-success/10" },
    { label: "Rejected", value: candidates.filter(c => c.status === "rejected").length, icon: UserX, color: "text-danger bg-danger/10" },
    { label: "Avg. Score", value: candidates.length > 0 ? `${(candidates.reduce((acc, c) => acc + c.score, 0) / candidates.length * 100).toFixed(0)}%` : "0%", icon: TrendingUp, color: "text-purple-600 bg-purple-100" },
  ];

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('candidates')
        .update({ status })
        .eq('id', id);

      if (error) throw error;
      
      setCandidates(prev => prev.map(c => c.id === id ? { ...c, status } : c));
      if (selectedCandidate?.id === id) {
        setSelectedCandidate((prev: any) => ({ ...prev, status }));
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white hidden lg:flex flex-col p-6 fixed inset-y-0">
        <Link href="/" className="flex items-center gap-3 mb-10 px-2 group">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold group-hover:scale-110 transition-transform">HR</div>
          <span className="font-bold text-xl tracking-tight">Agent AI</span>
        </Link>
        
        <nav className="flex-1 space-y-1">
          <NavItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={activeView === "dashboard"} 
            onClick={() => setActiveView("dashboard")}
          />
          <NavItem 
            icon={Users} 
            label="Candidates" 
            active={activeView === "candidates"} 
            onClick={() => setActiveView("candidates")}
          />
          <NavItem 
            icon={Clock} 
            label="Schedule" 
            active={activeView === "schedule"} 
            onClick={() => setActiveView("schedule")}
          />
          <NavItem 
            icon={Bell} 
            label="Notifications" 
            badge={candidates.filter(c => c.status === 'pending').length.toString()} 
            active={activeView === "notifications"} 
            onClick={() => setActiveView("notifications")}
          />
          <NavItem 
            icon={Settings} 
            label="Settings" 
            active={activeView === "settings"} 
            onClick={() => setActiveView("settings")}
          />
        </nav>

        <div className="pt-6 border-t border-slate-800">
          <Link href="/" className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors font-medium text-sm">
            <LogOut className="w-4 h-4" />
            Exit Portal
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-6 sm:p-10">
        <header className="flex flex-col sm:row items-start sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900">
              {activeView.charAt(0).toUpperCase() + activeView.slice(1)}
            </h1>
            <p className="text-secondary mt-1">
              {activeView === 'dashboard' ? 'Real-time overview of your recruitment pipeline' : `Manage your ${activeView}`}
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button className="flex-1 sm:flex-none px-4 py-2 border border-border rounded-lg bg-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-all shadow-sm">
              <Download className="w-4 h-4" />
              Export
            </button>
            <Link 
              href="/"
              className="flex-1 sm:flex-none btn-primary flex items-center justify-center gap-2 font-bold"
            >
              <Plus className="w-4 h-4" />
              New Screen
            </Link>
          </div>
        </header>

        {activeView === "dashboard" || activeView === "candidates" ? (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              {isLoading ? (
                Array(4).fill(0).map((_, i) => <CardSkeleton key={i} />)
              ) : (
                stats.map((stat, i) => (
                  <div key={i} className="stat-card group hover:shadow-md transition-all border-none ring-1 ring-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-500 uppercase tracking-widest">{stat.label}</span>
                      <div className={cn("p-2 rounded-lg transition-colors", stat.color)}>
                        <stat.icon className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="text-3xl font-black mt-2 text-slate-900 tracking-tight">{stat.value}</div>
                  </div>
                ))
              )}
            </div>

            {/* Candidate Table Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-900">
                  {activeView === 'dashboard' ? 'Recent Activity' : 'All Candidates'}
                </h2>
                <div className="text-sm text-slate-500 font-bold bg-slate-200/50 px-3 py-1 rounded-full">
                  {candidates.length} Profiles
                </div>
              </div>
              
              <CandidateTable 
                candidates={candidates} 
                isLoading={isLoading} 
                onSelect={setSelectedCandidate}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
              <LayoutDashboard className="w-10 h-10 text-slate-300" />
            </div>
            <div>
              <h3 className="text-xl font-bold">This section is coming soon</h3>
              <p className="text-secondary max-w-xs mx-auto">We're currently building the {activeView} module to make your recruitment even smoother.</p>
            </div>
            <button onClick={() => setActiveView("dashboard")} className="btn-primary">Return to Dashboard</button>
          </div>
        )}
      </main>

      {/* Candidate Detail Modal */}
      <CandidateModal 
        candidate={selectedCandidate} 
        onClose={() => setSelectedCandidate(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}

function NavItem({ icon: Icon, label, active, badge, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all font-bold text-sm",
        active 
          ? "bg-primary text-white shadow-lg shadow-primary/20 scale-[1.02]" 
          : "text-slate-400 hover:bg-slate-800 hover:text-white"
      )}
    >
      <div className="flex items-center gap-3">
        <Icon className="w-4 h-4" />
        {label}
      </div>
      {badge && badge !== "0" && (
        <span className={cn(
          "text-[10px] px-2 py-0.5 rounded-full font-black",
          active ? "bg-white text-primary" : "bg-primary text-white"
        )}>
          {badge}
        </span>
      )}
    </button>
  );
}
