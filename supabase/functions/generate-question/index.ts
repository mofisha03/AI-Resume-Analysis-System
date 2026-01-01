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

interface QuestionRequest {
  topic: string;
  difficulty?: string;
  questionType?: 'mcq' | 'open';
}

interface MCQOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface QuestionResponse {
  question: string;
  type: 'mcq' | 'open';
  options?: MCQOption[];
  correctAnswer?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { topic, difficulty = "beginner", questionType = "mcq" }: QuestionRequest = await req.json();

    if (!topic || topic.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Topic is required" }),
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

    let prompt: string;
    
    if (questionType === 'mcq') {
      prompt = `You are a technical interviewer. Generate ONE multiple choice question on the topic: "${topic}".
Difficulty level: ${difficulty}.

Generate a question with exactly 3 options (A, B, C) where only ONE is correct.

Return the response in this EXACT JSON format:
{
  "question": "Your question here?",
  "options": [
    {"id": "A", "text": "Option A text", "isCorrect": false},
    {"id": "B", "text": "Option B text", "isCorrect": true},
    {"id": "C", "text": "Option C text", "isCorrect": false}
  ]
}

Make sure:
- Question is clear and specific
- Options are realistic and plausible
- Only one option is marked as correct
- All options are relevant to the topic`;
    } else {
      prompt = `You are a technical interviewer. Generate ONE interview question on the topic: "${topic}".
Difficulty level: ${difficulty}.

The question should be:
- Clear and specific
- Appropriate for the difficulty level
- Professional and realistic
- Focused on practical understanding

Return ONLY the question text, nothing else. No numbering, no labels, just the question.`;
    }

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
        JSON.stringify({ error: "Failed to generate question", details: errorText }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content?.trim() || "";

    if (questionType === 'mcq') {
      try {
        const mcqData = JSON.parse(content);
        return new Response(
          JSON.stringify({
            question: mcqData.question,
            type: 'mcq',
            options: mcqData.options,
            correctAnswer: mcqData.options.find((opt: MCQOption) => opt.isCorrect)?.text || ''
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      } catch (parseError) {
        console.error('Failed to parse MCQ JSON:', parseError);
        return new Response(
          JSON.stringify({ error: "Failed to parse MCQ response" }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    } else {
      return new Response(
        JSON.stringify({ 
          question: content,
          type: 'open'
        }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
  } catch (error) {
    console.error("Error in generate-question function:", error);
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