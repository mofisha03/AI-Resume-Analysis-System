import { useState, useEffect } from 'react';
import { Send, Loader2, MessageSquare, CheckCircle2, XCircle, AlertCircle, Clock, Award } from 'lucide-react';

interface MCQOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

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

interface InterviewSessionProps {
  sessionId: string;
  topics: string[];
  currentQuestionData: {
    id: string;
    topic: string;
    question: string;
    type?: 'mcq' | 'open';
    options?: MCQOption[];
  } | null;
  onSubmitAnswer: (answer: string, selectedOption?: string) => void;
  isLoadingQuestion: boolean;
  isEvaluating: boolean;
  evaluation: {
    correctness: string;
    feedback: string;
    correctAnswer: string;
    improvementTips: string[];
    score: number;
  } | null;
  onNextQuestion: () => void;
  questionNumber: number;
  onEndInterview: () => void;
  sessionResults: QuestionResult[];
}

export function InterviewSession({
  currentQuestionData,
  onSubmitAnswer,
  isLoadingQuestion,
  isEvaluating,
  evaluation,
  onNextQuestion,
  questionNumber,
  onEndInterview,
  sessionResults,
}: InterviewSessionProps) {
  const [answer, setAnswer] = useState('');
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [startTime, setStartTime] = useState<Date>(new Date());
  const [questionStartTime, setQuestionStartTime] = useState<Date>(new Date());

  useEffect(() => {
    if (evaluation) {
      setAnswer('');
      setSelectedOption('');
    }
  }, [evaluation]);

  useEffect(() => {
    if (currentQuestionData) {
      setQuestionStartTime(new Date());
    }
  }, [currentQuestionData]);

  const currentScore = sessionResults && sessionResults.length > 0 
    ? Math.round(sessionResults.reduce((sum, r) => sum + r.score, 0) / sessionResults.length)
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isMCQ = currentQuestionData?.type === 'mcq';
    
    if (isMCQ && selectedOption && !isEvaluating) {
      onSubmitAnswer('', selectedOption);
    } else if (!isMCQ && answer.trim() && !isEvaluating) {
      onSubmitAnswer(answer.trim());
    }
  };

  const getCorrectnessColor = (correctness: string) => {
    switch (correctness.toLowerCase()) {
      case 'excellent':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'good':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'average':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'poor':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCorrectnessIcon = (correctness: string) => {
    switch (correctness.toLowerCase()) {
      case 'excellent':
      case 'good':
        return <CheckCircle2 className="w-6 h-6" />;
      case 'average':
        return <AlertCircle className="w-6 h-6" />;
      case 'poor':
        return <XCircle className="w-6 h-6" />;
      default:
        return <MessageSquare className="w-6 h-6" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Interview Practice Session
            </h1>
            <p className="text-gray-600 mt-1">
              Question {questionNumber} of 10 {sessionResults && sessionResults.length > 0 && `• Current Score: ${currentScore}%`}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {sessionResults && sessionResults.length > 0 && (
              <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow">
                <Award className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-900">{currentScore}%</span>
              </div>
            )}
            <button
              onClick={onEndInterview}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-white transition-colors"
            >
              End Session
            </button>
          </div>
        </div>

        {isLoadingQuestion ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <Loader2 className="w-12 h-12 text-blue-600 mx-auto mb-4 animate-spin" />
            <p className="text-gray-600">Generating your next question...</p>
          </div>
        ) : currentQuestionData && !evaluation ? (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  {currentQuestionData.topic}
                </span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                {currentQuestionData.question}
              </h2>

              <form onSubmit={handleSubmit}>
                {currentQuestionData.type === 'mcq' && currentQuestionData.options ? (
                  <div className="space-y-4">
                    {currentQuestionData.options.map((option) => (
                      <label
                        key={option.id}
                        className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                          selectedOption === option.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-300 hover:border-gray-400'
                        }`}
                      >
                        <input
                          type="radio"
                          name="mcq-option"
                          value={option.id}
                          checked={selectedOption === option.id}
                          onChange={(e) => setSelectedOption(e.target.value)}
                          disabled={isEvaluating}
                          className="w-5 h-5 text-blue-600 mr-4"
                        />
                        <span className="text-lg">
                          <strong>{option.id}.</strong> {option.text}
                        </span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type your answer here..."
                    className="w-full p-4 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all resize-none"
                    rows={8}
                    disabled={isEvaluating}
                  />
                )}

                <div className="mt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={
                      (currentQuestionData?.type === 'mcq' ? !selectedOption : !answer.trim()) || 
                      isEvaluating
                    }
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                  >
                    {isEvaluating ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        Submit Answer
                        <Send className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : evaluation ? (
          <div className="space-y-6">
            <div className={`bg-white rounded-2xl shadow-xl p-8 border-2 ${getCorrectnessColor(evaluation.correctness)}`}>
              <div className="flex items-center gap-3 mb-4">
                {getCorrectnessIcon(evaluation.correctness)}
                <h2 className="text-2xl font-bold">
                  {evaluation.correctness}
                </h2>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Individual Question Feedback</h3>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>Question {questionNumber} of Session</span>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Feedback</h4>
                  <p className="text-gray-700 leading-relaxed">{evaluation.feedback}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Score</h4>
                  <div className="flex items-center gap-3">
                    <div className="text-3xl font-bold text-blue-600">{evaluation.score}%</div>
                    <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      evaluation.score >= 90 ? 'bg-green-100 text-green-800' :
                      evaluation.score >= 75 ? 'bg-blue-100 text-blue-800' :
                      evaluation.score >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {evaluation.correctness}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-3">Correct Answer</h3>
              <p className="text-gray-700 leading-relaxed">{evaluation.correctAnswer}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Improvement Tips</h3>
              <ul className="space-y-3">
                {evaluation.improvementTips.map((tip, index) => (
                  <li key={index} className="flex items-start">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-semibold mr-3 flex-shrink-0 text-sm">
                      {index + 1}
                    </span>
                    <span className="text-gray-700">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-center gap-4">
              <button
                onClick={onNextQuestion}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
              >
                Next Question
              </button>
              <button
                onClick={onEndInterview}
                className="bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors shadow-lg"
              >
                End Interview
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
