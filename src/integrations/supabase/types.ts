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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      combat_reads: {
        Row: {
          algorithm_version: string | null
          calculated_at: string
          combat_score: number
          confidence: number
          created_at: string
          data_confidence: string | null
          f1_age_wear: number | null
          f1_durability: number | null
          f1_loss_method: number | null
          f1_momentum: number | null
          f1_strengths: Json | null
          f1_style_matchup: number | null
          f1_total_score: number | null
          f1_victory_method: number | null
          f1_weaknesses: Json | null
          f2_age_wear: number | null
          f2_durability: number | null
          f2_loss_method: number | null
          f2_momentum: number | null
          f2_strengths: Json | null
          f2_style_matchup: number | null
          f2_total_score: number | null
          f2_victory_method: number | null
          f2_weaknesses: Json | null
          fight_id: string | null
          fighter1_id: string | null
          fighter2_id: string | null
          id: string
          likely_finish: string | null
          predicted_winner_id: string | null
          predicted_winner_name: string
          reasoning: Json | null
        }
        Insert: {
          algorithm_version?: string | null
          calculated_at?: string
          combat_score: number
          confidence: number
          created_at?: string
          data_confidence?: string | null
          f1_age_wear?: number | null
          f1_durability?: number | null
          f1_loss_method?: number | null
          f1_momentum?: number | null
          f1_strengths?: Json | null
          f1_style_matchup?: number | null
          f1_total_score?: number | null
          f1_victory_method?: number | null
          f1_weaknesses?: Json | null
          f2_age_wear?: number | null
          f2_durability?: number | null
          f2_loss_method?: number | null
          f2_momentum?: number | null
          f2_strengths?: Json | null
          f2_style_matchup?: number | null
          f2_total_score?: number | null
          f2_victory_method?: number | null
          f2_weaknesses?: Json | null
          fight_id?: string | null
          fighter1_id?: string | null
          fighter2_id?: string | null
          id?: string
          likely_finish?: string | null
          predicted_winner_id?: string | null
          predicted_winner_name: string
          reasoning?: Json | null
        }
        Update: {
          algorithm_version?: string | null
          calculated_at?: string
          combat_score?: number
          confidence?: number
          created_at?: string
          data_confidence?: string | null
          f1_age_wear?: number | null
          f1_durability?: number | null
          f1_loss_method?: number | null
          f1_momentum?: number | null
          f1_strengths?: Json | null
          f1_style_matchup?: number | null
          f1_total_score?: number | null
          f1_victory_method?: number | null
          f1_weaknesses?: Json | null
          f2_age_wear?: number | null
          f2_durability?: number | null
          f2_loss_method?: number | null
          f2_momentum?: number | null
          f2_strengths?: Json | null
          f2_style_matchup?: number | null
          f2_total_score?: number | null
          f2_victory_method?: number | null
          f2_weaknesses?: Json | null
          fight_id?: string | null
          fighter1_id?: string | null
          fighter2_id?: string | null
          id?: string
          likely_finish?: string | null
          predicted_winner_id?: string | null
          predicted_winner_name?: string
          reasoning?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "combat_reads_fight_id_fkey"
            columns: ["fight_id"]
            isOneToOne: false
            referencedRelation: "fights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_reads_fighter1_id_fkey"
            columns: ["fighter1_id"]
            isOneToOne: false
            referencedRelation: "fighters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_reads_fighter2_id_fkey"
            columns: ["fighter2_id"]
            isOneToOne: false
            referencedRelation: "fighters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "combat_reads_predicted_winner_id_fkey"
            columns: ["predicted_winner_id"]
            isOneToOne: false
            referencedRelation: "fighters"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          created_at: string
          data_source: string | null
          event_date: string | null
          external_id: string | null
          id: string
          last_synced_at: string | null
          location: string | null
          name: string
          sport: string
          status: string | null
          venue: string | null
        }
        Insert: {
          created_at?: string
          data_source?: string | null
          event_date?: string | null
          external_id?: string | null
          id?: string
          last_synced_at?: string | null
          location?: string | null
          name: string
          sport: string
          status?: string | null
          venue?: string | null
        }
        Update: {
          created_at?: string
          data_source?: string | null
          event_date?: string | null
          external_id?: string | null
          id?: string
          last_synced_at?: string | null
          location?: string | null
          name?: string
          sport?: string
          status?: string | null
          venue?: string | null
        }
        Relationships: []
      }
      fight_history: {
        Row: {
          created_at: string
          data_source: string | null
          event_name: string | null
          fight_date: string | null
          fighter_id: string | null
          id: string
          method: string
          opponent_id: string | null
          opponent_name: string
          result: string
          round: number | null
        }
        Insert: {
          created_at?: string
          data_source?: string | null
          event_name?: string | null
          fight_date?: string | null
          fighter_id?: string | null
          id?: string
          method: string
          opponent_id?: string | null
          opponent_name: string
          result: string
          round?: number | null
        }
        Update: {
          created_at?: string
          data_source?: string | null
          event_name?: string | null
          fight_date?: string | null
          fighter_id?: string | null
          id?: string
          method?: string
          opponent_id?: string | null
          opponent_name?: string
          result?: string
          round?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fight_history_fighter_id_fkey"
            columns: ["fighter_id"]
            isOneToOne: false
            referencedRelation: "fighters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fight_history_opponent_id_fkey"
            columns: ["opponent_id"]
            isOneToOne: false
            referencedRelation: "fighters"
            referencedColumns: ["id"]
          },
        ]
      }
      fighters: {
        Row: {
          age: number | null
          country: string | null
          created_at: string
          data_confidence: string | null
          data_source: string | null
          external_id: string | null
          height: string | null
          id: string
          image_url: string | null
          last_synced_at: string | null
          losses_dec: number | null
          losses_ko: number | null
          losses_sub: number | null
          losses_total: number | null
          name: string
          nickname: string | null
          reach: string | null
          record: string | null
          sport: string
          stance: string | null
          streak: number | null
          updated_at: string
          weight_class: string | null
          wins_dec: number | null
          wins_ko: number | null
          wins_sub: number | null
          wins_total: number | null
        }
        Insert: {
          age?: number | null
          country?: string | null
          created_at?: string
          data_confidence?: string | null
          data_source?: string | null
          external_id?: string | null
          height?: string | null
          id?: string
          image_url?: string | null
          last_synced_at?: string | null
          losses_dec?: number | null
          losses_ko?: number | null
          losses_sub?: number | null
          losses_total?: number | null
          name: string
          nickname?: string | null
          reach?: string | null
          record?: string | null
          sport: string
          stance?: string | null
          streak?: number | null
          updated_at?: string
          weight_class?: string | null
          wins_dec?: number | null
          wins_ko?: number | null
          wins_sub?: number | null
          wins_total?: number | null
        }
        Update: {
          age?: number | null
          country?: string | null
          created_at?: string
          data_confidence?: string | null
          data_source?: string | null
          external_id?: string | null
          height?: string | null
          id?: string
          image_url?: string | null
          last_synced_at?: string | null
          losses_dec?: number | null
          losses_ko?: number | null
          losses_sub?: number | null
          losses_total?: number | null
          name?: string
          nickname?: string | null
          reach?: string | null
          record?: string | null
          sport?: string
          stance?: string | null
          streak?: number | null
          updated_at?: string
          weight_class?: string | null
          wins_dec?: number | null
          wins_ko?: number | null
          wins_sub?: number | null
          wins_total?: number | null
        }
        Relationships: []
      }
      fights: {
        Row: {
          created_at: string
          data_source: string | null
          event_id: string | null
          external_id: string | null
          fighter1_id: string | null
          fighter1_name: string
          fighter2_id: string | null
          fighter2_name: string
          id: string
          is_main_event: boolean | null
          last_synced_at: string | null
          result_method: string | null
          result_round: number | null
          scheduled_rounds: number | null
          status: string | null
          weight_class: string | null
          winner_id: string | null
        }
        Insert: {
          created_at?: string
          data_source?: string | null
          event_id?: string | null
          external_id?: string | null
          fighter1_id?: string | null
          fighter1_name: string
          fighter2_id?: string | null
          fighter2_name: string
          id?: string
          is_main_event?: boolean | null
          last_synced_at?: string | null
          result_method?: string | null
          result_round?: number | null
          scheduled_rounds?: number | null
          status?: string | null
          weight_class?: string | null
          winner_id?: string | null
        }
        Update: {
          created_at?: string
          data_source?: string | null
          event_id?: string | null
          external_id?: string | null
          fighter1_id?: string | null
          fighter1_name?: string
          fighter2_id?: string | null
          fighter2_name?: string
          id?: string
          is_main_event?: boolean | null
          last_synced_at?: string | null
          result_method?: string | null
          result_round?: number | null
          scheduled_rounds?: number | null
          status?: string | null
          weight_class?: string | null
          winner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fights_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fights_fighter1_id_fkey"
            columns: ["fighter1_id"]
            isOneToOne: false
            referencedRelation: "fighters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fights_fighter2_id_fkey"
            columns: ["fighter2_id"]
            isOneToOne: false
            referencedRelation: "fighters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fights_winner_id_fkey"
            columns: ["winner_id"]
            isOneToOne: false
            referencedRelation: "fighters"
            referencedColumns: ["id"]
          },
        ]
      }
      market_evaluations: {
        Row: {
          best_odds: number | null
          bet_allowed: boolean | null
          block_reason: string | null
          bookmaker: string | null
          bookmaker_count: number | null
          calculated_at: string
          combat_read_id: string | null
          created_at: string
          edge: number | null
          ev: number | null
          fight_id: string | null
          id: string
          implied_probability: number | null
          kelly: number | null
          our_probability: number | null
          pick_type: string | null
          pinnacle_included: boolean | null
        }
        Insert: {
          best_odds?: number | null
          bet_allowed?: boolean | null
          block_reason?: string | null
          bookmaker?: string | null
          bookmaker_count?: number | null
          calculated_at?: string
          combat_read_id?: string | null
          created_at?: string
          edge?: number | null
          ev?: number | null
          fight_id?: string | null
          id?: string
          implied_probability?: number | null
          kelly?: number | null
          our_probability?: number | null
          pick_type?: string | null
          pinnacle_included?: boolean | null
        }
        Update: {
          best_odds?: number | null
          bet_allowed?: boolean | null
          block_reason?: string | null
          bookmaker?: string | null
          bookmaker_count?: number | null
          calculated_at?: string
          combat_read_id?: string | null
          created_at?: string
          edge?: number | null
          ev?: number | null
          fight_id?: string | null
          id?: string
          implied_probability?: number | null
          kelly?: number | null
          our_probability?: number | null
          pick_type?: string | null
          pinnacle_included?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "market_evaluations_combat_read_id_fkey"
            columns: ["combat_read_id"]
            isOneToOne: false
            referencedRelation: "combat_reads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "market_evaluations_fight_id_fkey"
            columns: ["fight_id"]
            isOneToOne: false
            referencedRelation: "fights"
            referencedColumns: ["id"]
          },
        ]
      }
      odds: {
        Row: {
          bookmaker: string
          bookmaker_key: string | null
          created_at: string
          data_source: string | null
          fight_id: string | null
          fighter1_odds: number | null
          fighter2_odds: number | null
          id: string
          is_pinnacle: boolean | null
          last_update: string | null
          market_type: string | null
        }
        Insert: {
          bookmaker: string
          bookmaker_key?: string | null
          created_at?: string
          data_source?: string | null
          fight_id?: string | null
          fighter1_odds?: number | null
          fighter2_odds?: number | null
          id?: string
          is_pinnacle?: boolean | null
          last_update?: string | null
          market_type?: string | null
        }
        Update: {
          bookmaker?: string
          bookmaker_key?: string | null
          created_at?: string
          data_source?: string | null
          fight_id?: string | null
          fighter1_odds?: number | null
          fighter2_odds?: number | null
          id?: string
          is_pinnacle?: boolean | null
          last_update?: string | null
          market_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "odds_fight_id_fkey"
            columns: ["fight_id"]
            isOneToOne: false
            referencedRelation: "fights"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
  public: {
    Enums: {},
  },
} as const
