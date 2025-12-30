// Skill validation and enhancement for better resume analysis
export interface SkillCategory {
  category: string;
  skills: string[];
}

export const SKILL_DATABASE: SkillCategory[] = [
  {
    category: "Frontend Development",
    skills: ["React", "Angular", "Vue.js", "JavaScript", "TypeScript", "HTML5", "CSS3", "SASS", "SCSS", "Bootstrap", "Tailwind CSS", "Material-UI", "Ant Design", "jQuery", "Webpack", "Vite", "Next.js", "Nuxt.js", "Svelte", "Ember.js"]
  },
  {
    category: "Backend Development", 
    skills: ["Node.js", "Express.js", "Python", "Django", "Flask", "FastAPI", "Java", "Spring Boot", "Spring Framework", "C#", ".NET", "ASP.NET", "PHP", "Laravel", "Symfony", "Ruby", "Ruby on Rails", "Go", "Gin", "Rust", "Actix", "Kotlin", "Scala"]
  },
  {
    category: "Databases",
    skills: ["MySQL", "PostgreSQL", "MongoDB", "Redis", "SQLite", "Oracle", "SQL Server", "DynamoDB", "Cassandra", "Elasticsearch", "Neo4j", "InfluxDB", "CouchDB", "MariaDB", "Firebase", "Supabase"]
  },
  {
    category: "Cloud Platforms",
    skills: ["AWS", "Amazon Web Services", "Azure", "Microsoft Azure", "Google Cloud Platform", "GCP", "Digital Ocean", "Heroku", "Vercel", "Netlify", "Firebase", "Cloudflare", "Linode", "Vultr"]
  },
  {
    category: "AWS Services",
    skills: ["EC2", "S3", "Lambda", "RDS", "DynamoDB", "CloudFormation", "CloudWatch", "IAM", "VPC", "Route 53", "CloudFront", "API Gateway", "SQS", "SNS", "ECS", "EKS", "Elastic Beanstalk", "SageMaker", "Redshift", "EMR"]
  },
  {
    category: "DevOps & Tools",
    skills: ["Docker", "Kubernetes", "Jenkins", "GitLab CI/CD", "GitHub Actions", "Terraform", "Ansible", "Chef", "Puppet", "Vagrant", "Nginx", "Apache", "Linux", "Ubuntu", "CentOS", "Shell Scripting", "Bash", "PowerShell"]
  },
  {
    category: "Mobile Development",
    skills: ["React Native", "Flutter", "iOS", "Android", "Swift", "Kotlin", "Objective-C", "Java", "Xamarin", "Ionic", "Cordova", "PhoneGap", "Unity", "Unreal Engine"]
  },
  {
    category: "Data Science & ML",
    skills: ["Python", "R", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Keras", "Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Plotly", "Jupyter", "Apache Spark", "Hadoop", "Kafka", "MLflow", "Kubeflow", "Computer Vision", "NLP", "Natural Language Processing"]
  },
  {
    category: "Testing",
    skills: ["Jest", "Mocha", "Chai", "Cypress", "Selenium", "Playwright", "Puppeteer", "JUnit", "TestNG", "PyTest", "RSpec", "Jasmine", "Karma", "Enzyme", "React Testing Library", "Postman", "Insomnia"]
  },
  {
    category: "Version Control",
    skills: ["Git", "GitHub", "GitLab", "Bitbucket", "SVN", "Mercurial", "Perforce", "Azure DevOps", "SourceTree", "GitKraken"]
  },
  {
    category: "API Technologies",
    skills: ["REST API", "RESTful", "GraphQL", "SOAP", "gRPC", "WebSocket", "Socket.io", "OpenAPI", "Swagger", "Postman", "Insomnia", "API Gateway", "Microservices"]
  },
  {
    category: "Authentication & Security",
    skills: ["OAuth", "JWT", "SAML", "LDAP", "Active Directory", "Auth0", "Firebase Auth", "Passport.js", "Spring Security", "HTTPS", "SSL/TLS", "OWASP", "Penetration Testing", "Vulnerability Assessment"]
  },
  {
    category: "Methodologies",
    skills: ["Agile", "Scrum", "Kanban", "DevOps", "CI/CD", "TDD", "Test Driven Development", "BDD", "Behavior Driven Development", "Waterfall", "Lean", "Six Sigma", "Code Review", "Pair Programming"]
  },
  {
    category: "Soft Skills",
    skills: ["Leadership", "Team Management", "Communication", "Problem Solving", "Critical Thinking", "Project Management", "Time Management", "Mentoring", "Public Speaking", "Technical Writing", "Collaboration", "Adaptability", "Innovation", "Strategic Planning"]
  }
];

export function enhanceSkillExtraction(rawSkills: string[]): string[] {
  const enhancedSkills = new Set<string>();
  
  // Normalize and validate skills
  rawSkills.forEach(skill => {
    const normalizedSkill = normalizeSkill(skill);
    if (normalizedSkill) {
      // Check if it matches any known skill
      const matchedSkill = findMatchingSkill(normalizedSkill);
      if (matchedSkill) {
        enhancedSkills.add(matchedSkill);
      } else if (normalizedSkill.length > 2) {
        enhancedSkills.add(normalizedSkill);
      }
    }
  });
  
  return Array.from(enhancedSkills);
}

export function extractImplicitSkills(resumeText: string): string[] {
  const implicitSkills = new Set<string>();
  const text = resumeText.toLowerCase();
  
  // Patterns that imply certain skills
  const implicitPatterns = [
    { pattern: /web application|web app|website/g, skills: ["Web Development", "HTML", "CSS", "JavaScript"] },
    { pattern: /mobile app|android|ios/g, skills: ["Mobile Development"] },
    { pattern: /database design|sql|queries/g, skills: ["Database Design", "SQL"] },
    { pattern: /api development|rest|restful/g, skills: ["API Development", "REST API"] },
    { pattern: /cloud deployment|aws|azure|gcp/g, skills: ["Cloud Computing"] },
    { pattern: /machine learning|ml|ai|artificial intelligence/g, skills: ["Machine Learning", "Artificial Intelligence"] },
    { pattern: /data analysis|analytics|visualization/g, skills: ["Data Analysis", "Data Visualization"] },
    { pattern: /microservices|distributed systems/g, skills: ["Microservices", "System Architecture"] },
    { pattern: /ci\/cd|continuous integration|continuous deployment/g, skills: ["CI/CD", "DevOps"] },
    { pattern: /unit test|testing|test automation/g, skills: ["Unit Testing", "Test Automation"] },
    { pattern: /agile|scrum|sprint/g, skills: ["Agile", "Scrum"] },
    { pattern: /team lead|leadership|mentor/g, skills: ["Leadership", "Team Management", "Mentoring"] },
    { pattern: /project management|project coordination/g, skills: ["Project Management"] }
  ];
  
  implicitPatterns.forEach(({ pattern, skills }) => {
    if (pattern.test(text)) {
      skills.forEach(skill => implicitSkills.add(skill));
    }
  });
  
  return Array.from(implicitSkills);
}

function normalizeSkill(skill: string): string {
  return skill
    .trim()
    .replace(/[^\w\s\-\.#\+]/g, '') // Remove special chars except common ones
    .replace(/\s+/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function findMatchingSkill(skill: string): string | null {
  const skillLower = skill.toLowerCase();
  
  // Direct match
  for (const category of SKILL_DATABASE) {
    for (const knownSkill of category.skills) {
      if (knownSkill.toLowerCase() === skillLower) {
        return knownSkill;
      }
    }
  }
  
  // Partial match
  for (const category of SKILL_DATABASE) {
    for (const knownSkill of category.skills) {
      if (knownSkill.toLowerCase().includes(skillLower) || skillLower.includes(knownSkill.toLowerCase())) {
        return knownSkill;
      }
    }
  }
  
  // Common aliases
  const aliases: { [key: string]: string } = {
    'js': 'JavaScript',
    'ts': 'TypeScript',
    'py': 'Python',
    'reactjs': 'React',
    'nodejs': 'Node.js',
    'expressjs': 'Express.js',
    'nextjs': 'Next.js',
    'vuejs': 'Vue.js',
    'angularjs': 'Angular',
    'mongodb': 'MongoDB',
    'postgresql': 'PostgreSQL',
    'mysql': 'MySQL',
    'aws': 'AWS',
    'gcp': 'Google Cloud Platform',
    'k8s': 'Kubernetes',
    'docker': 'Docker',
    'ml': 'Machine Learning',
    'ai': 'Artificial Intelligence',
    'nlp': 'Natural Language Processing',
    'cv': 'Computer Vision',
    'rest': 'REST API',
    'graphql': 'GraphQL',
    'sql': 'SQL',
    'nosql': 'NoSQL',
    'html': 'HTML5',
    'css': 'CSS3',
    'sass': 'SASS',
    'scss': 'SCSS'
  };
  
  const alias = aliases[skillLower];
  if (alias) {
    return alias;
  }
  
  return null;
}

export function categorizeSkills(skills: string[]): { [category: string]: string[] } {
  const categorized: { [category: string]: string[] } = {};
  
  skills.forEach(skill => {
    let found = false;
    for (const category of SKILL_DATABASE) {
      if (category.skills.some(s => s.toLowerCase() === skill.toLowerCase())) {
        if (!categorized[category.category]) {
          categorized[category.category] = [];
        }
        categorized[category.category].push(skill);
        found = true;
        break;
      }
    }
    
    if (!found) {
      if (!categorized['Other']) {
        categorized['Other'] = [];
      }
      categorized['Other'].push(skill);
    }
  });
  
  return categorized;
}