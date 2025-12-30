// Multi-pass skill extraction system for maximum accuracy
export class MultiPassSkillExtractor {
  private static readonly SKILL_PATTERNS = {
    // Explicit skill mentions with context
    explicit: /(?:skilled|experienced|proficient|expert|knowledge|familiar|worked|using|with|in|built|developed|implemented|created|designed)\s+(?:with\s+|in\s+|using\s+)?(javascript|typescript|python|java|c\+\+|c#|php|ruby|go|rust|kotlin|scala|swift|dart|react|angular|vue\.?js|next\.?js|express\.?js|django|flask|spring|laravel|mysql|postgresql|mongodb|redis|aws|azure|gcp|docker|kubernetes)/gi,
    
    // Technology stacks
    stacks: /(?:mern|mean|lamp|jamstack|full[\s-]?stack|tech[\s-]?stack)/gi,
    
    // Years of experience patterns
    experience: /(\d+)\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:experience\s+)?(?:with\s+|in\s+|using\s+)?([\w\s\.\+#-]+)/gi,
    
    // Certification patterns
    certifications: /(?:certified|certification|certificate)\s+(?:in\s+|for\s+)?([\w\s\.\+#-]+)/gi,
    
    // Project-based skill extraction
    projects: /(?:project|built|developed|created|implemented|designed)\s+(?:using\s+|with\s+|in\s+)?([\w\s\.\+#,-]+)/gi
  };

  private static readonly CONTEXTUAL_INDICATORS = {
    webDev: /(?:web\s+(?:application|app|development|developer)|website|frontend|backend|full[\s-]?stack)/gi,
    mobile: /(?:mobile\s+(?:app|application|development|developer)|android|ios|cross[\s-]?platform)/gi,
    cloud: /(?:cloud\s+(?:computing|architecture|deployment|infrastructure)|serverless|containerization)/gi,
    data: /(?:data\s+(?:science|scientist|analysis|analyst|engineering|engineer)|machine\s+learning|artificial\s+intelligence|big\s+data)/gi,
    devops: /(?:devops|ci\/cd|continuous\s+(?:integration|deployment)|infrastructure\s+as\s+code)/gi
  };

  static extractSkills(resumeText: string): string[] {
    const allSkills = new Set<string>();
    
    // Pass 1: Extract explicit skills
    const explicitSkills = this.extractExplicitSkills(resumeText);
    explicitSkills.forEach(skill => allSkills.add(skill));
    
    // Pass 2: Extract from technology stacks
    const stackSkills = this.extractStackSkills(resumeText);
    stackSkills.forEach(skill => allSkills.add(skill));
    
    // Pass 3: Extract from experience mentions
    const experienceSkills = this.extractExperienceSkills(resumeText);
    experienceSkills.forEach(skill => allSkills.add(skill));
    
    // Pass 4: Extract contextual skills
    const contextualSkills = this.extractContextualSkills(resumeText);
    contextualSkills.forEach(skill => allSkills.add(skill));
    
    // Pass 5: Extract from bullet points and lists
    const listSkills = this.extractFromLists(resumeText);
    listSkills.forEach(skill => allSkills.add(skill));
    
    // Pass 6: Extract from sections
    const sectionSkills = this.extractFromSections(resumeText);
    sectionSkills.forEach(skill => allSkills.add(skill));
    
    return Array.from(allSkills).filter(skill => skill.length > 1);
  }

  private static extractExplicitSkills(text: string): string[] {
    const skills: string[] = [];
    const matches = [...text.matchAll(this.SKILL_PATTERNS.explicit)];
    
    matches.forEach(match => {
      if (match[1]) {
        const skill = this.normalizeSkill(match[1]);
        if (skill) skills.push(skill);
      }
    });
    
    return skills;
  }

  private static extractStackSkills(text: string): string[] {
    const skills: string[] = [];
    const stackMap: { [key: string]: string[] } = {
      'mern': ['MongoDB', 'Express.js', 'React', 'Node.js'],
      'mean': ['MongoDB', 'Express.js', 'Angular', 'Node.js'],
      'lamp': ['Linux', 'Apache', 'MySQL', 'PHP'],
      'jamstack': ['JavaScript', 'APIs', 'Markup'],
      'full stack': ['Frontend Development', 'Backend Development'],
      'full-stack': ['Frontend Development', 'Backend Development']
    };
    
    const matches = [...text.toLowerCase().matchAll(this.SKILL_PATTERNS.stacks)];
    matches.forEach(match => {
      const stack = match[0].toLowerCase().replace(/[\s-]/g, '');
      if (stackMap[stack]) {
        skills.push(...stackMap[stack]);
      }
    });
    
    return skills;
  }

  private static extractExperienceSkills(text: string): string[] {
    const skills: string[] = [];
    const matches = [...text.matchAll(this.SKILL_PATTERNS.experience)];
    
    matches.forEach(match => {
      if (match[2]) {
        const skillText = match[2].trim();
        const extractedSkills = this.parseSkillText(skillText);
        skills.push(...extractedSkills);
      }
    });
    
    return skills;
  }

  private static extractContextualSkills(text: string): string[] {
    const skills: string[] = [];
    const lowerText = text.toLowerCase();
    
    Object.entries(this.CONTEXTUAL_INDICATORS).forEach(([category, pattern]) => {
      if (pattern.test(lowerText)) {
        const contextualSkills = this.getContextualSkills(category);
        skills.push(...contextualSkills);
      }
    });
    
    return skills;
  }

  private static extractFromLists(text: string): string[] {
    const skills: string[] = [];
    const bulletPoints = text.match(/[•·▪▫‣⁃-]\s*([^\n\r]+)/g) || [];
    
    bulletPoints.forEach(bullet => {
      const skillsInBullet = this.parseSkillText(bullet);
      skills.push(...skillsInBullet);
    });
    
    return skills;
  }

  private static extractFromSections(text: string): string[] {
    const skills: string[] = [];
    const sections = [
      /(?:technical\s+)?skills?[:\s]*([^\n\r]{20,300})/gi,
      /technologies?[:\s]*([^\n\r]{20,300})/gi,
      /tools?[:\s]*([^\n\r]{20,300})/gi,
      /expertise[:\s]*([^\n\r]{20,300})/gi,
      /programming\s+languages?[:\s]*([^\n\r]{20,200})/gi
    ];
    
    sections.forEach(sectionPattern => {
      const matches = [...text.matchAll(sectionPattern)];
      matches.forEach(match => {
        if (match[1]) {
          const sectionSkills = this.parseSkillText(match[1]);
          skills.push(...sectionSkills);
        }
      });
    });
    
    return skills;
  }

  private static parseSkillText(text: string): string[] {
    const skills: string[] = [];
    
    // Split by common delimiters
    const delimiters = /[,;|•·▪▫‣⁃\n\r]/;
    const parts = text.split(delimiters);
    
    parts.forEach(part => {
      const cleaned = part.trim().replace(/^[-•·▪▫‣⁃\s]+/, '');
      if (cleaned.length > 1) {
        const skill = this.normalizeSkill(cleaned);
        if (skill) skills.push(skill);
      }
    });
    
    return skills;
  }

  private static normalizeSkill(skill: string): string | null {
    const cleaned = skill.trim().toLowerCase()
      .replace(/[^\w\s\.\+#-]/g, '')
      .replace(/\s+/g, ' ');
    
    if (cleaned.length < 2) return null;
    
    const aliases: { [key: string]: string } = {
      'js': 'JavaScript', 'javascript': 'JavaScript',
      'ts': 'TypeScript', 'typescript': 'TypeScript',
      'py': 'Python', 'python': 'Python',
      'reactjs': 'React', 'react js': 'React',
      'nodejs': 'Node.js', 'node js': 'Node.js',
      'expressjs': 'Express.js', 'express js': 'Express.js',
      'nextjs': 'Next.js', 'next js': 'Next.js',
      'vuejs': 'Vue.js', 'vue js': 'Vue.js',
      'angularjs': 'Angular', 'angular js': 'Angular',
      'mongodb': 'MongoDB', 'mongo db': 'MongoDB',
      'postgresql': 'PostgreSQL', 'postgres': 'PostgreSQL',
      'mysql': 'MySQL', 'my sql': 'MySQL',
      'redis': 'Redis', 'aws': 'AWS',
      'azure': 'Azure', 'gcp': 'Google Cloud Platform',
      'docker': 'Docker', 'kubernetes': 'Kubernetes', 'k8s': 'Kubernetes',
      'html': 'HTML5', 'css': 'CSS3',
      'sass': 'SASS', 'scss': 'SCSS',
      'bootstrap': 'Bootstrap', 'tailwind': 'Tailwind CSS',
      'git': 'Git', 'github': 'GitHub', 'gitlab': 'GitLab',
      'jenkins': 'Jenkins', 'terraform': 'Terraform',
      'ansible': 'Ansible', 'nginx': 'Nginx',
      'apache': 'Apache', 'linux': 'Linux',
      'ubuntu': 'Ubuntu', 'centos': 'CentOS',
      'ml': 'Machine Learning', 'ai': 'Artificial Intelligence',
      'nlp': 'Natural Language Processing', 'cv': 'Computer Vision',
      'tensorflow': 'TensorFlow', 'pytorch': 'PyTorch',
      'keras': 'Keras', 'pandas': 'Pandas', 'numpy': 'NumPy',
      'scikit-learn': 'Scikit-learn', 'sklearn': 'Scikit-learn',
      'matplotlib': 'Matplotlib', 'seaborn': 'Seaborn',
      'plotly': 'Plotly', 'jupyter': 'Jupyter',
      'spark': 'Apache Spark', 'hadoop': 'Hadoop',
      'kafka': 'Kafka', 'elasticsearch': 'Elasticsearch',
      'rest': 'REST API', 'restful': 'REST API',
      'graphql': 'GraphQL', 'soap': 'SOAP',
      'oauth': 'OAuth', 'jwt': 'JWT',
      'agile': 'Agile', 'scrum': 'Scrum',
      'kanban': 'Kanban', 'devops': 'DevOps',
      'ci/cd': 'CI/CD', 'cicd': 'CI/CD'
    };
    
    const normalized = aliases[cleaned];
    if (normalized) return normalized;
    
    // Capitalize properly
    return cleaned.split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  private static getContextualSkills(category: string): string[] {
    const contextMap: { [key: string]: string[] } = {
      'webDev': ['Web Development', 'HTML5', 'CSS3', 'JavaScript'],
      'mobile': ['Mobile Development', 'iOS', 'Android'],
      'cloud': ['Cloud Computing', 'AWS', 'Azure'],
      'data': ['Data Science', 'Python', 'Machine Learning'],
      'devops': ['DevOps', 'CI/CD', 'Docker', 'Kubernetes']
    };
    
    return contextMap[category] || [];
  }
}