const GROK_API_KEY = process.env.GROK_API_KEY;
const API_URL = 'https://api.x.ai/v1/chat/completions';

export async function callGrok(prompt: string, systemPrompt: string = "You are an expert HR assistant.") {
  if (!GROK_API_KEY) {
    console.warn("GROK_API_KEY is missing. Returning mock response.");
    return mockGrokResponse(prompt);
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'grok-2',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
        temperature: 0,
      }),
    });

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error calling Grok API:", error);
    throw error;
  }
}

async function mockGrokResponse(prompt: string) {
  // Simple mock logic based on prompt keywords
  if (prompt.includes("extract")) {
    return JSON.stringify({
      name: "John Doe",
      email: "john@example.com",
      phone: "+1 234 567 890",
      years_exp: 5,
      skills: ["React", "TypeScript", "Node.js", "Tailwind CSS"],
      education: "BS Computer Science"
    });
  }
  
  if (prompt.includes("score")) {
    return JSON.stringify({
      score: 0.85,
      skills_found: ["React", "TypeScript"],
      skills_missing: ["GraphQL"],
      reasoning: "Candidate has strong frontend background and matches 80% of the requirements.",
      red_flags: [],
      upside: "Quick learner, previous experience in similar projects."
    });
  }

  return "Mock response from Grok Agent.";
}
