// Enhanced PDF text extraction with improved accuracy
export async function extractTextFromPDF(file: File): Promise<string> {
  console.log('Starting enhanced PDF extraction for:', file.name);
  
  const results: { method: string; text: string; score: number }[] = [];
  
  // Method 1: PDF.js extraction
  try {
    const pdfText = await extractWithPDFJS(file);
    if (pdfText && pdfText.length > 50) {
      const score = calculateTextQuality(pdfText);
      results.push({ method: 'PDF.js', text: pdfText, score });
      console.log('PDF.js extraction - length:', pdfText.length, 'score:', score);
    }
  } catch (error) {
    console.log('PDF.js failed:', error);
  }
  
  // Method 2: Enhanced buffer parsing
  try {
    const bufferText = await extractWithBufferParsing(file);
    if (bufferText && bufferText.length > 50) {
      const score = calculateTextQuality(bufferText);
      results.push({ method: 'Buffer', text: bufferText, score });
      console.log('Buffer parsing - length:', bufferText.length, 'score:', score);
    }
  } catch (error) {
    console.log('Buffer parsing failed:', error);
  }
  
  // Method 3: Pattern-based extraction
  try {
    const patternText = await extractWithPatterns(file);
    if (patternText && patternText.length > 30) {
      const score = calculateTextQuality(patternText);
      results.push({ method: 'Pattern', text: patternText, score });
      console.log('Pattern extraction - length:', patternText.length, 'score:', score);
    }
  } catch (error) {
    console.log('Pattern extraction failed:', error);
  }
  
  if (results.length === 0) {
    throw new Error('Unable to extract readable text from PDF. Please ensure your PDF contains selectable text or try a different PDF format.');
  }
  
  // Select best result based on quality score
  const bestResult = results.reduce((best, current) => 
    current.score > best.score ? current : best
  );
  
  console.log(`Selected ${bestResult.method} method with score ${bestResult.score}`);
  return bestResult.text;
}

// Method 1: Enhanced PDF.js extraction with better text positioning
async function extractWithPDFJS(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');
  
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.js',
    import.meta.url
  ).toString();
  
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ 
    data: arrayBuffer,
    verbosity: 0 // Reduce console noise
  }).promise;
  
  let fullText = '';
  
  for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 10); pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    
    // Sort items by position for better text flow
    const sortedItems = textContent.items.sort((a: any, b: any) => {
      const yDiff = Math.abs(a.transform[5] - b.transform[5]);
      if (yDiff < 5) { // Same line
        return a.transform[4] - b.transform[4]; // Sort by x position
      }
      return b.transform[5] - a.transform[5]; // Sort by y position (top to bottom)
    });
    
    let pageText = '';
    let lastY = null;
    
    for (const item of sortedItems) {
      const currentY = item.transform[5];
      const text = item.str.trim();
      
      if (!text) continue;
      
      // Add line break for new lines
      if (lastY !== null && Math.abs(currentY - lastY) > 5) {
        pageText += '\n';
      } else if (pageText && !pageText.endsWith(' ')) {
        pageText += ' ';
      }
      
      pageText += text;
      lastY = currentY;
    }
    
    fullText += pageText + '\n\n';
  }
  
  return cleanExtractedText(fullText);
}

