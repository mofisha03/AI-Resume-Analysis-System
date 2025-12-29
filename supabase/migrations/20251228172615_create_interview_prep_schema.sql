/*
  AI Interview Preparation Bot Schema

  Overview:
  Creates the complete database schema for the AI Resume-Based Interview Preparation Bot.
  This system analyzes resumes, generates personalized interview questions, and evaluates answers.

  New Tables:

  1. resume_sessions
     Stores uploaded resume data and extracted information
     - id (uuid, primary key) - Unique session identifier
     - resume_text (text) - Extracted text from uploaded PDF
     - skills (jsonb) - Array of extracted skills
     - topics (jsonb) - Array of interview topics
     - created_at (timestamptz) - Session creation time

  2. interview_sessions
     Tracks individual interview attempts
     - id (uuid, primary key) - Unique interview identifier
     - resume_session_id (uuid, foreign key) - Reference to resume session
     - current_topic (text) - Current topic being interviewed on
     - questions_asked (integer) - Number of questions asked so far
     - status (text) - Interview status: active, completed
     - created_at (timestamptz) - Interview start time
     - completed_at (timestamptz) - Interview completion time

  3. interview_questions
     Stores generated questions
     - id (uuid, primary key) - Unique question identifier
     - interview_session_id (uuid, foreign key) - Reference to interview session
     - topic (text) - Question topic
     - question_text (text) - The actual question
     - difficulty (text) - Difficulty level: beginner, intermediate, advanced
     - created_at (timestamptz) - Question generation time

  4. interview_answers
     Stores candidate answers and evaluations
     - id (uuid, primary key) - Unique answer identifier
     - question_id (uuid, foreign key) - Reference to question
     - answer_text (text) - Candidate's answer
     - evaluation (jsonb) - LLM evaluation result (correctness, feedback, tips)
     - created_at (timestamptz) - Answer submission time

  Security:
  - Enable RLS on all tables
  - Public access policies for demo purposes (can be restricted later)

  Notes:
  - Uses JSONB for flexible storage of skills, topics, and evaluations
  - Designed for real-time interview flow
  - Supports multiple interview sessions per resume
*/

-- Create resume_sessions table
CREATE TABLE IF NOT EXISTS resume_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_text text NOT NULL,
  skills jsonb DEFAULT '[]'::jsonb,
  topics jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create interview_sessions table
CREATE TABLE IF NOT EXISTS interview_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resume_session_id uuid NOT NULL REFERENCES resume_sessions(id) ON DELETE CASCADE,
  current_topic text,
  questions_asked integer DEFAULT 0,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

-- Create interview_questions table
CREATE TABLE IF NOT EXISTS interview_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_session_id uuid NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  topic text NOT NULL,
  question_text text NOT NULL,
  difficulty text DEFAULT 'beginner',
  created_at timestamptz DEFAULT now()
);

-- Create interview_answers table
CREATE TABLE IF NOT EXISTS interview_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
  answer_text text NOT NULL,
  evaluation jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE resume_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_answers ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (demo purposes)
CREATE POLICY "Allow public read access to resume sessions"
  ON resume_sessions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to resume sessions"
  ON resume_sessions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public read access to interview sessions"
  ON interview_sessions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to interview sessions"
  ON interview_sessions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public update to interview sessions"
  ON interview_sessions FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow public read access to questions"
  ON interview_questions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to questions"
  ON interview_questions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public read access to answers"
  ON interview_answers FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert to answers"
  ON interview_answers FOR INSERT
  TO anon
  WITH CHECK (true);