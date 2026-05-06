"use client";

import { useState } from "react";
import { Search, Filter, MoreHorizontal, User, Mail, BarChart2 } from "lucide-react";
import { cn, formatScore, getStatusColor } from "@/lib/utils";
import { Skeleton, TableSkeleton } from "./Skeleton";

interface Candidate {
  id: string;
  name: string;
  email: string;
  score: number;
  status: string;
  job_title: string;
  created_at: string;
}

interface CandidateTableProps {
  candidates: Candidate[];
  isLoading?: boolean;
  onSelect?: (candidate: Candidate) => void;
}

export default function CandidateTable({ candidates, isLoading, onSelect }: CandidateTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredCandidates = candidates.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.job_title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="card p-6">
        <TableSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary" />
          <input
            type="text"
            placeholder="Search candidates by name, email or job..."
            className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-slate-50 font-medium text-sm">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-lg hover:bg-slate-50 font-medium text-sm">
            Sort
          </button>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-border">
              <th className="px-6 py-4 font-semibold text-sm text-secondary">Candidate</th>
              <th className="px-6 py-4 font-semibold text-sm text-secondary">Job Title</th>
              <th className="px-6 py-4 font-semibold text-sm text-secondary">AI Score</th>
              <th className="px-6 py-4 font-semibold text-sm text-secondary">Status</th>
              <th className="px-6 py-4 font-semibold text-sm text-secondary">Applied</th>
              <th className="px-6 py-4 font-semibold text-sm text-secondary text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredCandidates.map((candidate) => (
              <tr 
                key={candidate.id} 
                className="hover:bg-slate-50/50 transition-colors cursor-pointer group"
                onClick={() => onSelect?.(candidate)}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {candidate.name.charAt(0)}
                    </div>
                    <div className="max-w-[200px]">
                      <div className="font-semibold truncate">{candidate.name}</div>
                      <div className="text-xs text-secondary truncate">{candidate.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm font-medium">
                  {candidate.job_title}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      "font-mono font-bold text-sm",
                      candidate.score > 0.8 ? "text-success" : candidate.score > 0.6 ? "text-blue-600" : "text-secondary"
                    )}>
                      {formatScore(candidate.score)}
                    </div>
                    <div className="flex-1 h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                      <div 
                        className={cn(
                          "h-full transition-all duration-500",
                          candidate.score > 0.8 ? "bg-success" : candidate.score > 0.6 ? "bg-blue-600" : "bg-secondary"
                        )}
                        style={{ width: `${candidate.score * 100}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "px-2 py-1 rounded-full text-xs font-bold uppercase tracking-wider border",
                    getStatusColor(candidate.status)
                  )}>
                    {candidate.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-secondary">
                  {new Date(candidate.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="p-2 hover:bg-slate-100 rounded-full transition-colors opacity-0 group-hover:opacity-100">
                    <MoreHorizontal className="w-4 h-4 text-secondary" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredCandidates.length === 0 && (
          <div className="p-12 text-center text-secondary">
            <User className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-medium">No candidates found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