// Method 2: Enhanced buffer parsing with better text extraction
async function extractWithBufferParsing(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  
  // Try multiple encodings
  const encodings = ['utf-8', 'latin1', 'ascii'];
  let bestText = '';
  let bestScore = 0;
  
  for (const encoding of encodings) {
    try {
      const decoder = new TextDecoder(encoding, { fatal: false });
      const pdfString = decoder.decode(uint8Array);
      
      let extractedText = '';
      
      // Enhanced extraction patterns with better text handling
      const patterns = [
        // Text in parentheses (most common)
        /\(([^)]{2,200})\)/g,
        // Text in angle brackets
        /<([^>]{2,200})>/g,
        // Text after Tj/TJ commands
        /T[jJ]\s*[\[\(]([^\]\)]{2,200})[\]\)]/g,
        // Text between BT and ET blocks
        /BT\s+([^]*?)\s+ET/g,
        // Stream content
        /stream\s+([^]*?)\s+endstream/g
      ];
      
      patterns.forEach(pattern => {
        let match;
        while ((match = pattern.exec(pdfString)) !== null) {
          let text = match[1]
            .replace(/\\n/g, '\n')
            .replace(/\\r/g, '\n')
            .replace(/\\t/g, ' ')
            .replace(/\\\(/g, '(')
            .replace(/\\\)/g, ')')
            .replace(/\\\\/g, '\\')
            .replace(/\\([0-7]{3})/g, (_, octal) => String.fromCharCode(parseInt(octal, 8)))
            .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
            .trim();
          
          if (isValidText(text)) {
            extractedText += text + ' ';
          }
        }
      });
      
      const score = calculateTextQuality(extractedText);
      if (score > bestScore) {
        bestText = extractedText;
        bestScore = score;
      }
    } catch (error) {
      continue;
    }
  }
  
  return cleanExtractedText(bestText);
}

// Method 3: Pattern-based extraction for specific resume content
async function extractWithPatterns(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const pdfString = decoder.decode(uint8Array);
  
  // Look for resume-specific patterns
  const resumePatterns = [
    // Skills section
    /(?:skills?|technical\s+skills?|core\s+competencies)[:\s]*([^]{50,500}?)(?=\n\s*[A-Z]|$)/gi,
    // Experience section
    /(?:experience|work\s+experience|professional\s+experience)[:\s]*([^]{100,800}?)(?=\n\s*[A-Z]|$)/gi,
    // Education section
    /(?:education|academic|qualifications?)[:\s]*([^]{50,300}?)(?=\n\s*[A-Z]|$)/gi,
    // Contact info
    /(?:email|phone|linkedin|github)[:\s]*([^]{10,100}?)(?=\n|$)/gi,
    // Programming languages
    /(java|python|javascript|react|node|angular|vue|spring|django|flask|mysql|mongodb|aws|azure|docker|kubernetes|git)/gi
  ];
  
  let extractedText = '';
  
  resumePatterns.forEach(pattern => {
    const matches = [...pdfString.matchAll(pattern)];
    matches.forEach(match => {
      if (match[1]) {
        extractedText += match[1].trim() + '\n';
      }
    });
  });
  
  return cleanExtractedText(extractedText);
}

// Calculate text quality score for method selection
function calculateTextQuality(text: string): number {
  if (!text || text.length < 10) return 0;
  
  let score = 0;
  const lowerText = text.toLowerCase();
  
  // Resume-specific keywords boost score
  const resumeKeywords = [
    'experience', 'skills', 'education', 'work', 'project', 'summary',
    'objective', 'employment', 'qualification', 'achievement', 'responsibility',
    'programming', 'software', 'development', 'engineer', 'manager', 'analyst',
    'university', 'college', 'degree', 'certification', 'training'
  ];
  
  resumeKeywords.forEach(keyword => {
    const matches = (lowerText.match(new RegExp(keyword, 'g')) || []).length;
    score += matches * 10;
  });
  
  // Technical skills boost
  const techKeywords = [
    'javascript', 'python', 'java', 'react', 'angular', 'vue', 'node',
    'sql', 'mysql', 'mongodb', 'aws', 'azure', 'docker', 'kubernetes',
    'git', 'agile', 'scrum', 'api', 'rest', 'graphql'
  ];
  
  techKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) score += 15;
  });
  
  // Penalize garbage content
  const garbageRatio = (text.match(/[^a-zA-Z0-9\s.,;:()\-]/g) || []).length / text.length;
  score -= garbageRatio * 100;
  
  // Reward proper sentence structure
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
  score += sentences.length * 2;
  
  // Reward email/phone patterns
  if (/@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)) score += 20;
  if (/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/.test(text)) score += 15;
  
  return Math.max(0, score);
}

