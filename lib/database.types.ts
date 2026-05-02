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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      agent_messages: {
        Row: {
          channel: string
          created_at: string | null
          direction: string
          id: string
          message_text: string
          parsed_intent: string | null
          provider_message_id: string | null
          related_portfolio_update_id: string | null
          related_review_card_id: string | null
          startup_id: string | null
        }
        Insert: {
          channel: string
          created_at?: string | null
          direction: string
          id?: string
          message_text: string
          parsed_intent?: string | null
          provider_message_id?: string | null
          related_portfolio_update_id?: string | null
          related_review_card_id?: string | null
          startup_id?: string | null
        }
        Update: {
          channel?: string
          created_at?: string | null
          direction?: string
          id?: string
          message_text?: string
          parsed_intent?: string | null
          provider_message_id?: string | null
          related_portfolio_update_id?: string | null
          related_review_card_id?: string | null
          startup_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_messages_related_portfolio_update_id_fkey"
            columns: ["related_portfolio_update_id"]
            isOneToOne: false
            referencedRelation: "portfolio_updates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_messages_related_review_card_id_fkey"
            columns: ["related_review_card_id"]
            isOneToOne: false
            referencedRelation: "dashboard_review_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_messages_related_review_card_id_fkey"
            columns: ["related_review_card_id"]
            isOneToOne: false
            referencedRelation: "review_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_messages_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      generated_content: {
        Row: {
          body: string
          channel: string
          created_at: string | null
          excluded_startup_ids: string[]
          id: string
          included_startup_ids: string[]
          published_at: string | null
          review_card_id: string | null
          scheduled_at: string | null
          status: string
          title: string | null
          updated_at: string | null
        }
        Insert: {
          body: string
          channel: string
          created_at?: string | null
          excluded_startup_ids?: string[]
          id?: string
          included_startup_ids?: string[]
          published_at?: string | null
          review_card_id?: string | null
          scheduled_at?: string | null
          status?: string
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          body?: string
          channel?: string
          created_at?: string | null
          excluded_startup_ids?: string[]
          id?: string
          included_startup_ids?: string[]
          published_at?: string | null
          review_card_id?: string | null
          scheduled_at?: string | null
          status?: string
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "generated_content_review_card_id_fkey"
            columns: ["review_card_id"]
            isOneToOne: false
            referencedRelation: "dashboard_review_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "generated_content_review_card_id_fkey"
            columns: ["review_card_id"]
            isOneToOne: false
            referencedRelation: "review_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      portfolio_updates: {
        Row: {
          confidence: number
          created_at: string | null
          embargo_until: string | null
          evidence: string[]
          id: string
          importance_score: number
          milestone_type: string | null
          public_participation_status: string
          signal_ids: string[]
          startup_ids: string[]
          suggested_action: string | null
          summary: string | null
          timeline_date: string | null
          title: string
          updated_at: string | null
          validation_status: string
        }
        Insert: {
          confidence?: number
          created_at?: string | null
          embargo_until?: string | null
          evidence?: string[]
          id?: string
          importance_score?: number
          milestone_type?: string | null
          public_participation_status?: string
          signal_ids?: string[]
          startup_ids?: string[]
          suggested_action?: string | null
          summary?: string | null
          timeline_date?: string | null
          title: string
          updated_at?: string | null
          validation_status?: string
        }
        Update: {
          confidence?: number
          created_at?: string | null
          embargo_until?: string | null
          evidence?: string[]
          id?: string
          importance_score?: number
          milestone_type?: string | null
          public_participation_status?: string
          signal_ids?: string[]
          startup_ids?: string[]
          suggested_action?: string | null
          summary?: string | null
          timeline_date?: string | null
          title?: string
          updated_at?: string | null
          validation_status?: string
        }
        Relationships: []
      }
      resources: {
        Row: {
          category: string
          created_at: string | null
          id: string
          last_checked_at: string | null
          last_content_hash: string | null
          scan_frequency: string
          startup_id: string | null
          status: string
          type: string
          updated_at: string | null
          url: string
        }
        Insert: {
          category: string
          created_at?: string | null
          id?: string
          last_checked_at?: string | null
          last_content_hash?: string | null
          scan_frequency?: string
          startup_id?: string | null
          status?: string
          type: string
          updated_at?: string | null
          url: string
        }
        Update: {
          category?: string
          created_at?: string | null
          id?: string
          last_checked_at?: string | null
          last_content_hash?: string | null
          scan_frequency?: string
          startup_id?: string | null
          status?: string
          type?: string
          updated_at?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "resources_startup_id_fkey"
            columns: ["startup_id"]
            isOneToOne: false
            referencedRelation: "startups"
            referencedColumns: ["id"]
          },
        ]
      }
      review_cards: {
        Row: {
          card_type: string
          created_at: string | null
          id: string
          portfolio_update_ids: string[]
          qstp_status: string
          startup_ids: string[]
          suggested_action: string | null
          summary: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          card_type: string
          created_at?: string | null
          id?: string
          portfolio_update_ids?: string[]
          qstp_status?: string
          startup_ids?: string[]
          suggested_action?: string | null
          summary?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          card_type?: string
          created_at?: string | null
          id?: string
          portfolio_update_ids?: string[]
          qstp_status?: string
          startup_ids?: string[]
          suggested_action?: string | null
          summary?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      scan_job_items: {
        Row: {
          created_at: string | null
          error_message: string | null
          id: string
          resource_id: string | null
          result_summary: string | null
          scan_job_id: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          id?: string
          resource_id?: string | null
          result_summary?: string | null
          scan_job_id?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          id?: string
          resource_id?: string | null
          result_summary?: string | null
          scan_job_id?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scan_job_items_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scan_job_items_scan_job_id_fkey"
            columns: ["scan_job_id"]
            isOneToOne: false
            referencedRelation: "scan_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_jobs: {
        Row: {
          completed_at: string | null
          created_at: string | null
          error_message: string | null
          id: string
          job_type: string
          started_at: string | null
          status: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          job_type: string
          started_at?: string | null
          status?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          id?: string
          job_type?: string
          started_at?: string | null
          status?: string
        }
        Relationships: []
      }
      signals: {
        Row: {
          content_hash: string | null
          created_at: string | null
          detected_at: string | null
          extracted_summary: string | null
          id: string
          raw_text: string
          relevance_score: number
          resource_ids: string[]
          source_urls: string[]
          startup_ids: string[]
          status: string
          updated_at: string | null
        }
        Insert: {
          content_hash?: string | null
          created_at?: string | null
          detected_at?: string | null
          extracted_summary?: string | null
          id?: string
          raw_text: string
          relevance_score?: number
          resource_ids?: string[]
          source_urls?: string[]
          startup_ids?: string[]
          status?: string
          updated_at?: string | null
        }
        Update: {
          content_hash?: string | null
          created_at?: string | null
          detected_at?: string | null
          extracted_summary?: string | null
          id?: string
          raw_text?: string
          relevance_score?: number
          resource_ids?: string[]
          source_urls?: string[]
          startup_ids?: string[]
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      slack_agent_requests: {
        Row: {
          created_at: string | null
          id: string
          parsed_intent: string | null
          related_review_card_id: string | null
          related_startup_ids: string[]
          request_text: string
          requested_by: string | null
          status: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          parsed_intent?: string | null
          related_review_card_id?: string | null
          related_startup_ids?: string[]
          request_text: string
          requested_by?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          parsed_intent?: string | null
          related_review_card_id?: string | null
          related_startup_ids?: string[]
          request_text?: string
          requested_by?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "slack_agent_requests_related_review_card_id_fkey"
            columns: ["related_review_card_id"]
            isOneToOne: false
            referencedRelation: "dashboard_review_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "slack_agent_requests_related_review_card_id_fkey"
            columns: ["related_review_card_id"]
            isOneToOne: false
            referencedRelation: "review_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      startups: {
        Row: {
          assigned_owner_name: string | null
          cohort: string | null
          created_at: string | null
          description: string | null
          founder_email: string | null
          founder_name: string | null
          founder_phone: string | null
          id: string
          instagram_url: string | null
          linkedin_url: string | null
          name: string
          resource_bundle_size: number | null
          sector: string | null
          stage: string | null
          status: string
          updated_at: string | null
          website_url: string | null
        }
        Insert: {
          assigned_owner_name?: string | null
          cohort?: string | null
          created_at?: string | null
          description?: string | null
          founder_email?: string | null
          founder_name?: string | null
          founder_phone?: string | null
          id?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          name: string
          resource_bundle_size?: number | null
          sector?: string | null
          stage?: string | null
          status?: string
          updated_at?: string | null
          website_url?: string | null
        }
        Update: {
          assigned_owner_name?: string | null
          cohort?: string | null
          created_at?: string | null
          description?: string | null
          founder_email?: string | null
          founder_name?: string | null
          founder_phone?: string | null
          id?: string
          instagram_url?: string | null
          linkedin_url?: string | null
          name?: string
          resource_bundle_size?: number | null
          sector?: string | null
          stage?: string | null
          status?: string
          updated_at?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      dashboard_metrics: {
        Row: {
          active_startups: number | null
          pending_founder_items: number | null
          posts_published: number | null
          ready_for_content: number | null
          updates_this_week: number | null
        }
        Relationships: []
      }
      dashboard_review_cards: {
        Row: {
          card_type: string | null
          created_at: string | null
          id: string | null
          max_importance_score: number | null
          portfolio_update_ids: string[] | null
          qstp_status: string | null
          startup_ids: string[] | null
          startup_names: string[] | null
          suggested_action: string | null
          title: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      create_scan_outcome_bundle: {
        Args: {
          p_error_message?: string
          p_item_status: string
          p_portfolio_confidence?: number
          p_portfolio_embargo_until?: string
          p_portfolio_evidence?: string[]
          p_portfolio_importance_score?: number
          p_portfolio_milestone_type?: string
          p_portfolio_public_participation_status?: string
          p_portfolio_signal_ids?: string[]
          p_portfolio_startup_ids?: string[]
          p_portfolio_suggested_action?: string
          p_portfolio_summary?: string
          p_portfolio_title?: string
          p_portfolio_validation_status?: string
          p_resource_id?: string
          p_result_summary?: string
          p_review_card_type?: string
          p_review_qstp_status?: string
          p_review_startup_ids?: string[]
          p_review_suggested_action?: string
          p_review_summary?: string
          p_review_title?: string
          p_scan_job_id: string
          p_signal_content_hash: string
          p_signal_id: string
          p_signal_status: string
        }
        Returns: {
          portfolio_update_id: string
          review_card_id: string
          scan_job_item_id: string
        }[]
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
