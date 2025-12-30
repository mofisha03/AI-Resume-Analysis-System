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

interface EvaluateResponse {
  correctness: string;
  feedback: string;
  correctAnswer: string;
  improvementTips: string[];
  score: number;
  detailedAnalysis: {
    technicalAccuracy: number;
    completeness: number;
    clarity: number;
    practicalApplication: number;
  };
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

    const prompt = `You are an expert technical interviewer evaluating a candidate's answer. Provide comprehensive feedback with detailed scoring.

QUESTION: ${question}
TOPIC: ${topic}
CANDIDATE'S ANSWER: ${answer}

EVALUATION CRITERIA:
1. TECHNICAL ACCURACY (0-100): Correctness of technical concepts and facts
2. COMPLETENESS (0-100): How thoroughly the answer addresses all aspects of the question
3. CLARITY (0-100): How well-structured and understandable the explanation is
4. PRACTICAL APPLICATION (0-100): Demonstration of real-world understanding and experience

FEEDBACK REQUIREMENTS:
- Provide specific, actionable feedback
- Highlight both strengths and areas for improvement
- Give practical tips for improvement
- Include a comprehensive correct answer
- Assign an overall performance level: Excellent (90-100), Good (75-89), Average (60-74), Poor (0-59)

Return ONLY a valid JSON object in this exact format:
{
  "correctness": "Excellent|Good|Average|Poor",
  "feedback": "Detailed feedback about the answer quality, strengths, and weaknesses",
  "correctAnswer": "Comprehensive correct answer with examples and best practices",
  "improvementTips": ["tip1", "tip2", "tip3", "tip4", "tip5"],
  "score": 85,
  "detailedAnalysis": {
    "technicalAccuracy": 90,
    "completeness": 80,
    "clarity": 85,
    "practicalApplication": 85
  }
}

Focus on providing constructive, specific feedback that helps the candidate improve their interview performance.`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openRouterApiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://supabase.com",
        "X-Title": "AI Interview Prep Bot",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o",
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
    
    let result: EvaluateResponse;
    try {
      const parsedResult = JSON.parse(content);
      
      // Ensure all required fields are present with defaults
      result = {
        correctness: parsedResult.correctness || "Average",
        feedback: parsedResult.feedback || "No feedback available",
        correctAnswer: parsedResult.correctAnswer || "No correct answer provided",
        improvementTips: parsedResult.improvementTips || ["Practice more technical concepts", "Improve explanation clarity", "Add practical examples"],
        score: parsedResult.score || 60,
        detailedAnalysis: {
          technicalAccuracy: parsedResult.detailedAnalysis?.technicalAccuracy || 60,
          completeness: parsedResult.detailedAnalysis?.completeness || 60,
          clarity: parsedResult.detailedAnalysis?.clarity || 60,
          practicalApplication: parsedResult.detailedAnalysis?.practicalApplication || 60,
        }
      };
      
      // Validate score ranges
      result.score = Math.max(0, Math.min(100, result.score));
      result.detailedAnalysis.technicalAccuracy = Math.max(0, Math.min(100, result.detailedAnalysis.technicalAccuracy));
      result.detailedAnalysis.completeness = Math.max(0, Math.min(100, result.detailedAnalysis.completeness));
      result.detailedAnalysis.clarity = Math.max(0, Math.min(100, result.detailedAnalysis.clarity));
      result.detailedAnalysis.practicalApplication = Math.max(0, Math.min(100, result.detailedAnalysis.practicalApplication));
      
    } catch (parseError) {
      console.error("Failed to parse LLM response:", content);
      result = {
        correctness: "Average",
        feedback: "Unable to evaluate the answer properly. Please try again.",
        correctAnswer: "Please refer to documentation or ask for clarification.",
        improvementTips: [
          "Practice explaining technical concepts clearly",
          "Include specific examples in your answers",
          "Structure your responses logically",
          "Demonstrate practical experience",
          "Review fundamental concepts"
        ],
        score: 60,
        detailedAnalysis: {
          technicalAccuracy: 60,
          completeness: 60,
          clarity: 60,
          practicalApplication: 60,
        }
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