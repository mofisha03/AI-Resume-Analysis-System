const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

async function callOpenRouter(messages: any[]) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": window.location.origin,
      "X-Title": "AI Interview System"
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('OpenRouter API Error:', {
      status: response.status,
      statusText: response.statusText,
      error: errorText,
      apiKey: OPENROUTER_API_KEY ? `${OPENROUTER_API_KEY.substring(0, 10)}...` : 'NOT_SET'
    });
    throw new Error(`API call failed: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "";
}

export async function analyzeResume(resumeText: string) {
  console.log('Analyzing resume text:', resumeText.substring(0, 500));
  
  const prompt = `You are an expert resume analyzer. Carefully analyze the following resume text and extract:

1. ALL technical and soft skills mentioned (programming languages, frameworks, tools, methodologies, etc.)
2. Technical topics that would be suitable for interview questions

IMPORTANT: Look for skills in ALL sections including:
- Skills section
- Experience descriptions
- Project descriptions
- Education section
- Certifications
- Technologies mentioned in job descriptions

Even if the resume format is unclear, extract ANY technical terms, programming languages, frameworks, tools, or methodologies you can identify.

Return ONLY a valid JSON object with this exact structure:
{
  "skills": ["skill1", "skill2", "skill3", ...],
  "topics": ["topic1", "topic2", "topic3", ...]
}

Ensure you extract AT LEAST 5-10 skills and 3-5 topics even from basic resumes.

Resume Text:
${resumeText}

Return ONLY the JSON object, no other text.`;

  try {
    console.log('Calling OpenRouter API for resume analysis...');
    const response = await callOpenRouter([{ role: "user", content: prompt }]);
    console.log('Raw AI response:', response);
    
    // Clean the response by removing markdown code blocks
    const cleanResponse = response.replace(/```json\s*|```\s*/g, '').trim();
    console.log('Cleaned response:', cleanResponse);
    
    const result = JSON.parse(cleanResponse);
    console.log('Parsed result:', result);
    
    // Ensure we have at least some skills and topics
    if (!result.skills || result.skills.length === 0) {
      console.log('No skills found, using fallback');
      result.skills = ['Problem Solving', 'Communication', 'Teamwork', 'Time Management', 'Analytical Thinking'];
    }
    
    if (!result.topics || result.topics.length === 0) {
      console.log('No topics found, using fallback');
      result.topics = ['General Programming', 'Problem Solving', 'Technical Communication'];
    }
    
    return result;
  } catch (error) {
    console.error('Error analyzing resume:', error);
    console.log('Using complete fallback data');
    // Return different fallback data to test
    return {
      skills: ['React.js', 'Node.js', 'Python', 'JavaScript', 'MongoDB', 'AWS', 'Docker', 'Git'],
      topics: ['Frontend Development', 'Backend Development', 'Database Design', 'Cloud Computing']
    };
  }
}

export async function generateQuestion(
  topic: string, 
  difficulty: string = 'beginner', 
  questionType: 'mcq' | 'open' = 'mcq'
) {
  if (questionType === 'mcq') {
    const prompt = `You are a technical interviewer. Generate ONE multiple choice question on the topic: "${topic}".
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

    try {
      const response = await callOpenRouter([{ role: "user", content: prompt }]);
      const cleanResponse = response.replace(/```json\s*|```\s*/g, '').trim();
      const mcqData = JSON.parse(cleanResponse);
      
      return {
        question: mcqData.question,
        type: 'mcq' as const,
        options: mcqData.options,
        correctAnswer: mcqData.options.find((opt: any) => opt.isCorrect)?.text || ''
      };
    } catch (error) {
      console.error('Error generating MCQ question:', error);
      throw new Error('Failed to generate MCQ question');
    }
  } else {
    const prompt = `You are a technical interviewer. Generate ONE interview question on the topic: "${topic}".
Difficulty level: ${difficulty}.

The question should be:
- Clear and specific
- Appropriate for the difficulty level
- Professional and realistic
- Focused on practical understanding

Return ONLY the question text, nothing else. No numbering, no labels, just the question.`;

    try {
      const question = await callOpenRouter([{ role: "user", content: prompt }]);
      return { 
        question: question.trim(),
        type: 'open' as const
      };
    } catch (error) {
      console.error('Error generating open question:', error);
      throw new Error('Failed to generate open question');
    }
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
  "improvementTips": ["tip1", "tip2", "tip3"],
  "score": 85
}

Score should be 0-100 based on answer quality. Be constructive, specific, and helpful. Return ONLY the JSON object, no additional text.`;

  try {
    const response = await callOpenRouter([{ role: "user", content: prompt }]);
    // Clean the response by removing markdown code blocks
    const cleanResponse = response.replace(/```json\s*|```\s*/g, '').trim();
    const result = JSON.parse(cleanResponse);
    
    // Ensure score exists
    if (!result.score) {
      result.score = result.correctness === 'Excellent' ? 95 :
                    result.correctness === 'Good' ? 80 :
                    result.correctness === 'Average' ? 65 : 40;
    }
    
    return result;
  } catch (error) {
    console.error('Error evaluating answer:', error);
    throw new Error('Failed to evaluate answer');
  }
}
