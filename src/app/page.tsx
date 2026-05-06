"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bot, Shield, Zap, CheckCircle2, Star } from "lucide-react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const UploadForm = dynamic(() => import("@/components/UploadForm"), {
  ssr: false,
});

export default function Home() {
  const [showUpload, setShowUpload] = useState(false);

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/5 rounded-full blur-3xl -z-10" />
        
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-border rounded-full shadow-sm text-sm font-medium"
          >
            <span className="flex h-2 w-2 rounded-full bg-success animate-pulse" />
            Powered by Grok-2 AI
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black tracking-tight"
          >
            Hire Smarter with <span className="text-primary">AI Screening</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-secondary max-w-2xl mx-auto leading-relaxed"
          >
            Stop wasting hours on manual CV screening. Our agent uses Grok AI to parse, score, and rank candidates with precision.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap items-center justify-center gap-4"
          >
            <button
              onClick={() => setShowUpload(true)}
              className="btn-primary text-lg px-8 py-4 flex items-center gap-2 group"
            >
              Get Started Free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <Link href="/dashboard" className="px-8 py-4 rounded-lg font-bold border border-border hover:bg-white transition-colors">
              View Demo Dashboard
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-8 pt-12 opacity-50 grayscale hover:grayscale-0 transition-all"
          >
            <div className="flex items-center gap-2 font-bold text-xl"><Shield className="w-6 h-6" /> Secure</div>
            <div className="flex items-center gap-2 font-bold text-xl"><Zap className="w-6 h-6" /> Fast</div>
            <div className="flex items-center gap-2 font-bold text-xl"><Star className="w-6 h-6" /> Precise</div>
          </motion.div>
        </div>
      </section>

      {/* Upload Section */}
      {showUpload && (
        <section id="upload" className="py-20 px-6 bg-slate-50 border-y border-border">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold">Upload Candidate CV</h2>
              <p className="text-secondary mt-2">Instant parsing and scoring powered by Grok AI</p>
            </div>
            <UploadForm onSuccess={(data) => window.location.href = '/dashboard'} />
          </div>
        </section>
      )}

      {/* Features Grid */}
      {!showUpload && (
        <section className="py-24 px-6">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card p-8 space-y-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                <Bot className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Intelligent Parsing</h3>
              <p className="text-secondary text-sm">Automatically extract skills, experience, and contact info from any PDF or DOCX.</p>
            </div>
            <div className="card p-8 space-y-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-600">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Instant Scoring</h3>
              <p className="text-secondary text-sm">Grok AI scores candidates against your specific job requirements in seconds.</p>
            </div>
            <div className="card p-8 space-y-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold">Auto Ranking</h3>
              <p className="text-secondary text-sm">Candidates are automatically ranked, so you can focus on the top talent immediately.</p>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col md:row items-center justify-between gap-6 opacity-60">
          <div className="font-bold text-lg">HR Screening Agent</div>
          <div className="text-sm">© 2026 AI Talent Solutions. All rights reserved.</div>
          <div className="flex gap-6 text-sm font-medium">
            <a href="#" className="hover:text-primary">Privacy</a>
            <a href="#" className="hover:text-primary">Terms</a>
            <a href="#" className="hover:text-primary">Support</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
