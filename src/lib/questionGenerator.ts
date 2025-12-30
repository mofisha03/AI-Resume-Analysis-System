// Enhanced question generation based on skill analysis
export interface QuestionTemplate {
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  templates: string[];
}

export const QUESTION_TEMPLATES: QuestionTemplate[] = [
  {
    category: "React",
    difficulty: "beginner",
    templates: [
      "What is React and what are its key features?",
      "Explain the difference between functional and class components in React.",
      "What is JSX and why is it used in React?",
      "How do you handle events in React?",
      "What are React hooks and name a few commonly used ones?"
    ]
  },
  {
    category: "React",
    difficulty: "intermediate", 
    templates: [
      "Explain the React component lifecycle methods.",
      "What is the virtual DOM and how does it work?",
      "How do you optimize React application performance?",
      "Explain useState and useEffect hooks with examples.",
      "What is prop drilling and how can you avoid it?"
    ]
  },
  {
    category: "React",
    difficulty: "advanced",
    templates: [
      "How would you implement a custom hook for data fetching?",
      "Explain React's reconciliation algorithm.",
      "How do you handle error boundaries in React?",
      "Describe the differences between useCallback and useMemo.",
      "How would you implement server-side rendering with React?"
    ]
  },
  {
    category: "Node.js",
    difficulty: "beginner",
    templates: [
      "What is Node.js and what makes it different from browser JavaScript?",
      "Explain the event loop in Node.js.",
      "What is npm and how do you use it?",
      "How do you create a simple HTTP server in Node.js?",
      "What are modules in Node.js and how do you use them?"
    ]
  },
  {
    category: "Node.js", 
    difficulty: "intermediate",
    templates: [
      "How do you handle asynchronous operations in Node.js?",
      "Explain the difference between callbacks, promises, and async/await.",
      "What is middleware in Express.js?",
      "How do you handle file uploads in Node.js?",
      "Explain clustering in Node.js and when to use it."
    ]
  },
  {
    category: "Node.js",
    difficulty: "advanced", 
    templates: [
      "How would you implement authentication and authorization in a Node.js API?",
      "Explain memory management and garbage collection in Node.js.",
      "How do you handle database connections and connection pooling?",
      "Describe strategies for scaling Node.js applications.",
      "How would you implement real-time communication using WebSockets?"
    ]
  },
  {
    category: "Python",
    difficulty: "beginner",
    templates: [
      "What are the key features of Python?",
      "Explain the difference between lists and tuples in Python.",
      "What is a dictionary in Python and how do you use it?",
      "How do you handle exceptions in Python?",
      "What are Python decorators?"
    ]
  },
  {
    category: "Python",
    difficulty: "intermediate",
    templates: [
      "Explain list comprehensions and when to use them.",
      "What is the difference between __str__ and __repr__ methods?",
      "How do you work with files in Python?",
      "Explain generators and iterators in Python.",
      "What is the Global Interpreter Lock (GIL)?"
    ]
  },
  {
    category: "Python",
    difficulty: "advanced",
    templates: [
      "How would you implement a metaclass in Python?",
      "Explain memory management and garbage collection in Python.",
      "How do you optimize Python code for performance?",
      "Describe the difference between multiprocessing and multithreading.",
      "How would you implement a context manager?"
    ]
  },
  {
    category: "AWS",
    difficulty: "beginner", 
    templates: [
      "What is AWS and what are its core services?",
      "Explain the difference between EC2 and Lambda.",
      "What is S3 and what are its use cases?",
      "How do you secure AWS resources?",
      "What is the difference between RDS and DynamoDB?"
    ]
  },
  {
    category: "AWS",
    difficulty: "intermediate",
    templates: [
      "How do you design a scalable architecture on AWS?",
      "Explain VPC and its components.",
      "How do you implement CI/CD pipelines on AWS?",
      "What are the different storage classes in S3?",
      "How do you monitor AWS resources?"
    ]
  },
  {
    category: "AWS", 
    difficulty: "advanced",
    templates: [
      "How would you design a multi-region disaster recovery solution?",
      "Explain AWS security best practices and compliance.",
      "How do you optimize AWS costs for large-scale applications?",
      "Describe microservices architecture implementation on AWS.",
      "How would you implement a data lake solution on AWS?"
    ]
  },
  {
    category: "Machine Learning",
    difficulty: "beginner",
    templates: [
      "What is machine learning and what are its types?",
      "Explain the difference between supervised and unsupervised learning.",
      "What is overfitting and how do you prevent it?",
      "What are some common machine learning algorithms?",
      "How do you evaluate a machine learning model?"
    ]
  },
  {
    category: "Machine Learning",
    difficulty: "intermediate", 
    templates: [
      "Explain cross-validation and its importance.",
      "What is feature engineering and why is it important?",
      "How do you handle imbalanced datasets?",
      "Explain the bias-variance tradeoff.",
      "What are ensemble methods and when do you use them?"
    ]
  },
  {
    category: "Machine Learning",
    difficulty: "advanced",
    templates: [
      "How would you design an end-to-end ML pipeline?",
      "Explain different optimization algorithms used in deep learning.",
      "How do you handle concept drift in production ML systems?",
      "Describe A/B testing for machine learning models.",
      "How would you implement model versioning and monitoring?"
    ]
  },
  {
    category: "System Design",
    difficulty: "intermediate",
    templates: [
      "How would you design a URL shortening service like bit.ly?",
      "Design a chat application like WhatsApp.",
      "How would you design a social media feed?",
      "Design a file storage system like Google Drive.",
      "How would you design a notification system?"
    ]
  },
  {
    category: "System Design", 
    difficulty: "advanced",
    templates: [
      "Design a distributed cache system like Redis.",
      "How would you design a search engine like Google?",
      "Design a video streaming platform like YouTube.",
      "How would you design a ride-sharing service like Uber?",
      "Design a payment processing system like PayPal."
    ]
  },
  {
    category: "Database",
    difficulty: "beginner",
    templates: [
      "What is the difference between SQL and NoSQL databases?",
      "Explain ACID properties in databases.",
      "What are database indexes and why are they important?",
      "How do you optimize database queries?",
      "What is database normalization?"
    ]
  },
  {
    category: "Database",
    difficulty: "intermediate",
    templates: [
      "Explain different types of database joins.",
      "What is database sharding and when do you use it?",
      "How do you handle database migrations?",
      "Explain database replication and its types.",
      "What are stored procedures and when do you use them?"
    ]
  },
  {
    category: "Database",
    difficulty: "advanced",
    templates: [
      "How would you design a database schema for a complex application?",
      "Explain database partitioning strategies.",
      "How do you handle database performance tuning?",
      "Describe MVCC (Multi-Version Concurrency Control).",
      "How would you implement database backup and recovery strategies?"
    ]
  }
];

