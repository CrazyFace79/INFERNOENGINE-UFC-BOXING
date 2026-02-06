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
      bet_history: {
        Row: {
          created_at: string
          decision_id: string | null
          event_date: string
          event_id: string | null
          fight_id: string
          fighter_picked: string
          id: string
          odds_at_pick: number
          pick_type: string
          profit_loss: number | null
          result: string | null
          settled_at: string | null
          sport: string
          stake_units: number | null
        }
        Insert: {
          created_at?: string
          decision_id?: string | null
          event_date: string
          event_id?: string | null
          fight_id: string
          fighter_picked: string
          id?: string
          odds_at_pick: number
          pick_type: string
          profit_loss?: number | null
          result?: string | null
          settled_at?: string | null
          sport: string
          stake_units?: number | null
        }
        Update: {
          created_at?: string
          decision_id?: string | null
          event_date?: string
          event_id?: string | null
          fight_id?: string
          fighter_picked?: string
          id?: string
          odds_at_pick?: number
          pick_type?: string
          profit_loss?: number | null
          result?: string | null
          settled_at?: string | null
          sport?: string
          stake_units?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bet_history_decision_id_fkey"
            columns: ["decision_id"]
            isOneToOne: false
            referencedRelation: "system_decisions"
            referencedColumns: ["id"]
          },
        ]
      }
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
      defensive_days: {
        Row: {
          activated_at: string | null
          created_at: string
          date: string
          global_risk_score: number | null
          id: string
          is_defensive: boolean
          reason: string | null
          valid_picks_count: number | null
        }
        Insert: {
          activated_at?: string | null
          created_at?: string
          date?: string
          global_risk_score?: number | null
          id?: string
          is_defensive?: boolean
          reason?: string | null
          valid_picks_count?: number | null
        }
        Update: {
          activated_at?: string | null
          created_at?: string
          date?: string
          global_risk_score?: number | null
          id?: string
          is_defensive?: boolean
          reason?: string | null
          valid_picks_count?: number | null
        }
        Relationships: []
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
      market_traps: {
        Row: {
          created_at: string
          current_odds: number | null
          data_points: Json | null
          detected_at: string
          explanation: string
          fight_id: string
          id: string
          movement_percent: number | null
          opening_odds: number | null
          severity: string | null
          trap_type: string
        }
        Insert: {
          created_at?: string
          current_odds?: number | null
          data_points?: Json | null
          detected_at?: string
          explanation: string
          fight_id: string
          id?: string
          movement_percent?: number | null
          opening_odds?: number | null
          severity?: string | null
          trap_type: string
        }
        Update: {
          created_at?: string
          current_odds?: number | null
          data_points?: Json | null
          detected_at?: string
          explanation?: string
          fight_id?: string
          id?: string
          movement_percent?: number | null
          opening_odds?: number | null
          severity?: string | null
          trap_type?: string
        }
        Relationships: []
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
      system_decisions: {
        Row: {
          algorithm_version: string | null
          calculated_at: string
          cie_score: number | null
          created_at: string
          decision: Database["public"]["Enums"]["decision_state"]
          decision_reason: string
          decision_reasons: Json | null
          discarded_reasons: Json | null
          edge_post_market: number | null
          event_id: string | null
          fight_id: string
          id: string
          market_trap_detected: boolean | null
          market_trap_reason: string | null
          market_trap_type: string | null
          odds_volatility: number | null
        }
        Insert: {
          algorithm_version?: string | null
          calculated_at?: string
          cie_score?: number | null
          created_at?: string
          decision?: Database["public"]["Enums"]["decision_state"]
          decision_reason: string
          decision_reasons?: Json | null
          discarded_reasons?: Json | null
          edge_post_market?: number | null
          event_id?: string | null
          fight_id: string
          id?: string
          market_trap_detected?: boolean | null
          market_trap_reason?: string | null
          market_trap_type?: string | null
          odds_volatility?: number | null
        }
        Update: {
          algorithm_version?: string | null
          calculated_at?: string
          cie_score?: number | null
          created_at?: string
          decision?: Database["public"]["Enums"]["decision_state"]
          decision_reason?: string
          decision_reasons?: Json | null
          discarded_reasons?: Json | null
          edge_post_market?: number | null
          event_id?: string | null
          fight_id?: string
          id?: string
          market_trap_detected?: boolean | null
          market_trap_reason?: string | null
          market_trap_type?: string | null
          odds_volatility?: number | null
        }
        Relationships: []
      }
      system_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          ip_address: string | null
          session_id: string | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      track_record: {
        Row: {
          calculated_at: string
          created_at: string
          events_skipped: number | null
          events_total: number | null
          id: string
          losing_picks: number | null
          max_drawdown: number | null
          odds_range: string | null
          period_end: string
          period_start: string
          period_type: string
          pick_type: string | null
          push_picks: number | null
          roi: number | null
          skip_rate: number | null
          sport: string
          total_picks: number | null
          total_return: number | null
          total_stake: number | null
          winning_picks: number | null
          yield: number | null
        }
        Insert: {
          calculated_at?: string
          created_at?: string
          events_skipped?: number | null
          events_total?: number | null
          id?: string
          losing_picks?: number | null
          max_drawdown?: number | null
          odds_range?: string | null
          period_end: string
          period_start: string
          period_type: string
          pick_type?: string | null
          push_picks?: number | null
          roi?: number | null
          skip_rate?: number | null
          sport: string
          total_picks?: number | null
          total_return?: number | null
          total_stake?: number | null
          winning_picks?: number | null
          yield?: number | null
        }
        Update: {
          calculated_at?: string
          created_at?: string
          events_skipped?: number | null
          events_total?: number | null
          id?: string
          losing_picks?: number | null
          max_drawdown?: number | null
          odds_range?: string | null
          period_end?: string
          period_start?: string
          period_type?: string
          pick_type?: string | null
          push_picks?: number | null
          roi?: number | null
          skip_rate?: number | null
          sport?: string
          total_picks?: number | null
          total_return?: number | null
          total_stake?: number | null
          winning_picks?: number | null
          yield?: number | null
        }
        Relationships: []
      }
      user_risk_tracking: {
        Row: {
          bets_count: number | null
          created_at: string
          date: string
          exposure_amount: number | null
          id: string
          risk_exceeded: boolean | null
          risk_score: number | null
          session_id: string | null
          sport: string
          total_stake: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          bets_count?: number | null
          created_at?: string
          date?: string
          exposure_amount?: number | null
          id?: string
          risk_exceeded?: boolean | null
          risk_score?: number | null
          session_id?: string | null
          sport: string
          total_stake?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bets_count?: number | null
          created_at?: string
          date?: string
          exposure_amount?: number | null
          id?: string
          risk_exceeded?: boolean | null
          risk_score?: number | null
          session_id?: string | null
          sport?: string
          total_stake?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "user" | "pro" | "elite" | "owner"
      decision_state: "APOSTAR" | "OBSERVAR" | "NO_TOCAR"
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
    Enums: {
      app_role: ["user", "pro", "elite", "owner"],
      decision_state: ["APOSTAR", "OBSERVAR", "NO_TOCAR"],
    },
  },
} as const
