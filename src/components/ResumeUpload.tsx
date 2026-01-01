import { useState } from 'react';
import { Upload, FileText, Loader2 } from 'lucide-react';
import { extractTextFromPDF } from '../lib/pdfParser';

interface ResumeUploadProps {
  onResumeProcessed: (resumeText: string) => void;
}

export function ResumeUpload({ onResumeProcessed }: ResumeUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileName, setFileName] = useState<string>('');

  const handleFile = async (file: File) => {
    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('File size must be less than 10MB');
      return;
    }

    setIsProcessing(true);
    setFileName(file.name);

    try {
      const text = await extractTextFromPDF(file);
      console.log('=== NEW RESUME UPLOAD ===');
      console.log('File name:', file.name);
      console.log('Extracted text length:', text.length);
      console.log('Text preview:', text.substring(0, 300));
      console.log('Timestamp:', new Date().toISOString());
      
      if (text.length < 50) {
        throw new Error('Resume content appears to be insufficient. Please ensure your PDF contains readable text with skills and experience details.');
      }
      
      // Enhanced resume content validation
      const resumeScore = validateResumeContent(text);
      console.log('Resume validation score:', resumeScore);
      
      if (resumeScore.score < 10) {
        const suggestions = resumeScore.missingSections.length > 0 
          ? `\n\nSuggestions: Your resume should include ${resumeScore.missingSections.join(', ')} sections.`
          : '';
        throw new Error(`Resume content quality is low (score: ${resumeScore.score}/100). Please ensure your PDF contains standard resume sections like skills, experience, and education.${suggestions}`);
      }
      
      if (resumeScore.score < 50) {
        console.warn(`Resume quality could be improved (score: ${resumeScore.score}/100). Missing: ${resumeScore.missingSections.join(', ')}`);
      }
      
      // Add metadata for better analysis
      const textWithMetadata = `${text}\n\n[Uploaded at: ${new Date().toISOString()}]\n[Quality Score: ${resumeScore.score}]`;
      onResumeProcessed(textWithMetadata);
    } catch (error) {
      console.error('Error processing PDF:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process PDF';
      alert(errorMessage);
      setIsProcessing(false);
      setFileName('');
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-6">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            AI Interview Preparation
          </h1>
          <p className="text-lg text-gray-600">
            Upload your resume and let AI create personalized interview questions
          </p>
        </div>

        <div
          className={`
            bg-white rounded-2xl shadow-xl p-12 border-2 border-dashed transition-all
            ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
            ${isProcessing ? 'opacity-50 pointer-events-none' : 'hover:border-blue-400'}
          `}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="text-center">
            {isProcessing ? (
              <>
                <Loader2 className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-spin" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  Processing {fileName}...
                </p>
                <p className="text-sm text-gray-500">
                  Extracting text from your resume
                </p>
              </>
            ) : (
              <>
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  Drop your resume here
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  or click to browse files
                </p>
                <label className="inline-block">
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileInput}
                    className="hidden"
                  />
                  <span className="cursor-pointer bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors inline-block">
                    Choose PDF File
                  </span>
                </label>
                <p className="text-xs text-gray-400 mt-4">
                  Supported format: PDF (Max 10MB)
                </p>
              </>
            )}
          </div>
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h3 className="font-semibold text-gray-900 mb-3">How it works:</h3>
          <ol className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-semibold mr-3 flex-shrink-0">
                1
              </span>
              <span>Upload your resume in PDF format</span>
            </li>
            <li className="flex items-start">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-semibold mr-3 flex-shrink-0">
                2
              </span>
              <span>AI analyzes your skills and experience</span>
            </li>
            <li className="flex items-start">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-semibold mr-3 flex-shrink-0">
                3
              </span>
              <span>Get personalized interview questions</span>
            </li>
            <li className="flex items-start">
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-600 font-semibold mr-3 flex-shrink-0">
                4
              </span>
              <span>Receive instant feedback and improvement tips</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// Enhanced resume content validation
function validateResumeContent(text: string): { score: number; missingSections: string[] } {
  const lowerText = text.toLowerCase();
  let score = 0;
  const missingSections: string[] = [];
  
  // Essential sections (15 points each)
  const essentialSections = [
    { name: 'Skills', patterns: [/skills?/i, /technical/i, /competencies/i, /technologies/i, /programming/i, /software/i] },
    { name: 'Experience', patterns: [/experience/i, /work/i, /employment/i, /professional/i, /job/i, /position/i, /role/i] },
    { name: 'Education', patterns: [/education/i, /academic/i, /degree/i, /university/i, /college/i, /school/i, /bachelor/i, /master/i] }
  ];
  
  essentialSections.forEach(section => {
    const hasSection = section.patterns.some(pattern => pattern.test(text));
    if (hasSection) {
      score += 15;
    } else {
      missingSections.push(section.name);
    }
  });
  
  // Contact information (5 points each)
  const contactPatterns = [
    { name: 'Email', pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/ },
    { name: 'Phone', pattern: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b|\(\d{3}\)\s*\d{3}[-.]?\d{4}/ }
  ];
  
  contactPatterns.forEach(contact => {
    if (contact.pattern.test(text)) {
      score += 5;
    } else {
      missingSections.push(contact.name);
    }
  });
  
  // Technical content indicators (3 points each, max 30)
  const techIndicators = [
    /programming|software|development|engineer/i,
    /javascript|python|java|react|angular|vue|node/i,
    /database|sql|mysql|mongodb|postgresql/i,
    /cloud|aws|azure|docker|kubernetes/i,
    /api|rest|graphql|microservices/i,
    /git|github|version\s+control/i,
    /agile|scrum|project\s+management/i,
    /testing|qa|quality\s+assurance/i,
    /html|css|frontend|backend/i,
    /framework|library|tool/i
  ];
  
  let techScore = 0;
  techIndicators.forEach(pattern => {
    if (pattern.test(text) && techScore < 30) {
      techScore += 3;
    }
  });
  score += techScore;
  
  // Length bonus (max 20 points)
  if (text.length > 200) score += 5;
  if (text.length > 500) score += 5;
  if (text.length > 1000) score += 10;
  
  // General resume words (2 points each, max 10)
  const resumeWords = [/resume/i, /cv/i, /profile/i, /summary/i, /objective/i];
  let wordScore = 0;
  resumeWords.forEach(pattern => {
    if (pattern.test(text) && wordScore < 10) {
      wordScore += 2;
    }
  });
  score += wordScore;
  
  return { score: Math.min(100, score), missingSections };
}
