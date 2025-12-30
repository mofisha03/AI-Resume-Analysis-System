// Advanced NLP-based skill extraction for maximum accuracy
export class AdvancedSkillExtractor {
  private static skillPatterns = {
    // Programming languages with context
    programming: /(?:proficient|experienced|expert|skilled|worked|using|with|in|knowledge of|familiar with)\s+(?:in\s+)?(?:programming\s+)?(?:languages?\s+)?(?:like\s+|including\s+|such as\s+)?(javascript|typescript|python|java|c\+\+|c#|php|ruby|go|rust|kotlin|scala|swift|dart|r|matlab|perl|shell|bash|powershell|sql|html|css|sass|scss|less)/gi,
    
    // Frameworks with versions
    frameworks: /(?:using|with|in|built|developed|worked)\s+(?:with\s+)?(react(?:\s+(?:js|\.js))?(?:\s+\d+)?|angular(?:\s+\d+)?|vue(?:\s+(?:js|\.js))?(?:\s+\d+)?|next(?:\s+js)?|nuxt(?:\s+js)?|express(?:\s+js)?|django|flask|fastapi|spring(?:\s+boot)?|laravel|symfony|rails|gin|actix|asp\.net|\.net(?:\s+core)?)/gi,
    
    // Databases with specific mentions
    databases: /(?:database|db|storage|data)\s+(?:using|with|in|like|including)?\s*(mysql|postgresql|postgres|mongodb|redis|sqlite|oracle|sql\s+server|dynamodb|cassandra|elasticsearch|neo4j|influxdb|couchdb|mariadb|firebase|supabase)/gi,
    
    // Cloud platforms with services
    cloud: /(?:cloud|deployed|hosting|infrastructure)\s+(?:on|using|with|in)?\s*(aws|amazon\s+web\s+services|azure|microsoft\s+azure|gcp|google\s+cloud|digital\s+ocean|heroku|vercel|netlify|cloudflare)/gi,
    
    // AWS services specifically
    awsServices: /(ec2|s3|lambda|rds|dynamodb|cloudformation|cloudwatch|iam|vpc|route\s+53|cloudfront|api\s+gateway|sqs|sns|ecs|eks|elastic\s+beanstalk|sagemaker|redshift|emr)/gi,
    
    // DevOps tools
    devops: /(?:devops|ci\/cd|deployment|containerization|orchestration)\s+(?:using|with|tools?)?\s*(docker|kubernetes|k8s|jenkins|gitlab\s+ci|github\s+actions|terraform|ansible|chef|puppet|vagrant|nginx|apache)/gi,
    
    // Testing frameworks
    testing: /(?:testing|test|qa)\s+(?:using|with|framework)?\s*(jest|mocha|chai|cypress|selenium|playwright|puppeteer|junit|testng|pytest|rspec|jasmine|karma|enzyme)/gi,
    
    // Mobile development
    mobile: /(?:mobile|app|android|ios)\s+(?:development|using|with)?\s*(react\s+native|flutter|swift|kotlin|objective-c|xamarin|ionic|cordova)/gi,
    
    // Data science and ML
    datascience: /(?:data|machine\s+learning|ml|ai|analytics)\s+(?:using|with|tools?)?\s*(tensorflow|pytorch|keras|scikit-learn|pandas|numpy|matplotlib|seaborn|plotly|jupyter|spark|hadoop|kafka|mlflow|kubeflow)/gi,
    
    // Soft skills with context
    softskills: /(?:experience|skilled|responsible for|led|managed|coordinated)\s+(?:in\s+|with\s+)?(leadership|team\s+management|project\s+management|communication|mentoring|training|public\s+speaking|technical\s+writing|problem\s+solving|critical\s+thinking)/gi
  };

  private static contextualSkills = {
    // Skills inferred from job descriptions
    webDev: /(?:web\s+application|website|web\s+app|frontend|backend|full\s+stack)/gi,
    apiDev: /(?:api|rest|restful|graphql|microservices|web\s+services)/gi,
    database: /(?:database\s+design|sql\s+queries|data\s+modeling|schema)/gi,
    cloudComputing: /(?:cloud\s+deployment|cloud\s+architecture|serverless|containerization)/gi,
    agile: /(?:agile|scrum|kanban|sprint|standup|retrospective)/gi,
    performance: /(?:optimization|performance|scalability|load\s+balancing)/gi,
    security: /(?:security|authentication|authorization|encryption|ssl|https)/gi
  };

  static extractSkills(text: string): string[] {
    const skills = new Set<string>();
    const normalizedText = text.toLowerCase();

    // Extract explicit skills using patterns
    Object.entries(this.skillPatterns).forEach(([category, pattern]) => {
      const matches = [...normalizedText.matchAll(pattern)];
      matches.forEach(match => {
        if (match[1]) {
          const skill = this.normalizeSkill(match[1]);
          if (skill) skills.add(skill);
        }
      });
    });

    // Extract contextual skills
    Object.entries(this.contextualSkills).forEach(([skillType, pattern]) => {
      if (pattern.test(normalizedText)) {
        const contextualSkill = this.mapContextualSkill(skillType);
        if (contextualSkill) skills.add(contextualSkill);
      }
    });

    // Extract skills from bullet points and lists
    const bulletPoints = text.match(/[•·▪▫‣⁃]\s*([^\n\r]+)/g) || [];
    bulletPoints.forEach(bullet => {
      const skillsInBullet = this.extractSkillsFromText(bullet);
      skillsInBullet.forEach(skill => skills.add(skill));
    });

    // Extract skills from "Skills:" sections
    const skillsSections = text.match(/(?:skills?|technologies?|tools?|expertise)[:\s]*([^\n\r]{20,200})/gi) || [];
    skillsSections.forEach(section => {
      const skillsInSection = this.extractSkillsFromText(section);
      skillsInSection.forEach(skill => skills.add(skill));
    });

    return Array.from(skills);
  }

  private static extractSkillsFromText(text: string): string[] {
    const skills: string[] = [];
    const commonSkills = [
      'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust',
      'React', 'Angular', 'Vue.js', 'Next.js', 'Express.js', 'Django', 'Flask', 'Spring Boot',
      'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes',
      'Git', 'Jenkins', 'Terraform', 'Node.js', 'HTML5', 'CSS3', 'SASS', 'Bootstrap', 'Tailwind'
    ];

    commonSkills.forEach(skill => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      if (regex.test(text)) {
        skills.push(skill);
      }
    });

    return skills;
  }

