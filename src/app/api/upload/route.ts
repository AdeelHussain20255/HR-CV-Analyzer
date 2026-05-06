import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { analyzeLocally } from "@/lib/local-scorer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, job_id } = body;

    if (!text) {
      return NextResponse.json({ error: "No text provided for analysis" }, { status: 400 });
    }

    // 1. Perform Local Analysis (No API calls)
    const analysis = analyzeLocally(text);

    const candidateData = {
      name: analysis.parsed_data.name,
      email: analysis.parsed_data.email,
      phone: analysis.parsed_data.phone,
      job_title: "Frontend Developer", // Default
      score: analysis.score,
      status: "pending",
      years_experience: analysis.parsed_data.years_exp,
      education: analysis.parsed_data.education,
      parsed_skills: analysis.parsed_data.skills,
      scoring_details: {
        skills_found: analysis.skills_found,
        skills_missing: analysis.skills_missing,
        reasoning: analysis.reasoning,
        upside: analysis.upside,
        red_flags: analysis.red_flags
      },
      created_at: new Date().toISOString(),
    };

    // 2. Save to Supabase
    try {
      const { data, error } = await supabase
        .from('candidates')
        .insert([candidateData])
        .select();
      
      if (error) throw error;
      if (data) return NextResponse.json(data[0]);
    } catch (dbError: any) {
      console.warn("Supabase Error (falling back to mock ID):", dbError.message);
    }

    // Fallback: return data with a temporary ID if DB is down
    return NextResponse.json({ ...candidateData, id: Math.random().toString(36).substr(2, 9) });

  } catch (error: any) {
    console.error("Local upload error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
