declare const Deno: {
  serve: (handler: (req: Request) => Promise<Response> | Response) => void;
  env: {
    get: (key: string) => string | undefined;
  };
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface AnalyzeRequest {
  resumeText: string;
}

interface AnalyzeResponse {
  skills: string[];
  topics: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { resumeText }: AnalyzeRequest = await req.json();

    if (!resumeText || resumeText.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Resume text is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const openRouterApiKey = Deno.env.get("OPENROUTER_API_KEY");
    if (!openRouterApiKey) {
      return new Response(
        JSON.stringify({ error: "OPENROUTER_API_KEY not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Limit resume text to 5000 characters max to avoid token limits
    const truncatedResumeText = resumeText.length > 5000 ? resumeText.substring(0, 5000) : resumeText;

    const prompt = `Extract skills from resume:

${truncatedResumeText}

JSON: {"skills": [], "topics": []}`;

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openRouterApiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://supabase.com",
        "X-Title": "AI Interview Prep Bot",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API error:", errorText);
      return new Response(
        JSON.stringify({ error: "Failed to analyze resume", details: errorText }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || "{}";
    
    let result: AnalyzeResponse;
    try {
      const parsedResult = JSON.parse(content);
      
      // Advanced skill enhancement with comprehensive aliases
      const enhanceSkills = (skills: string[]) => {
        const enhanced = new Set<string>();
        const skillAliases: { [key: string]: string } = {
          'js': 'JavaScript', 'javascript': 'JavaScript', 'typescript': 'TypeScript', 'ts': 'TypeScript',
          'py': 'Python', 'python': 'Python', 'java': 'Java', 'c++': 'C++', 'cpp': 'C++',
          'c#': 'C#', 'csharp': 'C#', 'dotnet': '.NET', '.net': '.NET', 'asp.net': 'ASP.NET',
          'php': 'PHP', 'ruby': 'Ruby', 'go': 'Go', 'golang': 'Go', 'rust': 'Rust',
          'kotlin': 'Kotlin', 'scala': 'Scala', 'swift': 'Swift', 'dart': 'Dart',
          'react': 'React', 'reactjs': 'React', 'react.js': 'React', 'angular': 'Angular',
          'angularjs': 'Angular', 'vue': 'Vue.js', 'vuejs': 'Vue.js', 'vue.js': 'Vue.js',
          'nextjs': 'Next.js', 'next.js': 'Next.js', 'nuxtjs': 'Nuxt.js', 'nuxt.js': 'Nuxt.js',
          'express': 'Express.js', 'expressjs': 'Express.js', 'express.js': 'Express.js',
          'django': 'Django', 'flask': 'Flask', 'fastapi': 'FastAPI', 'spring': 'Spring Framework',
          'spring boot': 'Spring Boot', 'springboot': 'Spring Boot', 'laravel': 'Laravel',
          'rails': 'Ruby on Rails', 'symfony': 'Symfony', 'gin': 'Gin', 'actix': 'Actix',
          'mysql': 'MySQL', 'postgresql': 'PostgreSQL', 'postgres': 'PostgreSQL',
          'mongodb': 'MongoDB', 'mongo': 'MongoDB', 'redis': 'Redis', 'sqlite': 'SQLite',
          'oracle': 'Oracle', 'sql server': 'SQL Server', 'dynamodb': 'DynamoDB',
          'cassandra': 'Cassandra', 'elasticsearch': 'Elasticsearch', 'neo4j': 'Neo4j',
          'aws': 'AWS', 'amazon web services': 'AWS', 'azure': 'Azure', 'microsoft azure': 'Azure',
          'gcp': 'Google Cloud Platform', 'google cloud': 'Google Cloud Platform',
          'docker': 'Docker', 'kubernetes': 'Kubernetes', 'k8s': 'Kubernetes',
          'jenkins': 'Jenkins', 'gitlab': 'GitLab', 'github actions': 'GitHub Actions',
          'terraform': 'Terraform', 'ansible': 'Ansible', 'chef': 'Chef', 'puppet': 'Puppet',
          'nginx': 'Nginx', 'apache': 'Apache', 'linux': 'Linux', 'ubuntu': 'Ubuntu',
          'react native': 'React Native', 'flutter': 'Flutter', 'ios': 'iOS', 'android': 'Android',
          'swift': 'Swift', 'kotlin': 'Kotlin', 'objective-c': 'Objective-C', 'xamarin': 'Xamarin',
          'tensorflow': 'TensorFlow', 'pytorch': 'PyTorch', 'keras': 'Keras',
          'scikit-learn': 'Scikit-learn', 'sklearn': 'Scikit-learn', 'pandas': 'Pandas',
          'numpy': 'NumPy', 'matplotlib': 'Matplotlib', 'seaborn': 'Seaborn', 'plotly': 'Plotly',
          'jupyter': 'Jupyter', 'spark': 'Apache Spark', 'hadoop': 'Hadoop', 'kafka': 'Kafka',
          'ml': 'Machine Learning', 'ai': 'Artificial Intelligence', 'nlp': 'Natural Language Processing',
          'cv': 'Computer Vision', 'dl': 'Deep Learning', 'ds': 'Data Science',
          'rest': 'REST API', 'restful': 'REST API', 'graphql': 'GraphQL', 'soap': 'SOAP',
          'grpc': 'gRPC', 'websocket': 'WebSocket', 'socket.io': 'Socket.io',
          'oauth': 'OAuth', 'jwt': 'JWT', 'saml': 'SAML', 'ldap': 'LDAP',
          'html': 'HTML5', 'css': 'CSS3', 'sass': 'SASS', 'scss': 'SCSS', 'less': 'Less',
          'bootstrap': 'Bootstrap', 'tailwind': 'Tailwind CSS', 'material-ui': 'Material-UI',
          'mui': 'Material-UI', 'ant design': 'Ant Design', 'jquery': 'jQuery',
          'webpack': 'Webpack', 'vite': 'Vite', 'rollup': 'Rollup', 'parcel': 'Parcel',
          'babel': 'Babel', 'eslint': 'ESLint', 'prettier': 'Prettier', 'jest': 'Jest',
          'mocha': 'Mocha', 'chai': 'Chai', 'cypress': 'Cypress', 'selenium': 'Selenium',
          'playwright': 'Playwright', 'puppeteer': 'Puppeteer', 'junit': 'JUnit',
          'testng': 'TestNG', 'pytest': 'PyTest', 'rspec': 'RSpec', 'jasmine': 'Jasmine',
          'git': 'Git', 'github': 'GitHub', 'gitlab': 'GitLab', 'bitbucket': 'Bitbucket',
          'svn': 'SVN', 'mercurial': 'Mercurial', 'agile': 'Agile', 'scrum': 'Scrum',
          'kanban': 'Kanban', 'devops': 'DevOps', 'ci/cd': 'CI/CD', 'tdd': 'Test Driven Development',
          'bdd': 'Behavior Driven Development', 'microservices': 'Microservices',
          'serverless': 'Serverless', 'lambda': 'AWS Lambda', 'ec2': 'Amazon EC2',
          's3': 'Amazon S3', 'rds': 'Amazon RDS', 'cloudformation': 'CloudFormation',
          'cloudwatch': 'CloudWatch', 'iam': 'AWS IAM', 'vpc': 'Amazon VPC',
          'route 53': 'Route 53', 'cloudfront': 'CloudFront', 'api gateway': 'API Gateway',
          'sqs': 'Amazon SQS', 'sns': 'Amazon SNS', 'ecs': 'Amazon ECS', 'eks': 'Amazon EKS',
          'sagemaker': 'Amazon SageMaker', 'redshift': 'Amazon Redshift', 'emr': 'Amazon EMR'
        };
        
        skills.forEach(skill => {
          const normalized = skill.trim().toLowerCase();
          const alias = skillAliases[normalized];
          if (alias) {
            enhanced.add(alias);
          } else if (skill.trim().length > 1) {
            const capitalized = skill.trim().split(' ').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            ).join(' ');
            enhanced.add(capitalized);
          }
        });
        
        return Array.from(enhanced);
      };
      
      // Advanced implicit skill extraction with comprehensive patterns
      const extractImplicitSkills = (text: string) => {
        const implicit = new Set<string>();
        const lowerText = text.toLowerCase();
        
        const advancedPatterns = [
          { pattern: /(?:web\s+application|website|web\s+app|frontend|backend|full\s+stack)/g, skills: ["Web Development"] },
          { pattern: /(?:responsive|mobile-first|cross-browser)/g, skills: ["Responsive Design"] },
          { pattern: /(?:spa|single\s+page\s+application)/g, skills: ["Single Page Applications"] },
          { pattern: /(?:pwa|progressive\s+web\s+app)/g, skills: ["Progressive Web Apps"] },
          { pattern: /(?:api\s+development|rest\s+api|restful|graphql|microservices|web\s+services)/g, skills: ["API Development"] },
          { pattern: /(?:third-party\s+integration|payment\s+gateway|stripe|razorpay|paypal)/g, skills: ["Third-party Integration"] },
          { pattern: /(?:database\s+design|sql\s+queries|data\s+modeling|schema\s+design)/g, skills: ["Database Design"] },
          { pattern: /(?:data\s+analysis|analytics|visualization|reporting|dashboard)/g, skills: ["Data Analysis"] },
          { pattern: /(?:etl|data\s+pipeline|data\s+warehouse|big\s+data)/g, skills: ["Data Engineering"] },
          { pattern: /(?:cloud\s+deployment|cloud\s+architecture|serverless|containerization)/g, skills: ["Cloud Computing"] },
          { pattern: /(?:infrastructure\s+as\s+code|iac|terraform|cloudformation)/g, skills: ["Infrastructure as Code"] },
          { pattern: /(?:load\s+balancing|auto\s+scaling|high\s+availability)/g, skills: ["System Architecture"] },
          { pattern: /(?:ci\/cd|continuous\s+integration|continuous\s+deployment|pipeline)/g, skills: ["CI/CD"] },
          { pattern: /(?:monitoring|logging|alerting|observability)/g, skills: ["System Monitoring"] },
          { pattern: /(?:deployment|production|staging|environment)/g, skills: ["Deployment Management"] },
          { pattern: /(?:authentication|authorization|oauth|jwt|security|encryption|ssl|https)/g, skills: ["Security"] },
          { pattern: /(?:penetration\s+testing|vulnerability|security\s+audit)/g, skills: ["Security Testing"] },
          { pattern: /(?:unit\s+test|integration\s+test|e2e\s+test|test\s+automation|tdd|bdd)/g, skills: ["Testing"] },
          { pattern: /(?:performance\s+test|load\s+test|stress\s+test)/g, skills: ["Performance Testing"] },
          { pattern: /(?:machine\s+learning|deep\s+learning|neural\s+network|ai|artificial\s+intelligence)/g, skills: ["Machine Learning"] },
          { pattern: /(?:nlp|natural\s+language|computer\s+vision|image\s+processing)/g, skills: ["AI/ML Specialization"] },
          { pattern: /(?:model\s+training|feature\s+engineering|data\s+preprocessing)/g, skills: ["ML Engineering"] },
          { pattern: /(?:mobile\s+app|android\s+app|ios\s+app|cross-platform)/g, skills: ["Mobile Development"] },
          { pattern: /(?:app\s+store|play\s+store|mobile\s+deployment)/g, skills: ["Mobile App Deployment"] },
          { pattern: /(?:agile|scrum|kanban|sprint|standup|retrospective)/g, skills: ["Agile Methodology"] },
          { pattern: /(?:team\s+lead|leadership|mentor|training|coaching)/g, skills: ["Leadership"] },
          { pattern: /(?:project\s+management|project\s+coordination|stakeholder)/g, skills: ["Project Management"] },
          { pattern: /(?:code\s+review|peer\s+review|technical\s+review)/g, skills: ["Code Review"] },
          { pattern: /(?:documentation|technical\s+writing|api\s+documentation)/g, skills: ["Technical Documentation"] },
          { pattern: /(?:optimization|performance|scalability|caching|redis)/g, skills: ["Performance Optimization"] },
          { pattern: /(?:memory\s+management|garbage\s+collection|profiling)/g, skills: ["Performance Tuning"] },
          { pattern: /(?:mvc|mvp|mvvm|clean\s+architecture|hexagonal)/g, skills: ["Software Architecture"] },
          { pattern: /(?:design\s+patterns|solid\s+principles|dry|kiss)/g, skills: ["Design Patterns"] }
        ];
        
        advancedPatterns.forEach(({ pattern, skills }) => {
          if (pattern.test(lowerText)) {
            skills.forEach(skill => implicit.add(skill));
          }
        });
        
        return Array.from(implicit);
      };
      
      // Enhance extracted skills
      const enhancedSkills = enhanceSkills(parsedResult.skills || []);
      const implicitSkills = extractImplicitSkills(truncatedResumeText);
      const allSkills = [...new Set([...enhancedSkills, ...implicitSkills])];
      
      result = {
        skills: allSkills,
        topics: parsedResult.topics || []
      };
    } catch (parseError) {
      console.error("Failed to parse LLM response:", content);
      result = { skills: [], topics: [] };
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in analyze-resume function:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: "Internal server error", details: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});