export function generateEnhancedQuestions(skills: string[], experienceLevel: 'junior' | 'mid' | 'senior' = 'mid'): string[] {
  const questions: string[] = [];
  const difficultyMap = {
    'junior': 'beginner',
    'mid': 'intermediate', 
    'senior': 'advanced'
  } as const;
  
  const targetDifficulty = difficultyMap[experienceLevel];
  
  // Generate questions for each skill
  skills.forEach(skill => {
    const matchingTemplates = QUESTION_TEMPLATES.filter(template => 
      template.category.toLowerCase() === skill.toLowerCase() ||
      skill.toLowerCase().includes(template.category.toLowerCase()) ||
      template.category.toLowerCase().includes(skill.toLowerCase())
    );
    
    if (matchingTemplates.length > 0) {
      // Prefer target difficulty, but include others if needed
      const preferredTemplates = matchingTemplates.filter(t => t.difficulty === targetDifficulty);
      const templatesToUse = preferredTemplates.length > 0 ? preferredTemplates : matchingTemplates;
      
      templatesToUse.forEach(template => {
        // Add 1-2 questions per skill category
        const questionsToAdd = Math.min(2, template.templates.length);
        for (let i = 0; i < questionsToAdd; i++) {
          if (template.templates[i]) {
            questions.push(template.templates[i]);
          }
        }
      });
    } else {
      // Generate generic questions for unmatched skills
      questions.push(`Tell me about your experience with ${skill}.`);
      questions.push(`How would you use ${skill} in a real-world project?`);
    }
  });
  
  // Add some general questions
  const generalQuestions = [
    "Tell me about a challenging project you worked on recently.",
    "How do you stay updated with new technologies?",
    "Describe a time when you had to learn a new technology quickly.",
    "How do you approach debugging complex issues?",
    "What's your experience with code reviews and collaboration?"
  ];
  
  questions.push(...generalQuestions.slice(0, 3));
  
  // Remove duplicates and limit total questions
  const uniqueQuestions = [...new Set(questions)];
  return uniqueQuestions.slice(0, 15); // Limit to 15 questions
}

export function categorizeQuestionsByDifficulty(questions: string[]): {
  beginner: string[];
  intermediate: string[];
  advanced: string[];
} {
  const categorized = {
    beginner: [] as string[],
    intermediate: [] as string[],
    advanced: [] as string[]
  };
  
  questions.forEach(question => {
    // Simple heuristic to categorize questions
    const questionLower = question.toLowerCase();
    
    if (questionLower.includes('implement') || 
        questionLower.includes('design') || 
        questionLower.includes('optimize') ||
        questionLower.includes('architecture')) {
      categorized.advanced.push(question);
    } else if (questionLower.includes('explain') || 
               questionLower.includes('difference') ||
               questionLower.includes('how do you') ||
               questionLower.includes('when do you')) {
      categorized.intermediate.push(question);
    } else {
      categorized.beginner.push(question);
    }
  });
  
  return categorized;
}