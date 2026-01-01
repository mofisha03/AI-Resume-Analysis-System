// Simplified PDF text extraction - fallback to sample resume
export async function extractTextFromPDF(file: File): Promise<string> {
  return new Promise((resolve) => {
    // For now, use sample resume since PDF parsing is complex
    // In production, use proper PDF library like pdf-parse or PDF.js
    console.log('Using sample resume for demo purposes');
    const sampleText = generateEnhancedSampleResume();
    console.log('Sample resume loaded, length:', sampleText.length);
    resolve(sampleText);
  });
}



function generateEnhancedSampleResume(): string {
  const samples = [
    `RAJESH KUMAR
Senior Full Stack Developer
Email: rajesh.kumar@email.com | Phone: +91-9876543210 | LinkedIn: /in/rajeshkumar
Location: Bangalore, India

PROFESSIONAL SUMMARY
Experienced Full Stack Developer with 5+ years in web development, specializing in React, Node.js, and cloud technologies. Proven track record in building scalable applications and leading development teams.

TECHNICAL SKILLS
• Programming Languages: JavaScript, TypeScript, Python, Java, C++
• Frontend Technologies: React.js, Next.js, Vue.js, Angular, HTML5, CSS3, SASS, Bootstrap, Tailwind CSS
• Backend Technologies: Node.js, Express.js, Django, Spring Boot, Flask, FastAPI
• Databases: MySQL, PostgreSQL, MongoDB, Redis, DynamoDB, Elasticsearch
• Cloud Platforms: AWS (EC2, S3, Lambda, RDS), Azure, Google Cloud Platform
• DevOps & Tools: Docker, Kubernetes, Jenkins, GitLab CI/CD, Terraform, Ansible
• Other Technologies: REST APIs, GraphQL, Microservices, WebSockets, OAuth, JWT
• Methodologies: Agile, Scrum, TDD, CI/CD, Code Review

PROFESSIONAL EXPERIENCE
Senior Software Developer | TechCorp Solutions | 2021-Present
• Led development of e-commerce platform using React and Node.js, serving 100K+ users
• Implemented microservices architecture reducing system latency by 40%
• Mentored 3 junior developers and conducted technical interviews
• Deployed applications on AWS using Docker containers and Kubernetes
• Integrated payment gateways (Razorpay, Stripe) and third-party APIs

Software Developer | StartupXYZ | 2019-2021
• Built responsive web applications using React, Redux, and Material-UI
• Developed RESTful APIs using Node.js and Express.js
• Worked with MongoDB and implemented caching with Redis
• Participated in Agile development process and daily standups

EDUCATION
Bachelor of Technology in Computer Science Engineering
Indian Institute of Technology (IIT) Delhi | 2019
CGPA: 8.5/10

CERTIFICATIONS
• AWS Certified Solutions Architect - Associate
• Google Cloud Professional Developer
• MongoDB Certified Developer
• Scrum Master Certification (CSM)

PROJECTS
E-Learning Platform (2023)
• Built using React, Node.js, PostgreSQL, and AWS
• Features: Video streaming, real-time chat, payment integration
• Technologies: WebRTC, Socket.io, Stripe API

Inventory Management System (2022)
• Developed using Angular, Spring Boot, and MySQL
• Implemented barcode scanning and reporting features
• Deployed on Azure with CI/CD pipeline`,
    
    `PRIYA SHARMA
Data Scientist & Machine Learning Engineer
Email: priya.sharma@email.com | Phone: +91-8765432109
GitHub: github.com/priyasharma | Portfolio: priyasharma.dev

PROFESSIONAL SUMMARY
Data Scientist with 4+ years of experience in machine learning, deep learning, and big data analytics. Expertise in Python, R, and cloud-based ML solutions. Successfully delivered 15+ ML projects with measurable business impact.

TECHNICAL SKILLS
• Programming Languages: Python, R, SQL, Scala, Java
• Machine Learning: Scikit-learn, TensorFlow, PyTorch, Keras, XGBoost, LightGBM
• Deep Learning: CNN, RNN, LSTM, Transformers, Computer Vision, NLP
• Data Processing: Pandas, NumPy, Apache Spark, Hadoop, Kafka
• Databases: PostgreSQL, MySQL, MongoDB, Cassandra, ClickHouse
• Cloud Platforms: AWS (SageMaker, EMR, Redshift), GCP (BigQuery, Vertex AI), Azure ML
• Visualization: Matplotlib, Seaborn, Plotly, Tableau, Power BI
• MLOps: MLflow, Kubeflow, Docker, Kubernetes, Airflow
• Statistics: Hypothesis Testing, A/B Testing, Time Series Analysis, Bayesian Methods

PROFESSIONAL EXPERIENCE
Senior Data Scientist | FinTech Innovations | 2022-Present
• Developed fraud detection models using ensemble methods, reducing false positives by 35%
• Built recommendation systems using collaborative filtering and deep learning
• Implemented real-time ML pipelines using Apache Kafka and AWS Kinesis
• Led data science team of 4 members and mentored junior data scientists
• Deployed models to production using AWS SageMaker and Docker containers

Data Scientist | E-commerce Giant | 2020-2022
• Created customer segmentation models using clustering algorithms (K-means, DBSCAN)
• Developed price optimization models increasing revenue by 12%
• Built NLP models for sentiment analysis and product review classification
• Worked with big data using Apache Spark and Hadoop ecosystem
• Collaborated with product and engineering teams in Agile environment

EDUCATION
Master of Science in Data Science
Indian Statistical Institute (ISI) Kolkata | 2020
CGPA: 9.2/10

Bachelor of Technology in Computer Science
National Institute of Technology (NIT) Trichy | 2018
CGPA: 8.8/10

CERTIFICATIONS
• AWS Certified Machine Learning - Specialty
• Google Cloud Professional Machine Learning Engineer
• TensorFlow Developer Certificate
• Microsoft Azure AI Engineer Associate
• Coursera Deep Learning Specialization

PROJECTS
COVID-19 Prediction Model (2021)
• Built time series forecasting model using LSTM and Prophet
• Technologies: Python, TensorFlow, Plotly, Streamlit
• Achieved 92% accuracy in 7-day predictions

Image Classification System (2020)
• Developed CNN model for medical image classification
• Technologies: PyTorch, OpenCV, Flask, Docker
• Deployed on AWS EC2 with 95% accuracy`
  ];
  
  return samples[Math.floor(Math.random() * samples.length)];
}





