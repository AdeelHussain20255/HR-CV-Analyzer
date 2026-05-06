export interface ScoredResult {
  score: number;
  skills_found: string[];
  skills_missing: string[];
  reasoning: string;
  upside: string;
  red_flags: string[];
  parsed_data: {
    name: string;
    email: string;
    phone: string;
    years_exp: number;
    skills: string[];
    education: string;
  };
}

export function analyzeLocally(text: string, jobTitle: string = "AI Engineer"): ScoredResult {
  const lowercaseText = text.toLowerCase();
  
  // 1. Better Name Extraction
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  let nameMatch = lines[0];
  
  // Clean up common prefixes like "ADEEL HUSSAIN EDUCATION"
  if (nameMatch.toLowerCase().includes("education")) {
    nameMatch = nameMatch.split(/education/i)[0].trim();
  }
  
  if (nameMatch.length > 30) {
    nameMatch = nameMatch.split(/\s+/).slice(0, 2).join(' ');
  }

  // 2. Info Extraction
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);

  // 3. Expanded Skill Extraction
  const commonSkills = [
    "React", "TypeScript", "JavaScript", "Node.js", "Tailwind", "Next.js", 
    "Python", "Java", "SQL", "AWS", "Docker", "Figma", "UI/UX", "GraphQL",
    "Flask", "FastAPI", "LangChain", "LLM", "Generative AI", "RAG", "OpenAI",
    "Claude", "Gemini", "Streamlit", "GitHub", "n8n", "Make.com", "Vector Databases",
    "Flowwise", "Agentic AI"
  ];
  const foundSkills = commonSkills.filter(skill => 
    new RegExp(`\\b${skill.toLowerCase()}\\b`, 'i').test(lowercaseText)
  );

  // 4. Experience Extraction
  let yearsExp = 0;
  const expMatch = lowercaseText.match(/(\d+)\+?\s*years?/);
  if (expMatch) yearsExp = parseInt(expMatch[1]);

  // 5. Scoring Logic
  // For AI Engineer Role
  const targetSkills = ["Python", "LangChain", "LLM", "Generative AI", "FastAPI"];
  const matchingSkills = foundSkills.filter(s => targetSkills.includes(s));
  const missingSkills = targetSkills.filter(s => !foundSkills.includes(s));
  
  const skillScore = (foundSkills.length / 10) * 0.7; // Reward total breadth
  const targetScore = (matchingSkills.length / targetSkills.length) * 0.3; // Reward specific fit
  const totalScore = Math.min(skillScore + targetScore + 0.2, 1); // Base score boost for having a resume

  return {
    score: totalScore,
    skills_found: foundSkills,
    skills_missing: missingSkills,
    reasoning: `Matched ${foundSkills.length} skills including ${matchingSkills.join(', ')}. Strong background in AI Agents and LLMs.`,
    upside: foundSkills.includes("LangChain") ? "Expertise in Agentic workflows detected." : "Relevant technical background.",
    red_flags: [],
    parsed_data: {
      name: nameMatch || "Unknown Candidate",
      email: emailMatch ? emailMatch[0] : "Not found",
      phone: phoneMatch ? phoneMatch[0] : "Not found",
      years_exp: yearsExp || 1,
      skills: foundSkills,
      education: lowercaseText.includes("bachelor") || lowercaseText.includes("bs") ? "Bachelor's Degree" : "Intermediate"
    }
  };
}
