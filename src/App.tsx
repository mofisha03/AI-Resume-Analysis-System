import { useState } from 'react';
import { ResumeUpload } from './components/ResumeUpload';
import { SkillsDisplay } from './components/SkillsDisplay';
import { InterviewSession } from './components/InterviewSession';
import { SessionFeedback } from './components/SessionFeedback';
import { analyzeResume, generateQuestion, evaluateAnswer } from './lib/api';

type AppState = 'upload' | 'skills' | 'interview' | 'feedback';

interface QuestionResult {
  id: string;
  question: string;
  topic: string;
  userAnswer: string;
  correctness: string;
  feedback: string;
  correctAnswer: string;
  improvementTips: string[];
  score: number;
  type?: 'mcq' | 'open';
  selectedOption?: string;
}

interface ResumeData {
  sessionId: string;
  resumeText: string;
  skills: string[];
  topics: string[];
}

interface InterviewData {
  interviewSessionId: string;
  currentQuestion: {
    id: string;
    topic: string;
    question: string;
    type?: 'mcq' | 'open';
    options?: Array<{id: string; text: string; isCorrect: boolean}>;
  } | null;
  questionNumber: number;
  askedQuestions: string[]; // Track asked questions to prevent repeats
}

interface Evaluation {
  correctness: string;
  feedback: string;
  correctAnswer: string;
  improvementTips: string[];
  score: number;
}