  private static normalizeSkill(skill: string): string | null {
    const normalized = skill.trim().toLowerCase();
    const skillMap: { [key: string]: string } = {
      'js': 'JavaScript', 'javascript': 'JavaScript', 'typescript': 'TypeScript', 'ts': 'TypeScript',
      'python': 'Python', 'py': 'Python', 'java': 'Java', 'c++': 'C++', 'cpp': 'C++',
      'c#': 'C#', 'csharp': 'C#', 'php': 'PHP', 'ruby': 'Ruby', 'go': 'Go', 'golang': 'Go',
      'rust': 'Rust', 'kotlin': 'Kotlin', 'scala': 'Scala', 'swift': 'Swift', 'dart': 'Dart',
      'react': 'React', 'reactjs': 'React', 'react.js': 'React', 'angular': 'Angular',
      'vue': 'Vue.js', 'vuejs': 'Vue.js', 'vue.js': 'Vue.js', 'nextjs': 'Next.js', 'next.js': 'Next.js',
      'express': 'Express.js', 'expressjs': 'Express.js', 'django': 'Django', 'flask': 'Flask',
      'spring boot': 'Spring Boot', 'springboot': 'Spring Boot', 'laravel': 'Laravel',
      'mysql': 'MySQL', 'postgresql': 'PostgreSQL', 'postgres': 'PostgreSQL', 'mongodb': 'MongoDB',
      'redis': 'Redis', 'aws': 'AWS', 'azure': 'Azure', 'gcp': 'Google Cloud Platform',
      'docker': 'Docker', 'kubernetes': 'Kubernetes', 'k8s': 'Kubernetes', 'git': 'Git',
      'html': 'HTML5', 'css': 'CSS3', 'sass': 'SASS', 'scss': 'SCSS', 'nodejs': 'Node.js'
    };

    return skillMap[normalized] || (normalized.length > 2 ? this.capitalizeSkill(normalized) : null);
  }

  private static capitalizeSkill(skill: string): string {
    return skill.split(' ').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
  }

  private static mapContextualSkill(skillType: string): string | null {
    const contextMap: { [key: string]: string } = {
      'webDev': 'Web Development',
      'apiDev': 'API Development', 
      'database': 'Database Design',
      'cloudComputing': 'Cloud Computing',
      'agile': 'Agile Methodology',
      'performance': 'Performance Optimization',
      'security': 'Security'
    };
    return contextMap[skillType] || null;
  }
}