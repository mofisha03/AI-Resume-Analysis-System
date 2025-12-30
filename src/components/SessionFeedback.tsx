import { useState } from 'react';
import { Trophy, TrendingUp, Target, BookOpen, Star, BarChart3, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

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
}

interface SessionFeedbackProps {
  sessionResults: QuestionResult[];
  onStartNewSession: () => void;
  onBackToHome: () => void;
}

export function SessionFeedback({ sessionResults, onStartNewSession, onBackToHome }: SessionFeedbackProps) {
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);

  // Calculate overall statistics
  const totalQuestions = sessionResults.length;
  const excellentCount = sessionResults.filter(r => r.correctness.toLowerCase() === 'excellent').length;
  const goodCount = sessionResults.filter(r => r.correctness.toLowerCase() === 'good').length;
  const averageCount = sessionResults.filter(r => r.correctness.toLowerCase() === 'average').length;
  const poorCount = sessionResults.filter(r => r.correctness.toLowerCase() === 'poor').length;
  
  const overallScore = Math.round(sessionResults.reduce((sum, r) => sum + r.score, 0) / totalQuestions);
  
  // Topic-wise performance
  const topicPerformance = sessionResults.reduce((acc, result) => {
    if (!acc[result.topic]) {
      acc[result.topic] = { total: 0, score: 0 };
    }
    acc[result.topic].total++;
    acc[result.topic].score += result.score;
    return acc;
  }, {} as { [topic: string]: { total: number; score: number } });

  const getPerformanceLevel = (score: number) => {
    if (score >= 90) return { level: 'Excellent', color: 'text-green-600', bgColor: 'bg-green-50' };
    if (score >= 75) return { level: 'Good', color: 'text-blue-600', bgColor: 'bg-blue-50' };
    if (score >= 60) return { level: 'Average', color: 'text-yellow-600', bgColor: 'bg-yellow-50' };
    return { level: 'Needs Improvement', color: 'text-red-600', bgColor: 'bg-red-50' };
  };

  const getCorrectnessIcon = (correctness: string) => {
    switch (correctness.toLowerCase()) {
      case 'excellent':
      case 'good':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'average':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'poor':
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return null;
    }
  };

  const performance = getPerformanceLevel(overallScore);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-full mb-4">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Interview Session Complete!</h1>
          <p className="text-lg text-gray-600">Here's your comprehensive performance analysis</p>
        </div>

        {/* Overall Performance Card */}
        <div className={`${performance.bgColor} rounded-2xl shadow-xl p-8 mb-8 border-2 border-opacity-20`}>
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Star className={`w-8 h-8 ${performance.color}`} />
              <h2 className={`text-3xl font-bold ${performance.color}`}>{performance.level}</h2>
            </div>
            <div className="text-6xl font-bold text-gray-900 mb-2">{overallScore}%</div>
            <p className="text-lg text-gray-600">Overall Score</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Performance Breakdown */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <BarChart3 className="w-6 h-6 text-blue-600" />
              <h3 className="text-xl font-bold text-gray-900">Performance Breakdown</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-green-600 font-medium">Excellent</span>
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {excellentCount}/{totalQuestions}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-blue-600 font-medium">Good</span>
                <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {goodCount}/{totalQuestions}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-yellow-600 font-medium">Average</span>
                <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {averageCount}/{totalQuestions}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-red-600 font-medium">Poor</span>
                <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold">
                  {poorCount}/{totalQuestions}
                </span>
              </div>
            </div>
          </div>

          {/* Topic-wise Performance */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Target className="w-6 h-6 text-blue-600" />
              <h3 className="text-xl font-bold text-gray-900">Topic Performance</h3>
            </div>
            <div className="space-y-3">
              {Object.entries(topicPerformance).map(([topic, data]) => {
                const avgScore = Math.round(data.score / data.total);
                const topicPerf = getPerformanceLevel(avgScore);
                return (
                  <div key={topic} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-gray-700 text-sm">{topic}</span>
                      <span className={`text-sm font-semibold ${topicPerf.color}`}>{avgScore}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${avgScore >= 75 ? 'bg-green-500' : avgScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${avgScore}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Key Insights */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              <h3 className="text-xl font-bold text-gray-900">Key Insights</h3>
            </div>
            <div className="space-y-3 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="font-medium text-blue-800">Strongest Area</p>
                <p className="text-blue-600">
                  {Object.entries(topicPerformance).reduce((best, [topic, data]) => {
                    const avgScore = data.score / data.total;
                    return avgScore > (best.score || 0) ? { topic, score: avgScore } : best;
                  }, {} as any).topic || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <p className="font-medium text-yellow-800">Needs Focus</p>
                <p className="text-yellow-600">
                  {Object.entries(topicPerformance).reduce((worst, [topic, data]) => {
                    const avgScore = data.score / data.total;
                    return avgScore < (worst.score || 100) ? { topic, score: avgScore } : worst;
                  }, {} as any).topic || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="font-medium text-green-800">Questions Answered</p>
                <p className="text-green-600">{totalQuestions} Total</p>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Question Review */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="w-6 h-6 text-blue-600" />
            <h3 className="text-2xl font-bold text-gray-900">Detailed Question Review</h3>
          </div>
          
          <div className="space-y-4">
            {sessionResults.map((result, index) => (
              <div key={result.id} className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => setSelectedQuestion(selectedQuestion === index ? null : index)}
                  className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getCorrectnessIcon(result.correctness)}
                      <div>
                        <p className="font-medium text-gray-900">Question {index + 1}</p>
                        <p className="text-sm text-gray-600">{result.topic}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        result.correctness.toLowerCase() === 'excellent' ? 'bg-green-100 text-green-800' :
                        result.correctness.toLowerCase() === 'good' ? 'bg-blue-100 text-blue-800' :
                        result.correctness.toLowerCase() === 'average' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {result.correctness}
                      </span>
                      <span className="text-lg font-bold text-gray-900">{result.score}%</span>
                    </div>
                  </div>
                </button>
                
                {selectedQuestion === index && (
                  <div className="border-t border-gray-200 p-4 bg-gray-50">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Question:</h4>
                        <p className="text-gray-700">{result.question}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Your Answer:</h4>
                        <p className="text-gray-700 bg-white p-3 rounded border">{result.userAnswer}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Feedback:</h4>
                        <p className="text-gray-700">{result.feedback}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Correct Answer:</h4>
                        <p className="text-gray-700 bg-green-50 p-3 rounded border border-green-200">{result.correctAnswer}</p>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Improvement Tips:</h4>
                        <ul className="space-y-2">
                          {result.improvementTips.map((tip, tipIndex) => (
                            <li key={tipIndex} className="flex items-start gap-2">
                              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 text-blue-600 font-semibold text-xs flex-shrink-0 mt-0.5">
                                {tipIndex + 1}
                              </span>
                              <span className="text-gray-700 text-sm">{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4">
          <button
            onClick={onStartNewSession}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors shadow-lg"
          >
            Start New Session
          </button>
          <button
            onClick={onBackToHome}
            className="bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors shadow-lg"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}