declare const Deno: {
  serve: (handler: (req: Request) => Promise<Response> | Response) => void;
  env: {
    get: (key: string) => string | undefined;
  };
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface EvaluateRequest {
  question: string;
  answer: string;
  topic: string;
}

interface EvaluationResponse {
  correctness: string;
  feedback: string;
  correctAnswer: string;
  improvementTips: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { question, answer, topic }: EvaluateRequest = await req.json();

    if (!question || !answer || !topic) {
      return new Response(
        JSON.stringify({ error: "Question, answer, and topic are required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openRouterApiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!openRouterApiKey) {
      return new Response(
        JSON.stringify({ error: "OPENROUTER_API_KEY not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const prompt = `You are an expert technical interviewer evaluating a candidate's answer.

Topic: ${topic}

Question:
${question}

Candidate's Answer:
${answer}

Evaluate this answer and provide a detailed assessment in the following JSON format:
{
  "correctness": "Excellent" or "Good" or "Average" or "Poor",
  "feedback": "Detailed feedback on what the candidate did well and what they missed (2-3 sentences)",
  "correctAnswer": "A comprehensive correct answer to the question (2-3 sentences)",
  "improvementTips": ["tip1", "tip2", "tip3"]
}

Be constructive, specific, and helpful. Return ONLY the JSON object, no additional text.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openRouterApiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://supabase.com",
        "X-Title": "AI Interview Prep Bot",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API error:", errorText);
      return new Response(
        JSON.stringify({ error: "Failed to evaluate answer", details: errorText }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || "{}";
    
    let result: EvaluationResponse;
    try {
      result = JSON.parse(content);
    } catch (parseError) {
      console.error("Failed to parse LLM response:", content);
      result = {
        correctness: "Average",
        feedback: "Unable to evaluate the answer properly.",
        correctAnswer: "Please review the topic materials.",
        improvementTips: ["Study the fundamentals", "Practice more examples"]
      };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in evaluate-answer function:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: "Internal server error", details: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});