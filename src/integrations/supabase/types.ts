export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          article_key: string
          created_at: string
          event: string
          id: number
          platform: string
          source: string | null
        }
        ComputedFields: never
        Insert: {
          article_key: string
          created_at?: string
          event: string
          platform: string
          source?: string | null
        }
        Update: {
          article_key?: string
          created_at?: string
          event?: string
          platform?: string
          source?: string | null
        }
        Relationships: []
      }
      api_cache: {
        Row: {
          cache_key: string
          expires_at: string
          payload: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          expires_at: string
          payload: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          cache_key?: string
          expires_at?: string
          payload?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      bill_comments: {
        Row: {
          author_name: string | null
          bill_id: string
          body: string
          created_at: string
          device_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          bill_id: string
          body: string
          created_at?: string
          device_id: string
          id?: string
        }
        Update: {
          author_name?: string | null
          bill_id?: string
          body?: string
          created_at?: string
          device_id?: string
          id?: string
        }
        Relationships: []
      }
      bill_reactions: {
        Row: {
          bill_id: string
          created_at: string
          device_id: string
          id: string
          kind: string
        }
        ComputedFields: never
        Insert: {
          bill_id: string
          created_at?: string
          device_id: string
          id?: string
          kind: string
        }
        Update: {
          bill_id?: string
          created_at?: string
          device_id?: string
          id?: string
          kind?: string
        }
        Relationships: []
      }
      emails: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string
        }
        Relationships: []
      }
      follows: {
        Row: {
          bioguide_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bioguide_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          bioguide_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      licensed_sources: {
        Row: {
          allow_ai_summary: boolean
          allow_full_text: boolean
          allow_image: boolean
          allow_reader: boolean
          notes: string | null
          reviewed_at: string | null
          source: string
          terms_url: string | null
        }
        ComputedFields: never
        Insert: {
          allow_ai_summary?: boolean
          allow_full_text?: boolean
          allow_image?: boolean
          allow_reader?: boolean
          notes?: string | null
          reviewed_at?: string | null
          source: string
          terms_url?: string | null
        }
        Update: {
          allow_ai_summary?: boolean
          allow_full_text?: boolean
          allow_image?: boolean
          allow_reader?: boolean
          notes?: string | null
          reviewed_at?: string | null
          source?: string
          terms_url?: string | null
        }
        Relationships: []
      }
      news_articles: {
        Row: {
          ai_summarized_at: string | null
          article_key: string
          author: string | null
          category: string | null
          created_at: string
          id: string
          image_url: string | null
          published_at: string | null
          source: string
          source_summary: string | null
          summary: string | null
          tags: string[] | null
          title: string
          url: string
        }
        ComputedFields: never
        Insert: {
          ai_summarized_at?: string | null
          article_key?: string
          author?: string | null
          category?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          published_at?: string | null
          source: string
          source_summary?: string | null
          summary?: string | null
          tags?: string[] | null
          title: string
          url: string
        }
        Update: {
          ai_summarized_at?: string | null
          article_key?: string
          author?: string | null
          category?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          published_at?: string | null
          source?: string
          source_summary?: string | null
          summary?: string | null
          tags?: string[] | null
          title?: string
          url?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          metadata: Json | null
          read: boolean
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          read?: boolean
          title: string
          type: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          metadata?: Json | null
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          correct_answer: string | null
          difficulty: string | null
          explanation: string | null
          id: string
          option_a: string
          option_b: string
          option_c: string
          option_d: string
          order_index: number | null
          points: number | null
          question_text: string
          quiz_id: string | null
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          correct_answer?: string | null
          difficulty?: string | null
          explanation?: string | null
          id?: string
          option_a: string
          option_b: string
          option_c: string
          option_d: string
          order_index?: number | null
          points?: number | null
          question_text: string
          quiz_id?: string | null
          source_url?: string | null
        }
        Update: {
          correct_answer?: string | null
          difficulty?: string | null
          explanation?: string | null
          id?: string
          option_a?: string
          option_b?: string
          option_c?: string
          option_d?: string
          order_index?: number | null
          points?: number | null
          question_text?: string
          quiz_id?: string | null
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_streaks: {
        Row: {
          current_streak: number | null
          id: string
          last_quiz_date: string | null
          longest_streak: number | null
          total_points_from_quizzes: number | null
          total_quizzes_completed: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_streak?: number | null
          id?: string
          last_quiz_date?: string | null
          longest_streak?: number | null
          total_points_from_quizzes?: number | null
          total_quizzes_completed?: number | null
          user_id: string
        }
        Update: {
          current_streak?: number | null
          id?: string
          last_quiz_date?: string | null
          longest_streak?: number | null
          total_points_from_quizzes?: number | null
          total_quizzes_completed?: number | null
          user_id?: string
        }
        Relationships: []
      }
      quizzes: {
        Row: {
          bonus_points_perfect: number | null
          category: string | null
          created_at: string | null
          description: string | null
          difficulty: string | null
          generated_by: string | null
          id: string
          is_active: boolean | null
          points_per_question: number | null
          quiz_type: string | null
          source_id: string | null
          source_type: string | null
          time_limit_seconds: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          bonus_points_perfect?: number | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          difficulty?: string | null
          generated_by?: string | null
          id?: string
          is_active?: boolean | null
          points_per_question?: number | null
          quiz_type?: string | null
          source_id?: string | null
          source_type?: string | null
          time_limit_seconds?: number | null
          title: string
        }
        Update: {
          bonus_points_perfect?: number | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          difficulty?: string | null
          generated_by?: string | null
          id?: string
          is_active?: boolean | null
          points_per_question?: number | null
          quiz_type?: string | null
          source_id?: string | null
          source_type?: string | null
          time_limit_seconds?: number | null
          title?: string
        }
        Relationships: []
      }
      tracked_votes: {
        Row: {
          bill_id: string
          bill_number: string | null
          bill_title: string | null
          created_at: string
          scheduled_date: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bill_id: string
          bill_number?: string | null
          bill_title?: string | null
          created_at?: string
          scheduled_date?: string | null
          user_id: string
        }
        Update: {
          bill_id?: string
          bill_number?: string | null
          bill_title?: string | null
          created_at?: string
          scheduled_date?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_quiz_answers: {
        Row: {
          attempt_id: string | null
          id: string
          is_correct: boolean | null
          points_earned: number | null
          question_id: string | null
          time_taken_seconds: number | null
          user_answer: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_id?: string | null
          id?: string
          is_correct?: boolean | null
          points_earned?: number | null
          question_id?: string | null
          time_taken_seconds?: number | null
          user_answer?: string | null
        }
        Update: {
          attempt_id?: string | null
          id?: string
          is_correct?: boolean | null
          points_earned?: number | null
          question_id?: string | null
          time_taken_seconds?: number | null
          user_answer?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_quiz_answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "user_quiz_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_quiz_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_quiz_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "quiz_questions_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_quiz_attempts: {
        Row: {
          completed: boolean | null
          completed_at: string | null
          id: string
          percentage: number | null
          perfect_score: boolean | null
          points_earned: number | null
          quiz_id: string | null
          score: number | null
          started_at: string | null
          time_taken_seconds: number | null
          total_possible: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean | null
          completed_at?: string | null
          id?: string
          percentage?: number | null
          perfect_score?: boolean | null
          points_earned?: number | null
          quiz_id?: string | null
          score?: number | null
          started_at?: string | null
          time_taken_seconds?: number | null
          total_possible?: number | null
          user_id: string
        }
        Update: {
          completed?: boolean | null
          completed_at?: string | null
          id?: string
          percentage?: number | null
          perfect_score?: boolean | null
          points_earned?: number | null
          quiz_id?: string | null
          score?: number | null
          started_at?: string | null
          time_taken_seconds?: number | null
          total_possible?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_quiz_attempts_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      votes_live: {
        Row: {
          bill_number: string | null
          bill_summary: string | null
          bill_title: string | null
          bioguide_id: string | null
          category: string | null
          congress: number | null
          created_at: string
          id: string
          nay_count: number | null
          rep_name: string | null
          rep_party: string | null
          rep_state: string | null
          rep_vote: string | null
          result: string | null
          vote_date: string | null
          yea_count: number | null
        }
        ComputedFields: never
        Insert: {
          bill_number?: string | null
          bill_summary?: string | null
          bill_title?: string | null
          bioguide_id?: string | null
          category?: string | null
          congress?: number | null
          created_at?: string
          id?: string
          nay_count?: number | null
          rep_name?: string | null
          rep_party?: string | null
          rep_state?: string | null
          rep_vote?: string | null
          result?: string | null
          vote_date?: string | null
          yea_count?: number | null
        }
        Update: {
          bill_number?: string | null
          bill_summary?: string | null
          bill_title?: string | null
          bioguide_id?: string | null
          category?: string | null
          congress?: number | null
          created_at?: string
          id?: string
          nay_count?: number | null
          rep_name?: string | null
          rep_party?: string | null
          rep_state?: string | null
          rep_vote?: string | null
          result?: string | null
          vote_date?: string | null
          yea_count?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      quiz_questions_public: {
        Row: {
          difficulty: string | null
          id: string | null
          option_a: string | null
          option_b: string | null
          option_c: string | null
          option_d: string | null
          order_index: number | null
          points: number | null
          question_text: string | null
          quiz_id: string | null
          source_url: string | null
        }
        ComputedFields: never
        Insert: {
          difficulty?: string | null
          id?: string | null
          option_a?: string | null
          option_b?: string | null
          option_c?: string | null
          option_d?: string | null
          order_index?: number | null
          points?: number | null
          question_text?: string | null
          quiz_id?: string | null
          source_url?: string | null
        }
        Update: {
          difficulty?: string | null
          id?: string | null
          option_a?: string | null
          option_b?: string | null
          option_c?: string | null
          option_d?: string | null
          order_index?: number | null
          points?: number | null
          question_text?: string | null
          quiz_id?: string | null
          source_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_questions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_quiz_answer: {
        Args: { _answer: string; _question_id: string }
        Returns: {
          explanation: string
          is_correct: boolean
          points: number
        }[]
      }
      remove_bill_reaction: {
        Args: { _bill_id: string; _device_id: string; _kind: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
