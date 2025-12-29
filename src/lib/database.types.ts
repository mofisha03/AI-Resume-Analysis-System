export interface Database {
  public: {
    Tables: {
      resume_sessions: {
        Row: {
          id: string;
          resume_text: string;
          skills: string[];
          topics: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          resume_text: string;
          skills?: string[];
          topics?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          resume_text?: string;
          skills?: string[];
          topics?: string[];
          created_at?: string;
        };
      };
      interview_sessions: {
        Row: {
          id: string;
          resume_session_id: string;
          current_topic: string | null;
          questions_asked: number;
          status: string;
          created_at: string;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          resume_session_id: string;
          current_topic?: string | null;
          questions_asked?: number;
          status?: string;
          created_at?: string;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          resume_session_id?: string;
          current_topic?: string | null;
          questions_asked?: number;
          status?: string;
          created_at?: string;
          completed_at?: string | null;
        };
      };
      interview_questions: {
        Row: {
          id: string;
          interview_session_id: string;
          topic: string;
          question_text: string;
          difficulty: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          interview_session_id: string;
          topic: string;
          question_text: string;
          difficulty?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          interview_session_id?: string;
          topic?: string;
          question_text?: string;
          difficulty?: string;
          created_at?: string;
        };
      };
      interview_answers: {
        Row: {
          id: string;
          question_id: string;
          answer_text: string;
          evaluation: {
            correctness: string;
            feedback: string;
            correctAnswer: string;
            improvementTips: string[];
          };
          created_at: string;
        };
        Insert: {
          id?: string;
          question_id: string;
          answer_text: string;
          evaluation?: Record<string, unknown>;
          created_at?: string;
        };
        Update: {
          id?: string;
          question_id?: string;
          answer_text?: string;
          evaluation?: Record<string, unknown>;
          created_at?: string;
        };
      };
    };
  };
}