function App() {
  const [appState, setAppState] = useState<AppState>('upload');
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [interviewData, setInterviewData] = useState<InterviewData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [sessionResults, setSessionResults] = useState<QuestionResult[]>([]);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);

  const handleResumeProcessed = async (resumeText: string) => {
    setIsAnalyzing(true);

    try {
      const analysisResult = await analyzeResume(resumeText);

      // Create session with local ID
      const sessionId = Date.now().toString();

      setResumeData({
        sessionId,
        resumeText,
        skills: analysisResult.skills,
        topics: analysisResult.topics,
      });

      setAppState('skills');
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('Failed to analyze resume. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleStartInterview = async () => {
    if (!resumeData) return;

    try {
      const interviewSessionId = Date.now().toString();

      setInterviewData({
        interviewSessionId,
        currentQuestion: null,
        questionNumber: 1,
        askedQuestions: []
      });

      setAppState('interview');
      loadNextQuestion(interviewSessionId, resumeData.topics, 1);
    } catch (error) {
      console.error('Error starting interview:', error);
      alert('Failed to start interview. Please try again.');
    }
  };

  const loadNextQuestion = async (
    interviewSessionId: string,
    topics: string[],
    questionNumber: number
  ) => {
    setIsLoadingQuestion(true);
    setEvaluation(null);

    try {
      const maxAttempts = 5; // Try up to 5 times to get a unique question
      let attempts = 0;
      let questionResult;
      let isUnique = false;

      while (!isUnique && attempts < maxAttempts) {
        const randomTopic = topics[Math.floor(Math.random() * topics.length)];
        questionResult = await generateQuestion(randomTopic, 'beginner', 'mcq');
        
        // Check if this question was already asked
        const currentAskedQuestions = interviewData?.askedQuestions || [];
        isUnique = !currentAskedQuestions.includes(questionResult.question);
        attempts++;
      }

      if (!questionResult) {
        throw new Error('Failed to generate question');
      }

      const questionId = Date.now().toString();
      const updatedAskedQuestions = [...(interviewData?.askedQuestions || []), questionResult.question];

      setInterviewData({
        interviewSessionId,
        currentQuestion: {
          id: questionId,
          topic: questionResult.question.includes('React') ? 'React' : 
                 questionResult.question.includes('Node') ? 'Node.js' :
                 questionResult.question.includes('Python') ? 'Python' :
                 topics[Math.floor(Math.random() * topics.length)],
          question: questionResult.question,
          type: questionResult.type,
          options: questionResult.options,
        },
        questionNumber,
        askedQuestions: updatedAskedQuestions
      });
    } catch (error) {
      console.error('Error loading question:', error);
      alert('Failed to load question. Please try again.');
    } finally {
      setIsLoadingQuestion(false);
    }
  };

  const handleSubmitAnswer = async (answerText: string, selectedOption?: string) => {
    if (!interviewData?.currentQuestion) return;

    setIsEvaluating(true);

    try {
      const isMCQ = interviewData.currentQuestion.type === 'mcq';
      let evaluationResult;
      let selectedOptionData;
      
      if (isMCQ && interviewData.currentQuestion.options) {
        selectedOptionData = interviewData.currentQuestion.options.find(opt => opt.id === selectedOption);
        const correctOption = interviewData.currentQuestion.options.find(opt => opt.isCorrect);
        
        const isCorrect = selectedOptionData?.isCorrect || false;
        const score = isCorrect ? 100 : 0;
        const correctness = isCorrect ? 'Excellent' : 'Poor';
        
        evaluationResult = {
          correctness,
          feedback: isCorrect 
            ? 'Correct! Well done.' 
            : `Incorrect. The correct answer was option ${correctOption?.id}.`,
          correctAnswer: correctOption?.text || '',
          improvementTips: isCorrect 
            ? ['Keep up the good work!'] 
            : ['Review the topic to better understand the concept', 'Practice more questions on this topic'],
          score
        };
      } else {
        evaluationResult = await evaluateAnswer(
          interviewData.currentQuestion.question,
          answerText,
          interviewData.currentQuestion.topic
        );
      }

      setEvaluation(evaluationResult);
      
      // Store the result
      const questionResult: QuestionResult = {
        id: interviewData.currentQuestion.id,
        question: interviewData.currentQuestion.question,
        topic: interviewData.currentQuestion.topic,
        userAnswer: isMCQ ? `Option ${selectedOption}: ${selectedOptionData?.text || ''}` : answerText,
        correctness: evaluationResult.correctness,
        feedback: evaluationResult.feedback,
        correctAnswer: evaluationResult.correctAnswer,
        improvementTips: evaluationResult.improvementTips,
        score: evaluationResult.score,
        type: interviewData.currentQuestion.type,
        selectedOption: isMCQ ? selectedOption : undefined
      };
      
      setSessionResults(prev => [...prev, questionResult]);
    } catch (error) {
      console.error('Error evaluating answer:', error);
      alert('Failed to evaluate answer. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (!interviewData || !resumeData) return;

    const maxQuestions = 10;
    
    if (interviewData.questionNumber >= maxQuestions) {
      setAppState('feedback');
      return;
    }

    loadNextQuestion(
      interviewData.interviewSessionId,
      resumeData.topics,
      interviewData.questionNumber + 1
    );
  };

  const handleEndInterview = () => {
    setAppState('feedback');
  };

  const handleStartNewSession = () => {
    setAppState('upload');
    setResumeData(null);
    setInterviewData(null);
    setEvaluation(null);
    setSessionResults([]);
  };

  const handleBackToHome = () => {
    setAppState('upload');
    setResumeData(null);
    setInterviewData(null);
    setEvaluation(null);
    setSessionResults([]);
  };

  return (
    <>
      {appState === 'upload' && (
        <ResumeUpload onResumeProcessed={handleResumeProcessed} />
      )}

      {appState === 'skills' && resumeData && (
        <SkillsDisplay
          skills={resumeData.skills}
          topics={resumeData.topics}
          isLoading={isAnalyzing}
          onStartInterview={handleStartInterview}
        />
      )}

      {appState === 'interview' && interviewData && resumeData && (
        <InterviewSession
          sessionId={interviewData.interviewSessionId}
          topics={resumeData.topics}
          currentQuestionData={interviewData.currentQuestion}
          onSubmitAnswer={handleSubmitAnswer}
          isLoadingQuestion={isLoadingQuestion}
          isEvaluating={isEvaluating}
          evaluation={evaluation}
          onNextQuestion={handleNextQuestion}
          questionNumber={interviewData.questionNumber}
          onEndInterview={handleEndInterview}
          sessionResults={sessionResults}
        />
      )}

      {appState === 'feedback' && (
        <SessionFeedback
          sessionResults={sessionResults}
          onStartNewSession={handleStartNewSession}
          onBackToHome={handleBackToHome}
        />
      )}
    </>
  );
}

export default App;
