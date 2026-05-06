import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatScore(score: number) {
  return (score * 100).toFixed(0) + "%";
}

export function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "qualified":
      return "text-success bg-success/10 border-success/20";
    case "rejected":
      return "text-danger bg-danger/10 border-danger/20";
    case "pending":
      return "text-secondary bg-secondary/10 border-secondary/20";
    case "invited":
      return "text-blue-600 bg-blue-100 border-blue-200";
    default:
      return "text-slate-600 bg-slate-100 border-slate-200";
  }
}

export function parseAIJSON(jsonString: string) {
  try {
    // Remove markdown code blocks if present
    const cleanJSON = jsonString.replace(/```json/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleanJSON);
  } catch (error) {
    console.error("Failed to parse AI JSON:", error);
    throw error;
  }
}