// Enhanced text validation
function isValidText(text: string): boolean {
  if (!text || text.length < 2) return false;
  
  // Must contain letters
  if (!/[a-zA-Z]/.test(text)) return false;
  
  // Filter out common garbage patterns
  const garbagePatterns = [
    /^[\d\s.\-_]+$/,  // Only numbers, spaces, and basic punctuation
    /^[^a-zA-Z]*$/,  // No letters at all
    /^[A-Z]{4,}\d*$/,  // All caps with optional numbers (likely codes)
    /^\d+(\.\d+)*$/,  // Version numbers or coordinates
    /^[\x00-\x1F\x7F-\x9F]+$/,  // Control characters
    /obj\s*\d+|endobj|stream|endstream|xref/,  // PDF structure
    /^(true|false|null)$/i,  // JSON primitives
    /^\s*[{}\[\]()]+\s*$/,  // Only brackets/parentheses
    /^\s*[,;:.\-_=+*\/\\]+\s*$/,  // Only punctuation
  ];
  
  if (garbagePatterns.some(pattern => pattern.test(text))) return false;
  
  // Check for reasonable character distribution
  const letterCount = (text.match(/[a-zA-Z]/g) || []).length;
  const totalCount = text.length;
  const letterRatio = letterCount / totalCount;
  
  // At least 30% letters for valid text
  return letterRatio >= 0.3;
}

// Enhanced text cleaning with better formatting preservation
function cleanExtractedText(text: string): string {
  if (!text) return '';
  
  return text
    // Remove PDF artifacts and commands
    .replace(/\b(obj|endobj|stream|endstream|xref)\b/g, '')
    .replace(/\d+\s+\d+\s+obj/g, '')
    .replace(/\/[A-Z][a-zA-Z0-9]*(?:\s+\d+(?:\.\d+)?)*\s*/g, '') // PDF commands
    .replace(/<<[^>]*>>/g, '') // PDF dictionaries
    .replace(/\[\s*\d+(?:\s+\d+)*\s*\]/g, '') // Number arrays
    
    // Clean encoding artifacts
    .replace(/\\[nrt]/g, ' ')
    .replace(/\\u[0-9a-fA-F]{4}/g, ' ')
    .replace(/\\[0-7]{3}/g, ' ')
    .replace(/\\./g, '')
    
    // Normalize whitespace while preserving structure
    .replace(/[ \t]+/g, ' ')  // Multiple spaces/tabs to single space
    .replace(/\n\s*\n\s*\n/g, '\n\n')  // Multiple newlines to double newline
    .replace(/\n\s+/g, '\n')  // Remove leading spaces on new lines
    
    // Fix word boundaries and spacing
    .replace(/([a-z])([A-Z])/g, '$1 $2')  // camelCase separation
    .replace(/(\w)(\d)/g, '$1 $2')  // word-number separation
    .replace(/(\d)([A-Z])/g, '$1 $2')  // number-word separation
    .replace(/([a-z])\.([A-Z])/g, '$1. $2')  // sentence separation
    
    // Normalize bullet points and lists
    .replace(/[•·▪▫▶‣⁃→]/g, '• ')
    .replace(/^\s*[-*+]\s+/gm, '• ')  // Convert various bullets
    .replace(/^\s*\d+\.\s+/gm, '• ')  // Convert numbered lists
    
    // Clean up punctuation
    .replace(/[.,;:]{2,}/g, '.')  // Multiple punctuation
    .replace(/\s+([.,;:])/g, '$1')  // Space before punctuation
    .replace(/([.,;:])([A-Za-z])/g, '$1 $2')  // Space after punctuation
    
    // Remove standalone numbers and codes that aren't useful
    .replace(/\b\d{4,}\b/g, '')  // Long numbers (likely IDs)
    .replace(/\b[A-Z]{3,}\d+\b/g, '')  // Codes like ABC123
    
    // Final cleanup
    .replace(/\s+/g, ' ')  // Normalize all whitespace
    .replace(/\n\s*\n/g, '\n\n')  // Clean paragraph breaks
    .trim();
}