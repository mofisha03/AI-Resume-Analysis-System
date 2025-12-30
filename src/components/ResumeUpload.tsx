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
      console.log('Extracted text length:', text.length);
      console.log('Text preview:', text.substring(0, 200));
      
      if (text.length < 50) {
        throw new Error('Resume content appears to be insufficient. Please ensure your PDF contains readable text with skills and experience details.');
      }
      
      // Validate that the text contains resume-like content
      const hasResumeContent = /(?:skill|experience|education|work|project|summary|objective)/i.test(text);
      if (!hasResumeContent) {
        console.warn('Resume may not contain standard sections, but proceeding with analysis');
      }
      
      onResumeProcessed(text);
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
