import { useState } from 'react';
import { ResumeUpload } from './components/ResumeUpload';
import { SkillsDisplay } from './components/SkillsDisplay';
import { InterviewSession } from './components/InterviewSession';
import { analyzeResume, generateQuestion, evaluateAnswer } from './lib/api';

type AppState = 'upload' | 'skills' | 'interview' | 'complete';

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
  } | null;
  questionNumber: number;
}

interface Evaluation {
  correctness: string;
  feedback: string;
  correctAnswer: string;
  improvementTips: string[];
}

function App() {
  const [appState, setAppState] = useState<AppState>('upload');
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [interviewData, setInterviewData] = useState<InterviewData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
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
      const randomTopic = topics[Math.floor(Math.random() * topics.length)];
      const questionResult = await generateQuestion(randomTopic);

      const questionId = Date.now().toString();

      setInterviewData({
        interviewSessionId,
        currentQuestion: {
          id: questionId,
          topic: randomTopic,
          question: questionResult.question,
        },
        questionNumber,
      });
    } catch (error) {
      console.error('Error loading question:', error);
      alert('Failed to load question. Please try again.');
    } finally {
      setIsLoadingQuestion(false);
    }
  };

  const handleSubmitAnswer = async (answerText: string) => {
    if (!interviewData?.currentQuestion) return;

    setIsEvaluating(true);

    try {
      const evaluationResult = await evaluateAnswer(
        interviewData.currentQuestion.question,
        answerText,
        interviewData.currentQuestion.topic
      );

      setEvaluation(evaluationResult);
    } catch (error) {
      console.error('Error evaluating answer:', error);
      alert('Failed to evaluate answer. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (!interviewData || !resumeData) return;

    loadNextQuestion(
      interviewData.interviewSessionId,
      resumeData.topics,
      interviewData.questionNumber + 1
    );
  };

  const handleEndInterview = async () => {
    setAppState('upload');
    setResumeData(null);
    setInterviewData(null);
    setEvaluation(null);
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
        />
      )}
    </>
  );
}

export default App;
