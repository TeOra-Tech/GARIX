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
      app_purchase_links: {
        Row: {
          apple_external_purchase_id: string | null
          apple_reported_at: string | null
          apple_token_expires_at: string | null
          created_at: string
          external_token: string | null
          garage_id: string | null
          id: string
          platform: string
          product: string
          program: string
          token_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          apple_external_purchase_id?: string | null
          apple_reported_at?: string | null
          apple_token_expires_at?: string | null
          created_at?: string
          external_token?: string | null
          garage_id?: string | null
          id?: string
          platform: string
          product: string
          program: string
          token_type?: string | null
          user_id?: string | null
        }
        Update: {
          apple_external_purchase_id?: string | null
          apple_reported_at?: string | null
          apple_token_expires_at?: string | null
          created_at?: string
          external_token?: string | null
          garage_id?: string | null
          id?: string
          platform?: string
          product?: string
          program?: string
          token_type?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "app_purchase_links_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      app_purchase_transactions: {
        Row: {
          amount_cents: number
          apple_report_error: string | null
          apple_reported_at: string | null
          created_at: string
          currency: string
          google_report_error: string | null
          google_reported_at: string | null
          id: string
          kind: string
          link_id: string
          occurred_at: string
          period_end: string | null
          period_start: string | null
          stripe_ref: string
          stripe_subscription_id: string | null
          tax_cents: number
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          apple_report_error?: string | null
          apple_reported_at?: string | null
          created_at?: string
          currency?: string
          google_report_error?: string | null
          google_reported_at?: string | null
          id?: string
          kind: string
          link_id: string
          occurred_at?: string
          period_end?: string | null
          period_start?: string | null
          stripe_ref: string
          stripe_subscription_id?: string | null
          tax_cents?: number
        }
        Update: {
          amount_cents?: number
          apple_report_error?: string | null
          apple_reported_at?: string | null
          created_at?: string
          currency?: string
          google_report_error?: string | null
          google_reported_at?: string | null
          id?: string
          kind?: string
          link_id?: string
          occurred_at?: string
          period_end?: string | null
          period_start?: string | null
          stripe_ref?: string
          stripe_subscription_id?: string | null
          tax_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "app_purchase_transactions_link_id_fkey"
            columns: ["link_id"]
            isOneToOne: false
            referencedRelation: "app_purchase_links"
            referencedColumns: ["id"]
          },
        ]
      }
      apple_external_purchase_reports: {
        Row: {
          body: NonNullable<Json>
          environment: string
          external_purchase_id: string
          http_status: number | null
          request_identifier: string
          response: string | null
          sent_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          body: NonNullable<Json>
          environment: string
          external_purchase_id: string
          http_status?: number | null
          request_identifier?: string
          response?: string | null
          sent_at?: string
          status: string
        }
        Update: {
          body?: NonNullable<Json>
          environment?: string
          external_purchase_id?: string
          http_status?: number | null
          request_identifier?: string
          response?: string | null
          sent_at?: string
          status?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          created_at: string
          customer_id: string
          garage_id: string
          id: string
          notes: string | null
          request_id: string | null
          slot_id: string | null
          starts_at: string
          status: string
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          garage_id: string
          id?: string
          notes?: string | null
          request_id?: string | null
          slot_id?: string | null
          starts_at: string
          status?: string
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string
          garage_id?: string
          id?: string
          notes?: string | null
          request_id?: string | null
          slot_id?: string | null
          starts_at?: string
          status?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "availability_slots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          after_state: Json | null
          before_state: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: unknown
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      availability_slots: {
        Row: {
          ends_at: string
          garage_id: string
          id: string
          is_booked: boolean
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          ends_at: string
          garage_id: string
          id?: string
          is_booked?: boolean
          starts_at: string
        }
        Update: {
          ends_at?: string
          garage_id?: string
          id?: string
          is_booked?: boolean
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_slots_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_rules: {
        Row: {
          garage_id: string
          lead_time_hours: number
          max_daily_bookings: number | null
          slot_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          garage_id: string
          lead_time_hours?: number
          max_daily_bookings?: number | null
          slot_minutes?: number
          updated_at?: string
        }
        Update: {
          garage_id?: string
          lead_time_hours?: number
          max_daily_bookings?: number | null
          slot_minutes?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_rules_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: true
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          created_at: string
          customer_id: string | null
          customer_name: string | null
          customer_phone: string | null
          duration_minutes: number
          garage_id: string
          id: string
          notes: string | null
          quote_id: string | null
          request_id: string | null
          scheduled_at: string
          status: string
          title: string
          updated_at: string
          vehicle_reg: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          duration_minutes?: number
          garage_id: string
          id?: string
          notes?: string | null
          quote_id?: string | null
          request_id?: string | null
          scheduled_at: string
          status?: string
          title: string
          updated_at?: string
          vehicle_reg?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          duration_minutes?: number
          garage_id?: string
          id?: string
          notes?: string | null
          quote_id?: string | null
          request_id?: string | null
          scheduled_at?: string
          status?: string
          title?: string
          updated_at?: string
          vehicle_reg?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      breakdown_requests: {
        Row: {
          created_at: string
          customer_id: string
          description: string | null
          id: string
          location: unknown
          status: string
          vehicle_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          description?: string | null
          id?: string
          location: unknown
          status?: string
          vehicle_id?: string | null
        }
        Update: {
          created_at?: string
          customer_id?: string
          description?: string | null
          id?: string
          location?: unknown
          status?: string
          vehicle_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "breakdown_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "breakdown_requests_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      charger_types: {
        Row: {
          id: string
          max_kw: number | null
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          max_kw?: number | null
          name: string
        }
        Update: {
          id?: string
          max_kw?: number | null
          name?: string
        }
        Relationships: []
      }
      charging_reviews: {
        Row: {
          body: string | null
          created_at: string
          id: string
          rating: number
          station_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          rating: number
          station_id: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          rating?: number
          station_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "charging_reviews_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "charging_stations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charging_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      charging_station_chargers: {
        Row: {
          charger_type_id: string
          count: number
          station_id: string
        }
        ComputedFields: never
        Insert: {
          charger_type_id: string
          count?: number
          station_id: string
        }
        Update: {
          charger_type_id?: string
          count?: number
          station_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "charging_station_chargers_charger_type_id_fkey"
            columns: ["charger_type_id"]
            isOneToOne: false
            referencedRelation: "charger_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "charging_station_chargers_station_id_fkey"
            columns: ["station_id"]
            isOneToOne: false
            referencedRelation: "charging_stations"
            referencedColumns: ["id"]
          },
        ]
      }
      charging_stations: {
        Row: {
          address: string | null
          county: string | null
          created_at: string
          id: string
          is_public: boolean
          location: unknown
          name: string
          operator: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          county?: string | null
          created_at?: string
          id?: string
          is_public?: boolean
          location: unknown
          name: string
          operator?: string | null
        }
        Update: {
          address?: string | null
          county?: string | null
          created_at?: string
          id?: string
          is_public?: boolean
          location?: unknown
          name?: string
          operator?: string | null
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          customer_id: string
          garage_id: string
          id: string
          last_message_at: string | null
          request_id: string | null
          status: Database["public"]["Enums"]["conversation_status"]
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          garage_id: string
          id?: string
          last_message_at?: string | null
          request_id?: string | null
          status?: Database["public"]["Enums"]["conversation_status"]
        }
        Update: {
          created_at?: string
          customer_id?: string
          garage_id?: string
          id?: string
          last_message_at?: string | null
          request_id?: string | null
          status?: Database["public"]["Enums"]["conversation_status"]
        }
        Relationships: [
          {
            foreignKeyName: "conversations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_packs: {
        Row: {
          credits: number
          id: string
          is_active: boolean
          price_eur: number
          sort_order: number
          stripe_price_id: string | null
        }
        ComputedFields: never
        Insert: {
          credits: number
          id?: string
          is_active?: boolean
          price_eur: number
          sort_order?: number
          stripe_price_id?: string | null
        }
        Update: {
          credits?: number
          id?: string
          is_active?: boolean
          price_eur?: number
          sort_order?: number
          stripe_price_id?: string | null
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          created_by: string | null
          description: string | null
          garage_id: string
          id: string
          reference_id: string | null
          type: Database["public"]["Enums"]["credit_tx_type"]
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          garage_id: string
          id?: string
          reference_id?: string | null
          type: Database["public"]["Enums"]["credit_tx_type"]
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          created_by?: string | null
          description?: string | null
          garage_id?: string
          id?: string
          reference_id?: string | null
          type?: Database["public"]["Enums"]["credit_tx_type"]
        }
        Relationships: [
          {
            foreignKeyName: "credit_transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "credit_transactions_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_wallets: {
        Row: {
          balance: number
          garage_id: string
          low_balance_threshold: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          garage_id: string
          low_balance_threshold?: number
          updated_at?: string
        }
        Update: {
          balance?: number
          garage_id?: string
          low_balance_threshold?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_wallets_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: true
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      dispatches: {
        Row: {
          arrived_at: string | null
          breakdown_id: string
          completed_at: string | null
          dispatched_at: string
          eta_minutes: number | null
          garage_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          arrived_at?: string | null
          breakdown_id: string
          completed_at?: string | null
          dispatched_at?: string
          eta_minutes?: number | null
          garage_id: string
          id?: string
        }
        Update: {
          arrived_at?: string | null
          breakdown_id?: string
          completed_at?: string | null
          dispatched_at?: string
          eta_minutes?: number | null
          garage_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dispatches_breakdown_id_fkey"
            columns: ["breakdown_id"]
            isOneToOne: false
            referencedRelation: "breakdown_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dispatches_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          created_at: string
          id: string
          opened_by: string | null
          reason: string
          request_id: string
          resolution: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          opened_by?: string | null
          reason: string
          request_id: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          opened_by?: string | null
          reason?: string
          request_id?: string
          resolution?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      featured_campaigns: {
        Row: {
          created_at: string
          credits_charged: number
          ends_at: string
          garage_id: string
          id: string
          placement: string
          starts_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits_charged?: number
          ends_at: string
          garage_id: string
          id?: string
          placement?: string
          starts_at: string
          status?: string
        }
        Update: {
          created_at?: string
          credits_charged?: number
          ends_at?: string
          garage_id?: string
          id?: string
          placement?: string
          starts_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "featured_campaigns_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      featured_payments: {
        Row: {
          amount_eur: number | null
          campaign_id: string
          created_at: string
          id: string
          payment_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_eur?: number | null
          campaign_id: string
          created_at?: string
          id?: string
          payment_id?: string | null
        }
        Update: {
          amount_eur?: number | null
          campaign_id?: string
          created_at?: string
          id?: string
          payment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "featured_payments_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "featured_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "featured_payments_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_managers: {
        Row: {
          fleet_id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          fleet_id: string
          role?: string
          user_id: string
        }
        Update: {
          fleet_id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_managers_fleet_id_fkey"
            columns: ["fleet_id"]
            isOneToOne: false
            referencedRelation: "fleets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_managers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          price_per_vehicle_cents: number
          quantity: number
          status: string
          stripe_customer_id: string | null
          stripe_item_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          price_per_vehicle_cents?: number
          quantity?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_item_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          price_per_vehicle_cents?: number
          quantity?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_item_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_vehicles: {
        Row: {
          fleet_id: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          fleet_id: string
          vehicle_id: string
        }
        Update: {
          fleet_id?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleet_vehicles_fleet_id_fkey"
            columns: ["fleet_id"]
            isOneToOne: false
            referencedRelation: "fleets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fleet_vehicles_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      fleets: {
        Row: {
          company_name: string | null
          created_at: string
          id: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          created_at?: string
          id?: string
          name: string
          owner_id: string
        }
        Update: {
          company_name?: string | null
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fleets_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_certifications: {
        Row: {
          created_at: string
          document_path: string | null
          expires_at: string | null
          garage_id: string
          id: string
          issuing_body: string | null
          name: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_path?: string | null
          expires_at?: string | null
          garage_id: string
          id?: string
          issuing_body?: string | null
          name: string
          verified?: boolean
        }
        Update: {
          created_at?: string
          document_path?: string | null
          expires_at?: string | null
          garage_id?: string
          id?: string
          issuing_body?: string | null
          name?: string
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "garage_certifications_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_locations: {
        Row: {
          country_code: string
          county: string
          created_at: string
          eircode: string | null
          garage_id: string
          id: string
          is_primary: boolean
          line1: string
          line2: string | null
          location: unknown
          town: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string
          county: string
          created_at?: string
          eircode?: string | null
          garage_id: string
          id?: string
          is_primary?: boolean
          line1: string
          line2?: string | null
          location: unknown
          town: string
        }
        Update: {
          country_code?: string
          county?: string
          created_at?: string
          eircode?: string | null
          garage_id?: string
          id?: string
          is_primary?: boolean
          line1?: string
          line2?: string | null
          location?: unknown
          town?: string
        }
        Relationships: [
          {
            foreignKeyName: "garage_locations_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_photos: {
        Row: {
          caption: string | null
          created_at: string
          garage_id: string
          id: string
          sort_order: number
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          garage_id: string
          id?: string
          sort_order?: number
          storage_path: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          garage_id?: string
          id?: string
          sort_order?: number
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "garage_photos_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_reminders: {
        Row: {
          completed_at: string | null
          created_at: string
          customer_id: string | null
          customer_name: string | null
          due_date: string
          garage_id: string
          id: string
          last_notified_at: string | null
          message: string | null
          notify_customer: boolean
          reminder_type: string
          title: string | null
          updated_at: string
          vehicle_reg: string | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          due_date: string
          garage_id: string
          id?: string
          last_notified_at?: string | null
          message?: string | null
          notify_customer?: boolean
          reminder_type?: string
          title?: string | null
          updated_at?: string
          vehicle_reg?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          customer_id?: string | null
          customer_name?: string | null
          due_date?: string
          garage_id?: string
          id?: string
          last_notified_at?: string | null
          message?: string | null
          notify_customer?: boolean
          reminder_type?: string
          title?: string | null
          updated_at?: string
          vehicle_reg?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "garage_reminders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garage_reminders_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_services: {
        Row: {
          garage_id: string
          id: string
          notes: string | null
          price_from: number | null
          repair_category_id: string
        }
        ComputedFields: never
        Insert: {
          garage_id: string
          id?: string
          notes?: string | null
          price_from?: number | null
          repair_category_id: string
        }
        Update: {
          garage_id?: string
          id?: string
          notes?: string | null
          price_from?: number | null
          repair_category_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_garage_services_category"
            columns: ["repair_category_id"]
            isOneToOne: false
            referencedRelation: "repair_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garage_services_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          garage_id: string
          price_cents: number
          status: string
          stripe_customer_id: string | null
          stripe_item_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          garage_id: string
          price_cents?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_item_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          garage_id?: string
          price_cents?: number
          status?: string
          stripe_customer_id?: string | null
          stripe_item_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "garage_subscriptions_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: true
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_transfers: {
        Row: {
          created_at: string
          from_user_id: string
          garage_id: string
          garage_label: string
          id: string
          responded_at: string | null
          status: string
          to_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_user_id: string
          garage_id: string
          garage_label: string
          id?: string
          responded_at?: string | null
          status?: string
          to_user_id: string
        }
        Update: {
          created_at?: string
          from_user_id?: string
          garage_id?: string
          garage_label?: string
          id?: string
          responded_at?: string | null
          status?: string
          to_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "garage_transfers_from_user_id_fkey"
            columns: ["from_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garage_transfers_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garage_transfers_to_user_id_fkey"
            columns: ["to_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_verification_documents: {
        Row: {
          created_at: string
          file_name: string
          garage_id: string
          id: string
          kind: string
          storage_path: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          garage_id: string
          id?: string
          kind: string
          storage_path: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          garage_id?: string
          id?: string
          kind?: string
          storage_path?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "garage_verification_documents_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garage_verification_documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      garage_verifications: {
        Row: {
          business_name: string | null
          business_type: string
          checks: string[]
          created_at: string
          cro_number: string | null
          garage_id: string
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
          updated_at: string
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          business_name?: string | null
          business_type: string
          checks?: string[]
          created_at?: string
          cro_number?: string | null
          garage_id: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          business_name?: string | null
          business_type?: string
          checks?: string[]
          created_at?: string
          cro_number?: string | null
          garage_id?: string
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "garage_verifications_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: true
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garage_verifications_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      garages: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          avg_rating: number
          completed_jobs_count: number
          contact_person: string
          cover_image_url: string | null
          created_at: string
          description: string | null
          email: string | null
          id: string
          is_ev_specialist: boolean
          logo_url: string | null
          name: string
          offers_collection: boolean
          opening_hours: NonNullable<Json>
          owner_id: string
          phone: string
          plan: string
          review_count: number
          service_counties: string[]
          service_radius_km: number
          slug: string
          status: Database["public"]["Enums"]["garage_status"]
          updated_at: string
          verified_at: string | null
          website: string | null
          years_in_business: number | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          avg_rating?: number
          completed_jobs_count?: number
          contact_person: string
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          is_ev_specialist?: boolean
          logo_url?: string | null
          name: string
          offers_collection?: boolean
          opening_hours?: NonNullable<Json>
          owner_id: string
          phone: string
          plan?: string
          review_count?: number
          service_counties?: string[]
          service_radius_km?: number
          slug: string
          status?: Database["public"]["Enums"]["garage_status"]
          updated_at?: string
          verified_at?: string | null
          website?: string | null
          years_in_business?: number | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          avg_rating?: number
          completed_jobs_count?: number
          contact_person?: string
          cover_image_url?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          id?: string
          is_ev_specialist?: boolean
          logo_url?: string | null
          name?: string
          offers_collection?: boolean
          opening_hours?: NonNullable<Json>
          owner_id?: string
          phone?: string
          plan?: string
          review_count?: number
          service_counties?: string[]
          service_radius_km?: number
          slug?: string
          status?: Database["public"]["Enums"]["garage_status"]
          updated_at?: string
          verified_at?: string | null
          website?: string | null
          years_in_business?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "garages_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "garages_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      help_articles: {
        Row: {
          answer: string
          created_at: string
          id: string
          keywords: string
          link_href: string | null
          published: boolean
          question: string
          ref: string
          section_order: number
          section_title: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          id?: string
          keywords?: string
          link_href?: string | null
          published?: boolean
          question: string
          ref: string
          section_order: number
          section_title: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          id?: string
          keywords?: string
          link_href?: string | null
          published?: boolean
          question?: string
          ref?: string
          section_order?: number
          section_title?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      help_contact_requests: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          email: string
          email_sent: boolean
          handled: boolean
          id: string
          ip_hash: string | null
          message: string
          name: string
          page: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          email: string
          email_sent?: boolean
          handled?: boolean
          id?: string
          ip_hash?: string | null
          message: string
          name: string
          page?: string | null
          user_id?: string | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          email?: string
          email_sent?: boolean
          handled?: boolean
          id?: string
          ip_hash?: string | null
          message?: string
          name?: string
          page?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      help_feedback: {
        Row: {
          article_id: string
          created_at: string
          helpful: boolean
          id: string
        }
        ComputedFields: never
        Insert: {
          article_id: string
          created_at?: string
          helpful: boolean
          id?: string
        }
        Update: {
          article_id?: string
          created_at?: string
          helpful?: boolean
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "help_feedback_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "help_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      help_missed_searches: {
        Row: {
          created_at: string
          id: string
          query: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          query: string
        }
        Update: {
          created_at?: string
          id?: string
          query?: string
        }
        Relationships: []
      }
      insurance_claims: {
        Row: {
          approved_amount: number | null
          claim_reference: string | null
          created_at: string
          id: string
          insurer_name: string
          policy_number: string | null
          request_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          approved_amount?: number | null
          claim_reference?: string | null
          created_at?: string
          id?: string
          insurer_name: string
          policy_number?: string | null
          request_id: string
          status?: string
        }
        Update: {
          approved_amount?: number | null
          claim_reference?: string | null
          created_at?: string
          id?: string
          insurer_name?: string
          policy_number?: string | null
          request_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "insurance_claims_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      insurance_documents: {
        Row: {
          claim_id: string
          created_at: string
          doc_type: string | null
          id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          claim_id: string
          created_at?: string
          doc_type?: string | null
          id?: string
          storage_path: string
        }
        Update: {
          claim_id?: string
          created_at?: string
          doc_type?: string | null
          id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "insurance_documents_claim_id_fkey"
            columns: ["claim_id"]
            isOneToOne: false
            referencedRelation: "insurance_claims"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory: {
        Row: {
          id: string
          part_id: string
          quantity: number
          supplier_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          part_id: string
          quantity?: number
          supplier_id?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          part_id?: string
          quantity?: number
          supplier_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_part_id_fkey"
            columns: ["part_id"]
            isOneToOne: false
            referencedRelation: "parts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_schedules: {
        Row: {
          created_at: string
          id: string
          interval_km: number | null
          interval_months: number | null
          last_done_at: string | null
          last_done_km: number | null
          service_type: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          interval_km?: number | null
          interval_months?: number | null
          last_done_at?: string | null
          last_done_km?: number | null
          service_type: string
          vehicle_id: string
        }
        Update: {
          created_at?: string
          id?: string
          interval_km?: number | null
          interval_months?: number | null
          last_done_at?: string | null
          last_done_km?: number | null
          service_type?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_schedules_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachment_path: string | null
          attachment_type: string | null
          body: string | null
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_path?: string | null
          attachment_type?: string | null
          body?: string | null
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          attachment_path?: string | null
          attachment_type?: string | null
          body?: string | null
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          email_enabled: boolean
          in_app_enabled: boolean
          new_request_alerts: boolean
          push_enabled: boolean
          sms_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          email_enabled?: boolean
          in_app_enabled?: boolean
          new_request_alerts?: boolean
          push_enabled?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          email_enabled?: boolean
          in_app_enabled?: boolean
          new_request_alerts?: boolean
          push_enabled?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          channel: Database["public"]["Enums"]["notification_channel"]
          created_at: string
          data: NonNullable<Json>
          id: string
          read_at: string | null
          sent_at: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          read_at?: string | null
          sent_at?: string | null
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          body?: string | null
          channel?: Database["public"]["Enums"]["notification_channel"]
          created_at?: string
          data?: NonNullable<Json>
          id?: string
          read_at?: string | null
          sent_at?: string | null
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string
          garage_id: string | null
          id: string
          items: NonNullable<Json>
          status: string
          supplier_id: string | null
          total_eur: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          garage_id?: string | null
          id?: string
          items?: NonNullable<Json>
          status?: string
          supplier_id?: string | null
          total_eur?: number | null
        }
        Update: {
          created_at?: string
          garage_id?: string | null
          id?: string
          items?: NonNullable<Json>
          status?: string
          supplier_id?: string | null
          total_eur?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      parts: {
        Row: {
          category: string | null
          created_at: string
          id: string
          name: string
          oem_number: string | null
          sku: string | null
          supplier_id: string | null
          unit_price: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: string
          name: string
          oem_number?: string | null
          sku?: string | null
          supplier_id?: string | null
          unit_price?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: string
          name?: string
          oem_number?: string | null
          sku?: string | null
          supplier_id?: string | null
          unit_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "parts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_eur: number
          created_at: string
          credit_pack_id: string | null
          credits_purchased: number
          garage_id: string
          id: string
          invoice_path: string | null
          status: Database["public"]["Enums"]["payment_status"]
          stripe_checkout_session_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_eur: number
          created_at?: string
          credit_pack_id?: string | null
          credits_purchased: number
          garage_id: string
          id?: string
          invoice_path?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_eur?: number
          created_at?: string
          credit_pack_id?: string | null
          credits_purchased?: number
          garage_id?: string
          id?: string
          invoice_path?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_checkout_session_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_credit_pack_id_fkey"
            columns: ["credit_pack_id"]
            isOneToOne: false
            referencedRelation: "credit_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
        ]
      }
      push_tokens: {
        Row: {
          created_at: string
          last_seen_at: string
          platform: string
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          last_seen_at?: string
          platform: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string
          last_seen_at?: string
          platform?: string
          token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_items: {
        Row: {
          description: string
          id: string
          item_type: string
          line_total: number | null
          quantity: number
          quote_id: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          description: string
          id?: string
          item_type: string
          line_total?: never
          quantity?: number
          quote_id: string
          unit_price: number
        }
        Update: {
          description?: string
          id?: string
          item_type?: string
          line_total?: never
          quantity?: number
          quote_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      quotes: {
        Row: {
          created_at: string
          credits_charged: number
          earliest_start_date: string | null
          estimated_duration_hours: number | null
          garage_id: string
          grand_total: number | null
          id: string
          is_priority: boolean
          labour_cost: number
          labour_vat: number | null
          labour_vat_rate: number
          notes: string | null
          parts_cost: number
          parts_vat: number | null
          parts_vat_rate: number
          request_id: string
          status: Database["public"]["Enums"]["quote_status"]
          total_vat: number | null
          updated_at: string
          valid_until: string
          warranty_info: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits_charged?: number
          earliest_start_date?: string | null
          estimated_duration_hours?: number | null
          garage_id: string
          grand_total?: never
          id?: string
          is_priority?: boolean
          labour_cost: number
          labour_vat?: never
          labour_vat_rate?: number
          notes?: string | null
          parts_cost: number
          parts_vat?: never
          parts_vat_rate?: number
          request_id: string
          status?: Database["public"]["Enums"]["quote_status"]
          total_vat?: never
          updated_at?: string
          valid_until?: string
          warranty_info?: string | null
        }
        Update: {
          created_at?: string
          credits_charged?: number
          earliest_start_date?: string | null
          estimated_duration_hours?: number | null
          garage_id?: string
          grand_total?: never
          id?: string
          is_priority?: boolean
          labour_cost?: number
          labour_vat?: never
          labour_vat_rate?: number
          notes?: string | null
          parts_cost?: number
          parts_vat?: never
          parts_vat_rate?: number
          request_id?: string
          status?: Database["public"]["Enums"]["quote_status"]
          total_vat?: never
          updated_at?: string
          valid_until?: string
          warranty_info?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quotes_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quotes_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      reminders: {
        Row: {
          channel: Database["public"]["Enums"]["notification_channel"]
          due_at: string
          id: string
          schedule_id: string
          sent_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: Database["public"]["Enums"]["notification_channel"]
          due_at: string
          id?: string
          schedule_id: string
          sent_at?: string | null
          user_id: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["notification_channel"]
          due_at?: string
          id?: string
          schedule_id?: string
          sent_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reminders_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "maintenance_schedules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reminders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_categories: {
        Row: {
          description: string | null
          id: string
          name: string
          parent_id: string | null
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          id?: string
          name: string
          parent_id?: string | null
          slug: string
          sort_order?: number
        }
        Update: {
          description?: string | null
          id?: string
          name?: string
          parent_id?: string | null
          slug?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "repair_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "repair_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_predictions: {
        Row: {
          confidence: number | null
          created_at: string
          features_used: Json | null
          id: string
          model_version: string
          predicted_labour_cost: number | null
          predicted_parts_cost: number | null
          request_id: string | null
        }
        ComputedFields: never
        Insert: {
          confidence?: number | null
          created_at?: string
          features_used?: Json | null
          id?: string
          model_version: string
          predicted_labour_cost?: number | null
          predicted_parts_cost?: number | null
          request_id?: string | null
        }
        Update: {
          confidence?: number | null
          created_at?: string
          features_used?: Json | null
          id?: string
          model_version?: string
          predicted_labour_cost?: number | null
          predicted_parts_cost?: number | null
          request_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "repair_predictions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_training_data: {
        Row: {
          created_at: string
          id: string
          labour_cost: number | null
          labour_hours: number | null
          parts_cost: number | null
          quote_id: string | null
          quote_outcome: string | null
          region: string | null
          repair_category: string | null
          repair_outcome: string | null
          request_id: string | null
          vehicle_snapshot: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          labour_cost?: number | null
          labour_hours?: number | null
          parts_cost?: number | null
          quote_id?: string | null
          quote_outcome?: string | null
          region?: string | null
          repair_category?: string | null
          repair_outcome?: string | null
          request_id?: string | null
          vehicle_snapshot: NonNullable<Json>
        }
        Update: {
          created_at?: string
          id?: string
          labour_cost?: number | null
          labour_hours?: number | null
          parts_cost?: number | null
          quote_id?: string | null
          quote_outcome?: string | null
          region?: string | null
          repair_category?: string | null
          repair_outcome?: string | null
          request_id?: string | null
          vehicle_snapshot?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "repair_training_data_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repair_training_data_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          category: string
          created_at: string
          entity_id: string
          entity_type: string
          handled_at: string | null
          handled_by: string | null
          id: string
          reason: string
          reporter_id: string | null
          resolution_note: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          entity_id: string
          entity_type: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          reason: string
          reporter_id?: string | null
          resolution_note?: string | null
          status?: string
        }
        Update: {
          category?: string
          created_at?: string
          entity_id?: string
          entity_type?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          reason?: string
          reporter_id?: string | null
          resolution_note?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      request_attachments: {
        Row: {
          created_at: string
          id: string
          media_type: string
          request_id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          media_type: string
          request_id: string
          storage_path: string
        }
        Update: {
          created_at?: string
          id?: string
          media_type?: string
          request_id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "request_attachments_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      review_photos: {
        Row: {
          id: string
          review_id: string
          storage_path: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          review_id: string
          storage_path: string
        }
        Update: {
          id?: string
          review_id?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "review_photos_review_id_fkey"
            columns: ["review_id"]
            isOneToOne: false
            referencedRelation: "reviews"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          body: string | null
          created_at: string
          customer_id: string
          fraud_score: number | null
          garage_id: string
          garage_responded_at: string | null
          garage_response: string | null
          id: string
          is_hidden: boolean
          is_moderated: boolean
          rating_communication: number
          rating_overall: number
          rating_price: number
          rating_quality: number
          rating_speed: number
          request_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          created_at?: string
          customer_id: string
          fraud_score?: number | null
          garage_id: string
          garage_responded_at?: string | null
          garage_response?: string | null
          id?: string
          is_hidden?: boolean
          is_moderated?: boolean
          rating_communication: number
          rating_overall: number
          rating_price: number
          rating_quality: number
          rating_speed: number
          request_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          customer_id?: string
          fraud_score?: number | null
          garage_id?: string
          garage_responded_at?: string | null
          garage_response?: string | null
          id?: string
          is_hidden?: boolean
          is_moderated?: boolean
          rating_communication?: number
          rating_overall?: number
          rating_price?: number
          rating_quality?: number
          rating_speed?: number
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: true
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      service_records: {
        Row: {
          created_at: string
          garage_id: string | null
          id: string
          mileage_km: number | null
          parts_used: Json | null
          performed_at: string
          request_id: string | null
          total_cost: number | null
          vehicle_id: string
          work_summary: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          garage_id?: string | null
          id?: string
          mileage_km?: number | null
          parts_used?: Json | null
          performed_at: string
          request_id?: string | null
          total_cost?: number | null
          vehicle_id: string
          work_summary: string
        }
        Update: {
          created_at?: string
          garage_id?: string | null
          id?: string
          mileage_km?: number | null
          parts_used?: Json | null
          performed_at?: string
          request_id?: string | null
          total_cost?: number | null
          vehicle_id?: string
          work_summary?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_records_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_records_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_records_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_requests: {
        Row: {
          accepted_quote_id: string | null
          budget_amount: number | null
          collection_required: boolean
          completed_at: string | null
          created_at: string
          customer_id: string
          description: string
          expected_completion_date: string | null
          expires_at: string
          garage_done_at: string | null
          id: string
          location: unknown
          location_county: string | null
          location_town: string | null
          problem_category_id: string | null
          service_category_id: string | null
          status: Database["public"]["Enums"]["request_status"]
          title: string
          updated_at: string
          urgency: Database["public"]["Enums"]["urgency_level"]
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_quote_id?: string | null
          budget_amount?: number | null
          collection_required?: boolean
          completed_at?: string | null
          created_at?: string
          customer_id: string
          description: string
          expected_completion_date?: string | null
          expires_at?: string
          garage_done_at?: string | null
          id?: string
          location?: unknown
          location_county?: string | null
          location_town?: string | null
          problem_category_id?: string | null
          service_category_id?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          title: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
          vehicle_id: string
        }
        Update: {
          accepted_quote_id?: string | null
          budget_amount?: number | null
          collection_required?: boolean
          completed_at?: string | null
          created_at?: string
          customer_id?: string
          description?: string
          expected_completion_date?: string | null
          expires_at?: string
          garage_done_at?: string | null
          id?: string
          location?: unknown
          location_county?: string | null
          location_town?: string | null
          problem_category_id?: string | null
          service_category_id?: string | null
          status?: Database["public"]["Enums"]["request_status"]
          title?: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_accepted_quote"
            columns: ["accepted_quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_problem_category_id_fkey"
            columns: ["problem_category_id"]
            isOneToOne: false
            referencedRelation: "repair_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_service_category_id_fkey"
            columns: ["service_category_id"]
            isOneToOne: false
            referencedRelation: "repair_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_requests_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      spatial_ref_sys: {
        Row: {
          auth_name: string | null
          auth_srid: number | null
          proj4text: string | null
          srid: number
          srtext: string | null
        }
        ComputedFields: never
        Insert: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid: number
          srtext?: string | null
        }
        Update: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid?: number
          srtext?: string | null
        }
        Relationships: []
      }
      subscription_plans: {
        Row: {
          code: string
          features: NonNullable<Json>
          id: string
          included_credits: number
          is_active: boolean
          monthly_price_eur: number
          name: string
          stripe_price_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          features?: NonNullable<Json>
          id?: string
          included_credits?: number
          is_active?: boolean
          monthly_price_eur: number
          name: string
          stripe_price_id?: string | null
        }
        Update: {
          code?: string
          features?: NonNullable<Json>
          id?: string
          included_credits?: number
          is_active?: boolean
          monthly_price_eur?: number
          name?: string
          stripe_price_id?: string | null
        }
        Relationships: []
      }
      subscription_usage: {
        Row: {
          id: string
          metric: string
          period_end: string
          period_start: string
          quantity: number
          subscription_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          metric: string
          period_end: string
          period_start: string
          quantity?: number
          subscription_id: string
        }
        Update: {
          id?: string
          metric?: string
          period_end?: string
          period_start?: string
          quantity?: number
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_usage_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancelled_at: string | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          garage_id: string
          id: string
          plan_id: string
          status: string
          stripe_subscription_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          garage_id: string
          id?: string
          plan_id: string
          status?: string
          stripe_subscription_id?: string | null
        }
        Update: {
          cancelled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          garage_id?: string
          id?: string
          plan_id?: string
          status?: string
          stripe_subscription_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          contact_email: string | null
          created_at: string
          id: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          created_at?: string
          id?: string
          name: string
          phone?: string | null
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "system_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_addresses: {
        Row: {
          country_code: string
          county: string
          created_at: string
          eircode: string | null
          id: string
          is_default: boolean
          label: string | null
          line1: string
          line2: string | null
          location: unknown
          town: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country_code?: string
          county: string
          created_at?: string
          eircode?: string | null
          id?: string
          is_default?: boolean
          label?: string | null
          line1: string
          line2?: string | null
          location?: unknown
          town: string
          user_id: string
        }
        Update: {
          country_code?: string
          county?: string
          created_at?: string
          eircode?: string | null
          id?: string
          is_default?: boolean
          label?: string | null
          line1?: string
          line2?: string | null
          location?: unknown
          town?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_addresses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          account_type: string
          avatar_url: string | null
          created_at: string
          data_deletion_requested_at: string | null
          email: string
          email_verified: boolean
          full_name: string
          id: string
          marketing_opt_in: boolean
          mobile_number: string | null
          mobile_verified: boolean
          role: Database["public"]["Enums"]["user_role"]
          terms_accepted_at: string | null
          terms_version: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          avatar_url?: string | null
          created_at?: string
          data_deletion_requested_at?: string | null
          email: string
          email_verified?: boolean
          full_name: string
          id: string
          marketing_opt_in?: boolean
          mobile_number?: string | null
          mobile_verified?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          terms_accepted_at?: string | null
          terms_version?: string | null
          updated_at?: string
        }
        Update: {
          account_type?: string
          avatar_url?: string | null
          created_at?: string
          data_deletion_requested_at?: string | null
          email?: string
          email_verified?: boolean
          full_name?: string
          id?: string
          marketing_opt_in?: boolean
          mobile_number?: string | null
          mobile_verified?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          terms_accepted_at?: string | null
          terms_version?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      vat_calculations: {
        Row: {
          calculated_at: string
          grand_total: number
          id: string
          labour_net: number
          labour_vat: number
          labour_vat_rate: number
          parts_net: number
          parts_vat: number
          parts_vat_rate: number
          quote_id: string | null
          total_vat: number
        }
        ComputedFields: never
        Insert: {
          calculated_at?: string
          grand_total: number
          id?: string
          labour_net: number
          labour_vat: number
          labour_vat_rate: number
          parts_net: number
          parts_vat: number
          parts_vat_rate: number
          quote_id?: string | null
          total_vat: number
        }
        Update: {
          calculated_at?: string
          grand_total?: number
          id?: string
          labour_net?: number
          labour_vat?: number
          labour_vat_rate?: number
          parts_net?: number
          parts_vat?: number
          parts_vat_rate?: number
          quote_id?: string | null
          total_vat?: number
        }
        Relationships: [
          {
            foreignKeyName: "vat_calculations_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      vat_rates: {
        Row: {
          code: string
          id: string
          rate: number
          valid_from: string
          valid_to: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          id?: string
          rate: number
          valid_from?: string
          valid_to?: string | null
        }
        Update: {
          code?: string
          id?: string
          rate?: number
          valid_from?: string
          valid_to?: string | null
        }
        Relationships: []
      }
      vehicle_documents: {
        Row: {
          created_at: string
          doc_type: string
          id: string
          issued_at: string | null
          storage_path: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_type: string
          id?: string
          issued_at?: string | null
          storage_path: string
          vehicle_id: string
        }
        Update: {
          created_at?: string
          doc_type?: string
          id?: string
          issued_at?: string | null
          storage_path?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_documents_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_engines: {
        Row: {
          id: string
          is_custom: boolean
          label: string
          litres: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_custom?: boolean
          label: string
          litres?: number | null
        }
        Update: {
          id?: string
          is_custom?: boolean
          label?: string
          litres?: number | null
        }
        Relationships: []
      }
      vehicle_history: {
        Row: {
          cost_eur: number | null
          created_at: string
          created_by: string | null
          description: string | null
          event_date: string
          event_type: string
          garage_id: string | null
          garage_name: string | null
          id: string
          mileage_km: number | null
          next_due_date: string | null
          next_due_mileage_km: number | null
          parts_replaced: string | null
          title: string | null
          vehicle_id: string
          warranty_until: string | null
        }
        ComputedFields: never
        Insert: {
          cost_eur?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date: string
          event_type: string
          garage_id?: string | null
          garage_name?: string | null
          id?: string
          mileage_km?: number | null
          next_due_date?: string | null
          next_due_mileage_km?: number | null
          parts_replaced?: string | null
          title?: string | null
          vehicle_id: string
          warranty_until?: string | null
        }
        Update: {
          cost_eur?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          event_date?: string
          event_type?: string
          garage_id?: string | null
          garage_name?: string | null
          id?: string
          mileage_km?: number | null
          next_due_date?: string | null
          next_due_mileage_km?: number | null
          parts_replaced?: string | null
          title?: string | null
          vehicle_id?: string
          warranty_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_history_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_history_garage_id_fkey"
            columns: ["garage_id"]
            isOneToOne: false
            referencedRelation: "garages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_history_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_makes: {
        Row: {
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
        }
        Update: {
          id?: string
          name?: string
        }
        Relationships: []
      }
      vehicle_models: {
        Row: {
          id: string
          make_id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          make_id: string
          name: string
        }
        Update: {
          id?: string
          make_id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_models_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_private: {
        Row: {
          updated_at: string
          vehicle_id: string
          vin: string | null
        }
        ComputedFields: never
        Insert: {
          updated_at?: string
          vehicle_id: string
          vin?: string | null
        }
        Update: {
          updated_at?: string
          vehicle_id?: string
          vin?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_private_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: true
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_reminder_notices: {
        Row: {
          due_date: string
          reminder_id: string
          sent_at: string
          stage: string
        }
        ComputedFields: never
        Insert: {
          due_date: string
          reminder_id: string
          sent_at?: string
          stage: string
        }
        Update: {
          due_date?: string
          reminder_id?: string
          sent_at?: string
          stage?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_reminder_notices_reminder_id_fkey"
            columns: ["reminder_id"]
            isOneToOne: false
            referencedRelation: "vehicle_reminders"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_reminders: {
        Row: {
          completed_at: string | null
          created_at: string
          due_date: string
          due_mileage_km: number | null
          duration_months: number | null
          id: string
          interval_months: number | null
          last_notified_at: string | null
          notes: string | null
          reminder_type: string
          start_date: string | null
          title: string | null
          updated_at: string
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          due_date: string
          due_mileage_km?: number | null
          duration_months?: number | null
          id?: string
          interval_months?: number | null
          last_notified_at?: string | null
          notes?: string | null
          reminder_type: string
          start_date?: string | null
          title?: string | null
          updated_at?: string
          vehicle_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          due_date?: string
          due_mileage_km?: number | null
          duration_months?: number | null
          id?: string
          interval_months?: number | null
          last_notified_at?: string | null
          notes?: string | null
          reminder_type?: string
          start_date?: string | null
          title?: string | null
          updated_at?: string
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_reminders_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicle_transfers: {
        Row: {
          created_at: string
          from_user_id: string
          id: string
          responded_at: string | null
          status: string
          to_user_id: string
          vehicle_id: string
          vehicle_label: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_user_id: string
          id?: string
          responded_at?: string | null
          status?: string
          to_user_id: string
          vehicle_id: string
          vehicle_label: string
        }
        Update: {
          created_at?: string
          from_user_id?: string
          id?: string
          responded_at?: string | null
          status?: string
          to_user_id?: string
          vehicle_id?: string
          vehicle_label?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehicle_transfers_from_user_id_fkey"
            columns: ["from_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_transfers_to_user_id_fkey"
            columns: ["to_user_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicle_transfers_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          created_at: string
          engine_id: string | null
          engine_size_custom: string | null
          first_registration_date: string | null
          fuel_type: Database["public"]["Enums"]["fuel_type"] | null
          id: string
          lookup_payload: Json | null
          lookup_source: string | null
          make_id: string | null
          make_text: string | null
          mileage_km: number | null
          model_id: string | null
          model_text: string | null
          owner_id: string
          photo_path: string | null
          registration_number: string
          transmission: Database["public"]["Enums"]["transmission_type"] | null
          updated_at: string
          variant: string | null
          vin: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          engine_id?: string | null
          engine_size_custom?: string | null
          first_registration_date?: string | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string
          lookup_payload?: Json | null
          lookup_source?: string | null
          make_id?: string | null
          make_text?: string | null
          mileage_km?: number | null
          model_id?: string | null
          model_text?: string | null
          owner_id: string
          photo_path?: string | null
          registration_number: string
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string
          variant?: string | null
          vin?: string | null
          year?: number | null
        }
        Update: {
          created_at?: string
          engine_id?: string | null
          engine_size_custom?: string | null
          first_registration_date?: string | null
          fuel_type?: Database["public"]["Enums"]["fuel_type"] | null
          id?: string
          lookup_payload?: Json | null
          lookup_source?: string | null
          make_id?: string | null
          make_text?: string | null
          mileage_km?: number | null
          model_id?: string | null
          model_text?: string | null
          owner_id?: string
          photo_path?: string | null
          registration_number?: string
          transmission?: Database["public"]["Enums"]["transmission_type"] | null
          updated_at?: string
          variant?: string | null
          vin?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_engine_id_fkey"
            columns: ["engine_id"]
            isOneToOne: false
            referencedRelation: "vehicle_engines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_make_id_fkey"
            columns: ["make_id"]
            isOneToOne: false
            referencedRelation: "vehicle_makes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_model_id_fkey"
            columns: ["model_id"]
            isOneToOne: false
            referencedRelation: "vehicle_models"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vehicles_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "user_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      geography_columns: {
        Row: {
          coord_dimension: number | null
          f_geography_column: unknown
          f_table_catalog: unknown
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      geometry_columns: {
        Row: {
          coord_dimension: number | null
          f_geometry_column: unknown
          f_table_catalog: string | null
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        ComputedFields: never
        Insert: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Update: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string }
        Returns: undefined
      }
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown }
        Returns: unknown
      }
      _postgis_pgsql_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _postgis_scripts_pgsql_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown }
        Returns: number
      }
      _postgis_stats: {
        Args: { ""?: string; att_name: string; tbl: unknown }
        Returns: string
      }
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      _st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_sortablehash: { Args: { geom: unknown }; Returns: number }
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_voronoi: {
        Args: {
          clip?: unknown
          g1: unknown
          return_polygons?: boolean
          tolerance?: number
        }
        Returns: unknown
      }
      _st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      accept_quote: { Args: { p_quote_id: string }; Returns: undefined }
      accept_terms: { Args: Record<PropertyKey, never>; Returns: undefined }
      account_deletion_blockers: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      add_credits: {
        Args: {
          p_amount: number
          p_description?: string
          p_garage_id: string
          p_reference?: string
          p_type: Database["public"]["Enums"]["credit_tx_type"]
        }
        Returns: number
      }
      add_garage_service_record: {
        Args: {
          p_cost_eur?: number
          p_description?: string
          p_event_date: string
          p_event_type: string
          p_garage_id: string
          p_mileage_km?: number
          p_next_due_date?: string
          p_parts_replaced?: string
          p_title?: string
          p_vehicle_id: string
          p_warranty_until?: string
        }
        Returns: string
      }
      addauth: { Args: { "": string }; Returns: boolean }
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              new_dim: number
              new_srid_in: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
      assert_garage_pro_access: {
        Args: { p_garage_id: string }
        Returns: undefined
      }
      cancel_garage_transfer: {
        Args: { p_transfer_id: string }
        Returns: undefined
      }
      cancel_vehicle_transfer: {
        Args: { p_transfer_id: string }
        Returns: undefined
      }
      charge_for_quote: {
        Args: {
          p_garage_id: string
          p_is_priority: boolean
          p_request_id: string
        }
        Returns: number
      }
      check_api_request: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      complete_job: { Args: { p_request_id: string }; Returns: undefined }
      current_terms_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      delete_my_account_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      delete_my_request: { Args: { p_request_id: string }; Returns: string }
      disablelongtransactions: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      dispatched_to_my_garage: { Args: { b: string }; Returns: boolean }
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { column_name: string; table_name: string }; Returns: string }
      dropgeometrytable:
        | {
            Args: {
              catalog_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string }
      enablelongtransactions: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      expire_admin_trials: { Args: Record<PropertyKey, never>; Returns: number }
      expire_stale_requests: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      fleet_can_add: { Args: { p_user: string }; Returns: boolean }
      g_radius: { Args: { p_garage_id: string }; Returns: number }
      garage_has_customer: {
        Args: { p_customer_id: string; p_garage_id: string }
        Returns: boolean
      }
      garage_is_pro: { Args: { p_garage_id: string }; Returns: boolean }
      garage_quotes_today: { Args: { p_garage_id: string }; Returns: number }
      garage_serviced_vehicle: {
        Args: { p_garage_id: string; p_vehicle_id: string }
        Returns: boolean
      }
      garages_matching_request: {
        Args: { p_request_id: string }
        Returns: {
          garage_id: string
          owner_id: string
        }[]
      }
      geometry: { Args: { "": string }; Returns: unknown }
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geomfromewkt: { Args: { "": string }; Returns: unknown }
      get_garage_analytics: { Args: { p_garage_id: string }; Returns: Json }
      get_garage_customers: {
        Args: { p_garage_id: string }
        Returns: {
          customer_id: string
          email: string
          full_name: string
          jobs_completed: number
          jobs_total: number
          last_job_at: string
          mobile_number: string
          total_value: number
        }[]
      }
      get_garage_serviced_vehicles: {
        Args: { p_garage_id: string }
        Returns: {
          jobs: number
          last_job_at: string
          make: string
          model: string
          record_count: number
          registration_number: string
          vehicle_id: string
          year: number
        }[]
      }
      get_garage_vehicle_history: {
        Args: { p_garage_id: string; p_vehicle_id: string }
        Returns: {
          cost_eur: number | null
          created_at: string
          created_by: string | null
          description: string | null
          event_date: string
          event_type: string
          garage_id: string | null
          garage_name: string | null
          id: string
          mileage_km: number | null
          next_due_date: string | null
          next_due_mileage_km: number | null
          parts_replaced: string | null
          title: string | null
          vehicle_id: string
          warranty_until: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "vehicle_history"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      gettransactionid: { Args: Record<PropertyKey, never>; Returns: unknown }
      in_fleet: { Args: { f: string }; Returns: boolean }
      initiate_garage_transfer: {
        Args: { p_garage_id: string; p_to_email: string }
        Returns: string
      }
      initiate_vehicle_transfer: {
        Args: { p_to_email: string; p_vehicle_id: string }
        Returns: string
      }
      ireland_counties: { Args: Record<PropertyKey, never>; Returns: string[] }
      is_active_garage_owner: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_client_write: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_own_request: { Args: { req: string }; Returns: boolean }
      longtransactionsenabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      mark_job_done: { Args: { p_request_id: string }; Returns: undefined }
      my_service_counties: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      needs_terms_acceptance: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      notify_garages_of_request: {
        Args: { p_request_id: string }
        Returns: number
      }
      owns_fleet: { Args: { f: string }; Returns: boolean }
      owns_garage: { Args: { g: string }; Returns: boolean }
      plans_enabled: { Args: Record<PropertyKey, never>; Returns: boolean }
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string }
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: string
      }
      postgis_extensions_upgrade: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_full_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_geos_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_build_date: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_revision: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_lib_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_libjson_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_liblwgeom_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libprotobuf_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_libxml_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_proj_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_build_date: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_installed: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_scripts_released: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      postgis_svn_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_type_name: {
        Args: {
          coord_dimension: number
          geomname: string
          use_new_name?: boolean
        }
        Returns: string
      }
      postgis_version: { Args: Record<PropertyKey, never>; Returns: string }
      postgis_wagyu_version: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      process_due_reminders: { Args: { p_force?: boolean }; Returns: number }
      process_garage_reminders: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      purge_help_data: { Args: Record<PropertyKey, never>; Returns: undefined }
      quote_comparison_stats: {
        Args: { p_request_id: string }
        Returns: {
          distance_km: number
          garage_id: string
          similar_jobs_count: number
        }[]
      }
      quoted_request: { Args: { req: string }; Returns: boolean }
      register_push_token: {
        Args: { p_platform: string; p_token: string }
        Returns: undefined
      }
      respond_garage_transfer: {
        Args: { p_accept: boolean; p_transfer_id: string }
        Returns: undefined
      }
      respond_vehicle_transfer: {
        Args: { p_accept: boolean; p_transfer_id: string }
        Returns: undefined
      }
      review_garage_verification: {
        Args: {
          p_admin_id: string
          p_checks?: string[]
          p_decision: string
          p_garage_id: string
          p_note?: string
        }
        Returns: {
          created_at: string
          file_name: string
          garage_id: string
          id: string
          kind: string
          storage_path: string
          uploaded_by: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "garage_verification_documents"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      search_garages: {
        Args: {
          p_category?: string
          p_collection?: boolean
          p_ev_only?: boolean
          p_lat: number
          p_lng: number
          p_min_rating?: number
          p_min_reviews?: number
          p_open_now?: boolean
          p_radius_km?: number
        }
        Returns: {
          avg_rating: number
          county: string
          distance_km: number
          garage_id: string
          is_ev_specialist: boolean
          lat: number
          lng: number
          logo_url: string
          name: string
          offers_collection: boolean
          opening_hours: Json
          review_count: number
          slug: string
          town: string
        }[]
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      spend_credits: {
        Args: {
          p_amount: number
          p_description?: string
          p_garage_id: string
          p_reference?: string
          p_type: Database["public"]["Enums"]["credit_tx_type"]
        }
        Returns: number
      }
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | {
            Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }
            Returns: number
          }
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number }
        Returns: string
      }
      st_asewkt: { Args: { "": string }; Returns: string }
      st_asgeojson:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: {
              geom_column?: string
              maxdecimaldigits?: number
              pretty_bool?: boolean
              r: Record<string, unknown>
            }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_asgml:
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
            }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
      st_askml:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string }
        Returns: string
      }
      st_asmarc21: { Args: { format?: string; geom: unknown }; Returns: string }
      st_asmvtgeom: {
        Args: {
          bounds: unknown
          buffer?: number
          clip_geom?: boolean
          extent?: number
          geom: unknown
        }
        Returns: unknown
      }
      st_assvg:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_astext: { Args: { "": string }; Returns: string }
      st_astwkb:
        | {
            Args: {
              geom: unknown
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown[]
              ids: number[]
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown }
        Returns: unknown
      }
      st_buffer:
        | {
            Args: { geom: unknown; options?: string; radius: number }
            Returns: unknown
          }
        | {
            Args: { geom: unknown; quadsegs: number; radius: number }
            Returns: unknown
          }
      st_centroid: { Args: { "": string }; Returns: unknown }
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown }
        Returns: unknown
      }
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_collect: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean
          param_geom: unknown
          param_pctconvex: number
        }
        Returns: unknown
      }
      st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_coorddim: { Args: { geometry: unknown }; Returns: number }
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number }
        Returns: unknown
      }
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_distance:
        | {
            Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean }
            Returns: number
          }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | {
            Args: { geom1: unknown; geom2: unknown; radius: number }
            Returns: number
          }
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | {
            Args: { box: unknown; dx: number; dy: number; dz?: number }
            Returns: unknown
          }
        | {
            Args: {
              dm?: number
              dx: number
              dy: number
              dz?: number
              geom: unknown
            }
            Returns: unknown
          }
      st_force3d: { Args: { geom: unknown; zvalue?: number }; Returns: unknown }
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number }
        Returns: unknown
      }
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number }
        Returns: unknown
      }
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | {
            Args: { area: unknown; npoints: number; seed: number }
            Returns: unknown
          }
      st_geogfromtext: { Args: { "": string }; Returns: unknown }
      st_geographyfromtext: { Args: { "": string }; Returns: unknown }
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string }
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown }
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean
          g: unknown
          max_iter?: number
          tolerance?: number
        }
        Returns: unknown
      }
      st_geometryfromtext: { Args: { "": string }; Returns: unknown }
      st_geomfromewkt: { Args: { "": string }; Returns: unknown }
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown }
      st_geomfromgml: { Args: { "": string }; Returns: unknown }
      st_geomfromkml: { Args: { "": string }; Returns: unknown }
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown }
      st_geomfromtext: { Args: { "": string }; Returns: unknown }
      st_gmltosql: { Args: { "": string }; Returns: unknown }
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean }
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_hexagongrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown }
        Returns: number
      }
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown }
        Returns: Database["public"]["CompositeTypes"]["valid_detail"]
        SetofOptions: {
          from: "*"
          to: "valid_detail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown }
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string }
        Returns: unknown
      }
      st_linefromtext: { Args: { "": string }; Returns: unknown }
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown }
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number }
        Returns: unknown
      }
      st_locatebetween: {
        Args: {
          frommeasure: number
          geometry: unknown
          leftrightoffset?: number
          tomeasure: number
        }
        Returns: unknown
      }
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number }
        Returns: unknown
      }
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makeline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makevalid: {
        Args: { geom: unknown; params: string }
        Returns: unknown
      }
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number }
        Returns: unknown
      }
      st_mlinefromtext: { Args: { "": string }; Returns: unknown }
      st_mpointfromtext: { Args: { "": string }; Returns: unknown }
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown }
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown }
      st_multipointfromtext: { Args: { "": string }; Returns: unknown }
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown }
      st_node: { Args: { g: unknown }; Returns: unknown }
      st_normalize: { Args: { geom: unknown }; Returns: unknown }
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string }
        Returns: unknown
      }
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_perimeter: {
        Args: { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_pointfromtext: { Args: { "": string }; Returns: unknown }
      st_pointm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
        }
        Returns: unknown
      }
      st_pointz: {
        Args: {
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_pointzm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_polyfromtext: { Args: { "": string }; Returns: unknown }
      st_polygonfromtext: { Args: { "": string }; Returns: unknown }
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown }
        Returns: unknown
      }
      st_quantizecoordinates: {
        Args: {
          g: unknown
          prec_m?: number
          prec_x: number
          prec_y?: number
          prec_z?: number
        }
        Returns: unknown
      }
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number }
        Returns: unknown
      }
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string }
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number }
        Returns: unknown
      }
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number }
        Returns: unknown
      }
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown }
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number }
        Returns: unknown
      }
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_squaregrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number }
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number }
        Returns: unknown[]
      }
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown }
        Returns: unknown
      }
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_tileenvelope: {
        Args: {
          bounds?: unknown
          margin?: number
          x: number
          y: number
          zoom: number
        }
        Returns: unknown
      }
      st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_transform:
        | {
            Args: { from_proj: string; geom: unknown; to_proj: string }
            Returns: unknown
          }
        | {
            Args: { from_proj: string; geom: unknown; to_srid: number }
            Returns: unknown
          }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown }
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown }
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | {
            Args: { geom1: unknown; geom2: unknown; gridsize: number }
            Returns: unknown
          }
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown }
      st_wkttosql: { Args: { "": string }; Returns: unknown }
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number }
        Returns: unknown
      }
      submit_garage_verification: {
        Args: {
          p_business_name?: string
          p_business_type: string
          p_cro_number?: string
          p_garage_id: string
          p_vat_number?: string
        }
        Returns: undefined
      }
      unlockrows: { Args: { "": string }; Returns: number }
      update_my_request: {
        Args: {
          p_budget_amount: number
          p_collection_required: boolean
          p_description: string
          p_expected_completion_date: string
          p_lat: number
          p_lng: number
          p_location_county: string
          p_location_town: string
          p_problem_category_id: string
          p_request_id: string
          p_service_category_id: string
          p_title: string
          p_urgency: Database["public"]["Enums"]["urgency_level"]
          p_vehicle_id: string
        }
        Returns: undefined
      }
      updategeometrysrid: {
        Args: {
          catalogn_name: string
          column_name: string
          new_srid_in: number
          schema_name: string
          table_name: string
        }
        Returns: string
      }
      verification_editable: { Args: { g: string }; Returns: boolean }
      won_request: { Args: { req: string }; Returns: boolean }
    }
    Enums: {
      conversation_status: "active" | "archived" | "closed"
      credit_tx_type:
        | "purchase"
        | "quote_fee"
        | "priority_quote_fee"
        | "featured_listing_fee"
        | "refund"
        | "admin_adjustment"
        | "bonus"
      fuel_type:
        | "petrol"
        | "diesel"
        | "hybrid"
        | "plugin_hybrid"
        | "electric"
        | "lpg"
        | "other"
      garage_status:
        | "pending_verification"
        | "pending_approval"
        | "active"
        | "suspended"
        | "rejected"
      notification_channel: "in_app" | "email" | "sms"
      notification_type:
        | "new_service_request"
        | "new_quote"
        | "quote_accepted"
        | "quote_rejected"
        | "credit_purchase"
        | "credit_low"
        | "new_review"
        | "garage_approved"
        | "garage_rejected"
        | "new_message"
        | "job_completed"
        | "system"
      payment_status: "pending" | "succeeded" | "failed" | "refunded"
      quote_status:
        | "submitted"
        | "accepted"
        | "rejected"
        | "withdrawn"
        | "expired"
      request_status:
        | "draft"
        | "open"
        | "quoted"
        | "accepted"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "expired"
      transmission_type: "manual" | "automatic" | "semi_automatic" | "cvt"
      urgency_level: "emergency" | "within_24h" | "this_week" | "flexible"
      user_role: "customer" | "garage_owner" | "admin"
    }
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null
        geom: unknown
      }
      valid_detail: {
        valid: boolean | null
        reason: string | null
        location: unknown
      }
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      conversation_status: ["active", "archived", "closed"],
      credit_tx_type: [
        "purchase",
        "quote_fee",
        "priority_quote_fee",
        "featured_listing_fee",
        "refund",
        "admin_adjustment",
        "bonus",
      ],
      fuel_type: [
        "petrol",
        "diesel",
        "hybrid",
        "plugin_hybrid",
        "electric",
        "lpg",
        "other",
      ],
      garage_status: [
        "pending_verification",
        "pending_approval",
        "active",
        "suspended",
        "rejected",
      ],
      notification_channel: ["in_app", "email", "sms"],
      notification_type: [
        "new_service_request",
        "new_quote",
        "quote_accepted",
        "quote_rejected",
        "credit_purchase",
        "credit_low",
        "new_review",
        "garage_approved",
        "garage_rejected",
        "new_message",
        "job_completed",
        "system",
      ],
      payment_status: ["pending", "succeeded", "failed", "refunded"],
      quote_status: [
        "submitted",
        "accepted",
        "rejected",
        "withdrawn",
        "expired",
      ],
      request_status: [
        "draft",
        "open",
        "quoted",
        "accepted",
        "in_progress",
        "completed",
        "cancelled",
        "expired",
      ],
      transmission_type: ["manual", "automatic", "semi_automatic", "cvt"],
      urgency_level: ["emergency", "within_24h", "this_week", "flexible"],
      user_role: ["customer", "garage_owner", "admin"],
    },
  },
} as const
