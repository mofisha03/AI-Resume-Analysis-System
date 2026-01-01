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

    const prompt = `Analyze this resume and extract ONLY the specific technical skills, programming languages, frameworks, and tools mentioned. Do not add generic skills like "Problem Solving" or "Communication".

Resume text:
${truncatedResumeText}

Return JSON format: {"skills": ["specific technical skills only"], "topics": ["interview topics based on actual skills"]}

Example: {"skills": ["JavaScript", "React", "Node.js", "Python", "MySQL"], "topics": ["JavaScript Development", "React Framework", "Backend Development"]}`;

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
          'svn': 'SVN', 'mercurial': 'Mercurial'
        };
        
        // Filter out generic soft skills
        const genericSkills = new Set([
          'problem solving', 'communication', 'teamwork', 'time management', 
          'analytical thinking', 'leadership', 'critical thinking', 'creativity',
          'adaptability', 'attention to detail', 'organizational skills',
          'interpersonal skills', 'multitasking', 'decision making'
        ]);
        
        skills.forEach(skill => {
          const normalized = skill.trim().toLowerCase();
          
          // Skip generic soft skills
          if (genericSkills.has(normalized)) {
            return;
          }
          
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
      
      // Advanced implicit skill extraction with focus on technical skills only
      const extractImplicitSkills = (text: string) => {
        const implicit = new Set<string>();
        const lowerText = text.toLowerCase();
        
        // Direct skill extraction patterns
        const skillPatterns = [
          // Programming languages
          /\b(javascript|js|typescript|ts|python|java|c\+\+|cpp|c#|csharp|php|ruby|go|golang|rust|kotlin|scala|swift|dart)\b/gi,
          // Frameworks and libraries
          /\b(react|angular|vue|next\.?js|nuxt\.?js|express|django|flask|spring|laravel|rails|symfony)\b/gi,
          // Databases
          /\b(mysql|postgresql|postgres|mongodb|mongo|redis|sqlite|oracle|dynamodb|cassandra|elasticsearch)\b/gi,
          // Cloud and DevOps
          /\b(aws|azure|gcp|google cloud|docker|kubernetes|k8s|jenkins|terraform|ansible)\b/gi,
          // Web technologies
          /\b(html5?|css3?|sass|scss|less|bootstrap|tailwind|jquery|webpack|vite)\b/gi,
          // Testing and tools
          /\b(jest|mocha|cypress|selenium|git|github|gitlab|eslint|prettier)\b/gi
        ];
        
        skillPatterns.forEach(pattern => {
          const matches = [...lowerText.matchAll(pattern)];
          matches.forEach(match => {
            if (match[1]) {
              implicit.add(match[1]);
            }
          });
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