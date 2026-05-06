"use client";

import { useState } from "react";
import { X, CheckCircle2, AlertCircle, Calendar, Mail, Phone, Download, User, Briefcase, GraduationCap, Zap, Loader2 } from "lucide-react";
import { cn, formatScore, getStatusColor } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Candidate {
  id: string;
  name: string;
  email: string;
  phone?: string;
  score: number;
  status: string;
  job_title: string;
  education?: string;
  years_experience?: number;
  parsed_skills?: string[];
  scoring_details?: {
    skills_found: string[];
    skills_missing: string[];
    reasoning: string;
    upside?: string;
    red_flags?: string[];
  };
}

interface CandidateModalProps {
  candidate: Candidate | null;
  onClose: () => void;
  onUpdateStatus?: (id: string, status: string) => void;
}

export default function CandidateModal({ candidate, onClose, onUpdateStatus }: CandidateModalProps) {
  const [notifying, setNotifying] = useState<string | null>(null);
  const [notified, setNotified] = useState<string | null>(null);

  if (!candidate) return null;

  const handleNotify = async (type: 'approve' | 'interview') => {
    setNotifying(type);
    try {
      const response = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidateName: candidate.name,
          candidateEmail: candidate.email,
          type
        }),
      });

      if (response.ok) {
        setNotified(type);
        if (type === 'approve' && onUpdateStatus) {
          onUpdateStatus(candidate.id, 'qualified');
        } else if (type === 'interview' && onUpdateStatus) {
          onUpdateStatus(candidate.id, 'invited');
        }
        setTimeout(() => setNotified(null), 3000);
      }
    } catch (error) {
      console.error("Notification failed:", error);
    } finally {
      setNotifying(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-border flex items-start justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white text-2xl font-bold">
              {candidate.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-2xl font-bold">{candidate.name}</h2>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-secondary">
                <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {candidate.email}</span>
                {candidate.phone && <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {candidate.phone}</span>}
                <span className="flex items-center gap-1 font-medium text-primary"><Briefcase className="w-4 h-4" /> {candidate.job_title}</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Column: Summary & Scores */}
          <div className="md:col-span-1 space-y-6">
            <div className="card p-6 bg-primary/5 border-primary/20">
              <div className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">AI Match Score</div>
              <div className="flex items-end gap-2">
                <div className="text-5xl font-black font-mono text-primary">{formatScore(candidate.score)}</div>
                <div className="mb-2 text-primary/60 font-medium text-sm">Match</div>
              </div>
              <div className="mt-4 h-2 w-full bg-primary/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary" style={{ width: `${candidate.score * 100}%` }} />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Professional Summary
              </h3>
              <div className="grid grid-cols-1 gap-3">
                <div className="bg-slate-50 p-3 rounded-lg border border-border">
                  <div className="text-xs text-secondary mb-1 flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Experience
                  </div>
                  <div className="font-semibold text-sm">{candidate.years_experience || 0} Years</div>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg border border-border">
                  <div className="text-xs text-secondary mb-1 flex items-center gap-1">
                    <GraduationCap className="w-3 h-3" /> Education
                  </div>
                  <div className="font-semibold text-sm">{candidate.education || "Not specified"}</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold">Status & Actions</h3>
              <select 
                value={candidate.status.toLowerCase()}
                onChange={(e) => onUpdateStatus?.(candidate.id, e.target.value)}
                className={cn(
                  "w-full p-3 rounded-xl border-2 font-bold focus:ring-4 outline-none transition-all",
                  getStatusColor(candidate.status)
                )}
              >
                <option value="pending">Pending Review</option>
                <option value="qualified">Qualified</option>
                <option value="rejected">Rejected</option>
                <option value="invited">Invited for Interview</option>
              </select>
              <button 
                onClick={() => handleNotify('interview')}
                disabled={!!notifying}
                className={cn(
                  "w-full btn-primary flex items-center justify-center gap-2",
                  notified === 'interview' && "bg-success hover:bg-success"
                )}
              >
                {notifying === 'interview' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : notified === 'interview' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <Calendar className="w-4 h-4" />
                )}
                {notified === 'interview' ? "Interview Invited" : "Schedule Interview"}
              </button>
            </div>
          </div>

          {/* Right Column: AI Insights */}
          <div className="md:col-span-2 space-y-8">
            <section>
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-success" />
                Grok AI Insights
              </h3>
              <p className="text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                {candidate.scoring_details?.reasoning || "No detailed reasoning available."}
              </p>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <section>
                <h4 className="font-bold text-sm text-secondary uppercase tracking-widest mb-3">Matching Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {candidate.scoring_details?.skills_found.map((skill, i) => (
                    <span key={i} className="px-3 py-1 bg-success/10 text-success border border-success/20 rounded-full text-xs font-bold">
                      {skill}
                    </span>
                  )) || "None identified"}
                </div>
              </section>

              <section>
                <h4 className="font-bold text-sm text-secondary uppercase tracking-widest mb-3">Missing Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {candidate.scoring_details?.skills_missing.map((skill, i) => (
                    <span key={i} className="px-3 py-1 bg-danger/5 text-danger border border-danger/10 rounded-full text-xs font-bold">
                      {skill}
                    </span>
                  )) || "None identified"}
                </div>
              </section>
            </div>

            {candidate.scoring_details?.upside && (
              <section className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <h4 className="font-bold text-blue-700 text-sm mb-2 flex items-center gap-2">
                  <Zap className="w-4 h-4" /> Candidate Upside
                </h4>
                <p className="text-blue-800 text-sm">{candidate.scoring_details.upside}</p>
              </section>
            )}

            {candidate.scoring_details?.red_flags && candidate.scoring_details.red_flags.length > 0 && (
              <section className="p-4 bg-red-50 border border-red-100 rounded-xl">
                <h4 className="font-bold text-red-700 text-sm mb-2 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Potential Concerns
                </h4>
                <ul className="list-disc list-inside text-red-800 text-sm space-y-1">
                  {candidate.scoring_details.red_flags.map((flag, i) => (
                    <li key={i}>{flag}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-border bg-slate-50 flex items-center justify-between">
          <button className="text-sm font-medium text-secondary hover:text-foreground flex items-center gap-1 px-4 py-2 rounded-lg hover:bg-slate-200 transition-colors">
            <Download className="w-4 h-4" />
            Download CV
          </button>
          <div className="flex items-center gap-3">
            <button 
              onClick={onClose}
              className="px-6 py-2 rounded-lg font-medium hover:bg-slate-200 transition-colors"
            >
              Close
            </button>
            <button 
              onClick={() => handleNotify('approve')}
              disabled={!!notifying}
              className={cn(
                "btn-primary flex items-center gap-2",
                notified === 'approve' && "bg-success hover:bg-success"
              )}
            >
              {notifying === 'approve' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : notified === 'approve' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                "Approve Candidate"
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
