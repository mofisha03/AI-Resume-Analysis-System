const OPENROUTER_API_KEY = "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";
const MODEL = "openai/gpt-4o-mini";

async function callOpenRouter(prompt: string) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": window.location.origin,
      "X-Title": "AI Interview System"
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }]
    })
  });

  if (!response.ok) {
    throw new Error(`API call failed: ${response.statusText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "";
}

export async function analyzeResume(resumeText: string) {
  const prompt = `You are an AI resume analyzer. Analyze the following resume text and extract:
1. Key skills (technical and soft skills)
2. Technical topics suitable for interview questions

Return ONLY a valid JSON object in this exact format, with no additional text:
{
  "skills": ["skill1", "skill2", ...],
  "topics": ["topic1", "topic2", ...]
}

Resume Text:
${resumeText}

Remember: Return ONLY the JSON object, nothing else.`;

  try {
    const response = await callOpenRouter(prompt);
    return JSON.parse(response);
  } catch (error) {
    console.error('Error analyzing resume:', error);
    throw new Error('Failed to analyze resume');
  }
}

export async function generateQuestion(topic: string, difficulty: string = 'beginner') {
  const prompt = `You are a technical interviewer. Generate ONE interview question on the topic: "${topic}".
Difficulty level: ${difficulty}.

The question should be:
- Clear and specific
- Appropriate for the difficulty level
- Professional and realistic
- Focused on practical understanding

Return ONLY the question text, nothing else. No numbering, no labels, just the question.`;

  try {
    const question = await callOpenRouter(prompt);
    return { question: question.trim() };
  } catch (error) {
    console.error('Error generating question:', error);
    throw new Error('Failed to generate question');
  }
}

export async function evaluateAnswer(question: string, answer: string, topic: string) {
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

  try {
    const response = await callOpenRouter(prompt);
    return JSON.parse(response);
  } catch (error) {
    console.error('Error evaluating answer:', error);
    throw new Error('Failed to evaluate answer');
  }
}
