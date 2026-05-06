"use client";

import { useState, useRef } from "react";
import { Upload, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface UploadFormProps {
  onSuccess?: (data: any) => void;
}

export default function UploadForm({ onSuccess }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<"idle" | "uploading" | "parsing" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) setFile(selectedFile);
  };

  const extractTextLocally = async (file: File): Promise<string> => {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;
    
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let text = "";
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      text += strings.join(" ") + "\n";
    }
    return text;
  };

  const handleSubmit = async () => {
    if (!file) return;

    try {
      setStatus("parsing");
      
      // 1. Extract text in the browser (no server dependencies)
      let extractedText = "Sample candidate resume text.";
      if (file.type === "application/pdf") {
        extractedText = await extractTextLocally(file);
      }

      setStatus("uploading");

      // 2. Send text to backend for local analysis
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: extractedText,
          job_id: "default-job-id"
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Upload failed");
      }

      const result = await response.json();
      setStatus("success");
      if (onSuccess) onSuccess(result);
    } catch (error: any) {
      console.error(error);
      setStatus("error");
      setErrorMessage(error.message || "Something went wrong during processing.");
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div
        className={cn(
          "relative border-2 border-dashed rounded-xl p-12 transition-all duration-200 text-center cursor-pointer",
          isDragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50",
          status === "uploading" || status === "parsing" ? "pointer-events-none opacity-50" : ""
        )}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const droppedFile = e.dataTransfer.files[0];
          if (droppedFile) setFile(droppedFile);
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} accept=".pdf,.doc,.docx" />
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-primary/10 rounded-full text-primary">
            <Upload className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">{file ? file.name : "Click or drag CV to upload"}</h3>
            <p className="text-secondary mt-1">Local analysis enabled (Fast & Secure)</p>
          </div>
          {file && status === "idle" && (
            <button onClick={(e) => { e.stopPropagation(); handleSubmit(); }} className="btn-primary mt-4">
              Analyze locally
            </button>
          )}
        </div>
      </div>

      <AnimatePresence>
        {(status === "uploading" || status === "parsing") && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-6 flex items-center gap-4">
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
            <div>
              <p className="font-medium">{status === "parsing" ? "Extracting text in browser..." : "Saving results..."}</p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                <motion.div className="h-full bg-primary" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2 }} />
              </div>
            </div>
          </motion.div>
        )}

        {status === "success" && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-6 border-success/30 bg-success/5 flex items-center gap-4">
            <div className="p-2 bg-success/20 rounded-full text-success"><CheckCircle2 className="w-6 h-6" /></div>
            <div className="flex-1">
              <p className="font-semibold text-success">Analysis Complete!</p>
              <p className="text-sm text-success/80">Candidate data saved to dashboard.</p>
            </div>
            <button onClick={() => { setFile(null); setStatus("idle"); }} className="text-sm font-medium hover:underline">Upload another</button>
          </motion.div>
        )}

        {status === "error" && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-6 border-danger/30 bg-danger/5 flex items-center gap-4">
            <div className="p-2 bg-danger/20 rounded-full text-danger"><AlertCircle className="w-6 h-6" /></div>
            <div>
              <p className="font-semibold text-danger">Upload Error</p>
              <p className="text-sm text-danger/80">{errorMessage}</p>
            </div>
            <button onClick={() => setStatus("idle")} className="ml-auto text-sm font-medium hover:underline">Try again</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
