import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return NextResponse.json(data);
  } catch (error: any) {
    // Fallback for demo
    return NextResponse.json([
      { id: "default-job-id", title: "Senior Frontend Developer", threshold_score: 0.65 },
      { id: "job-2", title: "Product Designer", threshold_score: 0.7 }
    ]);
  }
}
