import { CheckCircle, ArrowRight, Loader2 } from 'lucide-react';

interface SkillsDisplayProps {
  skills: string[];
  topics: string[];
  isLoading: boolean;
  onStartInterview: () => void;
}

export function SkillsDisplay({ skills, topics, isLoading, onStartInterview }: SkillsDisplayProps) {
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-6">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-spin" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Analyzing Your Resume
          </h2>
          <p className="text-gray-600">
            Our AI is extracting skills and preparing interview questions...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
      <div className="max-w-4xl mx-auto py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full mb-4">
            <CheckCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Resume Analysis Complete
          </h1>
          <p className="text-lg text-gray-600">
            We've identified your key skills and prepared interview topics
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <span className="w-8 h-8 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mr-3 text-sm font-bold">
                {skills.length}
              </span>
              Skills Identified
            </h2>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium border border-blue-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <span className="w-8 h-8 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mr-3 text-sm font-bold">
                {topics.length}
              </span>
              Interview Topics
            </h2>
            <div className="space-y-2">
              {topics.map((topic, index) => (
                <div
                  key={index}
                  className="flex items-center p-3 bg-purple-50 rounded-lg border border-purple-200"
                >
                  <span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-xs font-bold mr-3 flex-shrink-0">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-purple-900">{topic}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-3">
            Ready to Start Your Interview?
          </h3>
          <p className="text-gray-600 mb-6">
            You'll be asked questions based on the topics identified in your resume.
            Answer to the best of your ability and receive instant feedback.
          </p>
          <button
            onClick={onStartInterview}
            className="bg-blue-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2 text-lg shadow-lg hover:shadow-xl"
          >
            Start Interview Practice
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
