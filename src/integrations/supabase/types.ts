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
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      academy_courses: {
        Row: {
          content: string | null
          course_type: string
          created_at: string
          created_by: string | null
          description: string | null
          difficulty_level: string
          duration_minutes: number | null
          id: string
          is_published: boolean | null
          learning_objectives: string[] | null
          order_index: number | null
          prerequisites: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          content?: string | null
          course_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          difficulty_level?: string
          duration_minutes?: number | null
          id?: string
          is_published?: boolean | null
          learning_objectives?: string[] | null
          order_index?: number | null
          prerequisites?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          content?: string | null
          course_type?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          difficulty_level?: string
          duration_minutes?: number | null
          id?: string
          is_published?: boolean | null
          learning_objectives?: string[] | null
          order_index?: number | null
          prerequisites?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          id: string
          new_value: Json | null
          old_value: Json | null
          target_user_id: string
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          target_user_id: string
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
          target_user_id?: string
        }
        Relationships: []
      }
      affiliate_applications: {
        Row: {
          admin_notes: string | null
          audience_size: string
          created_at: string
          email: string
          expected_referrals: string | null
          experience: string
          full_name: string
          id: string
          marketing_methods: string
          phone: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          social_media: string | null
          status: string
          updated_at: string
          website: string | null
          why_interested: string
        }
        Insert: {
          admin_notes?: string | null
          audience_size: string
          created_at?: string
          email: string
          expected_referrals?: string | null
          experience: string
          full_name: string
          id?: string
          marketing_methods: string
          phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_media?: string | null
          status?: string
          updated_at?: string
          website?: string | null
          why_interested: string
        }
        Update: {
          admin_notes?: string | null
          audience_size?: string
          created_at?: string
          email?: string
          expected_referrals?: string | null
          experience?: string
          full_name?: string
          id?: string
          marketing_methods?: string
          phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          social_media?: string | null
          status?: string
          updated_at?: string
          website?: string | null
          why_interested?: string
        }
        Relationships: []
      }
      affiliate_clicks_backup: {
        Row: {
          conversion_value_cents: number | null
          converted_at: string | null
          created_at: string
          id: string
          ip_address: string | null
          note: string | null
          page_url: string | null
          referral_code: string | null
          referrer_email: string | null
          session_id: string | null
          status: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          conversion_value_cents?: number | null
          converted_at?: string | null
          created_at?: string
          id?: string
          ip_address?: string | null
          note?: string | null
          page_url?: string | null
          referral_code?: string | null
          referrer_email?: string | null
          session_id?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          conversion_value_cents?: number | null
          converted_at?: string | null
          created_at?: string
          id?: string
          ip_address?: string | null
          note?: string | null
          page_url?: string | null
          referral_code?: string | null
          referrer_email?: string | null
          session_id?: string | null
          status?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      affiliate_commissions: {
        Row: {
          affiliate_user_id: string
          commission_amount_cents: number
          commission_rate: number
          commission_type: string
          created_at: string
          id: string
          membership_id: string
          paid_at: string | null
          status: string
        }
        Insert: {
          affiliate_user_id: string
          commission_amount_cents: number
          commission_rate: number
          commission_type: string
          created_at?: string
          id?: string
          membership_id: string
          paid_at?: string | null
          status?: string
        }
        Update: {
          affiliate_user_id?: string
          commission_amount_cents?: number
          commission_rate?: number
          commission_type?: string
          created_at?: string
          id?: string
          membership_id?: string
          paid_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_commissions_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      affiliate_conversions_backup: {
        Row: {
          affiliate_id: string | null
          created_at: string
          error: string | null
          id: string
          metadata: Json | null
          order_id: string
          pap_response: string | null
          pap_status: string | null
          product_id: string | null
          referral_code: string | null
          referrer_email: string | null
          total_cost_cents: number
          user_email: string | null
          user_id: string | null
        }
        Insert: {
          affiliate_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          metadata?: Json | null
          order_id: string
          pap_response?: string | null
          pap_status?: string | null
          product_id?: string | null
          referral_code?: string | null
          referrer_email?: string | null
          total_cost_cents: number
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          affiliate_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          metadata?: Json | null
          order_id?: string
          pap_response?: string | null
          pap_status?: string | null
          product_id?: string | null
          referral_code?: string | null
          referrer_email?: string | null
          total_cost_cents?: number
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      affiliate_payout_requests: {
        Row: {
          admin_notes: string | null
          affiliate_user_id: string
          amount_cents: number
          created_at: string
          id: string
          manually_approved_at: string | null
          manually_approved_by: string | null
          payout_details: Json
          payout_method: string
          processed_at: string | null
          processed_by: string | null
          requested_at: string
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          affiliate_user_id: string
          amount_cents: number
          created_at?: string
          id?: string
          manually_approved_at?: string | null
          manually_approved_by?: string | null
          payout_details?: Json
          payout_method: string
          processed_at?: string | null
          processed_by?: string | null
          requested_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          affiliate_user_id?: string
          amount_cents?: number
          created_at?: string
          id?: string
          manually_approved_at?: string | null
          manually_approved_by?: string | null
          payout_details?: Json
          payout_method?: string
          processed_at?: string | null
          processed_by?: string | null
          requested_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      affiliate_referrals: {
        Row: {
          conversion_value_cents: number | null
          converted_at: string | null
          created_at: string
          id: string
          ip_address: string | null
          referral_code: string | null
          referred_user_id: string | null
          referrer_email: string
          status: string
          user_agent: string | null
        }
        Insert: {
          conversion_value_cents?: number | null
          converted_at?: string | null
          created_at?: string
          id?: string
          ip_address?: string | null
          referral_code?: string | null
          referred_user_id?: string | null
          referrer_email: string
          status?: string
          user_agent?: string | null
        }
        Update: {
          conversion_value_cents?: number | null
          converted_at?: string | null
          created_at?: string
          id?: string
          ip_address?: string | null
          referral_code?: string | null
          referred_user_id?: string | null
          referrer_email?: string
          status?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliate_referrals_referred_user_id_fkey"
            columns: ["referred_user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "affiliate_referrals_referred_user_id_fkey"
            columns: ["referred_user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "affiliate_referrals_referred_user_id_fkey"
            columns: ["referred_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      alpha_approvals: {
        Row: {
          approval_type: string
          approved_at: string | null
          approved_by: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          notes: string | null
          rsvp_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          approval_type?: string
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id?: string
          notes?: string | null
          rsvp_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          approval_type?: string
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          notes?: string | null
          rsvp_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      alpha_feedback_submissions: {
        Row: {
          admin_notes: string | null
          created_at: string
          email: string | null
          feedback_type: string
          id: string
          message: string
          rating: number | null
          status: string
          subject: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          email?: string | null
          feedback_type: string
          id?: string
          message: string
          rating?: number | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          email?: string | null
          feedback_type?: string
          id?: string
          message?: string
          rating?: number | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      alpha_waitlist: {
        Row: {
          contacted_at: string | null
          converted_at: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          interest_level: string
          priority_score: number | null
          source: string | null
          status: string
          updated_at: string
          utm_data: Json | null
        }
        Insert: {
          contacted_at?: string | null
          converted_at?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          interest_level?: string
          priority_score?: number | null
          source?: string | null
          status?: string
          updated_at?: string
          utm_data?: Json | null
        }
        Update: {
          contacted_at?: string | null
          converted_at?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          interest_level?: string
          priority_score?: number | null
          source?: string | null
          status?: string
          updated_at?: string
          utm_data?: Json | null
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          channel_id: string | null
          created_at: string
          device_type: string | null
          event_data: Json | null
          event_type: string
          id: string
          page_url: string | null
          referrer_url: string | null
          role: string | null
          session_id: string | null
          user_id: string | null
        }
        Insert: {
          channel_id?: string | null
          created_at?: string
          device_type?: string | null
          event_data?: Json | null
          event_type: string
          id?: string
          page_url?: string | null
          referrer_url?: string | null
          role?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          channel_id?: string | null
          created_at?: string
          device_type?: string | null
          event_data?: Json | null
          event_type?: string
          id?: string
          page_url?: string | null
          referrer_url?: string | null
          role?: string | null
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_channel_id_fkey"
            columns: ["channel_id"]
            isOneToOne: false
            referencedRelation: "channels"
            referencedColumns: ["id"]
          },
        ]
      }
      available_features: {
        Row: {
          category: string
          created_at: string
          description: string | null
          feature_key: string
          id: string
          is_active: boolean | null
          is_founding_member_included: boolean | null
          monthly_price_cents: number
          name: string
          sort_order: number | null
          stripe_monthly_price_id: string | null
          stripe_yearly_price_id: string | null
          updated_at: string
          yearly_price_cents: number | null
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          feature_key: string
          id?: string
          is_active?: boolean | null
          is_founding_member_included?: boolean | null
          monthly_price_cents: number
          name: string
          sort_order?: number | null
          stripe_monthly_price_id?: string | null
          stripe_yearly_price_id?: string | null
          updated_at?: string
          yearly_price_cents?: number | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          feature_key?: string
          id?: string
          is_active?: boolean | null
          is_founding_member_included?: boolean | null
          monthly_price_cents?: number
          name?: string
          sort_order?: number | null
          stripe_monthly_price_id?: string | null
          stripe_yearly_price_id?: string | null
          updated_at?: string
          yearly_price_cents?: number | null
        }
        Relationships: []
      }
      channels: {
        Row: {
          created_at: string
          id: string
          is_active: boolean | null
          name: string
          partner_id: string | null
          type: string
          updated_at: string
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          name: string
          partner_id?: string | null
          type?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          name?: string
          partner_id?: string | null
          type?: string
          updated_at?: string
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      circle_ai_usage: {
        Row: {
          circle_id: string
          created_at: string | null
          date_bucket: string | null
          id: string
          tokens_used: number | null
          usage_type: string
          user_id: string | null
        }
        Insert: {
          circle_id: string
          created_at?: string | null
          date_bucket?: string | null
          id?: string
          tokens_used?: number | null
          usage_type: string
          user_id?: string | null
        }
        Update: {
          circle_id?: string
          created_at?: string | null
          date_bucket?: string | null
          id?: string
          tokens_used?: number | null
          usage_type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circle_ai_usage_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_applications: {
        Row: {
          application_message: string | null
          applied_at: string | null
          circle_id: string
          id: string
          payment_intent_id: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        Insert: {
          application_message?: string | null
          applied_at?: string | null
          circle_id: string
          id?: string
          payment_intent_id?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          application_message?: string | null
          applied_at?: string | null
          circle_id?: string
          id?: string
          payment_intent_id?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_applications_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_match_config: {
        Row: {
          auto_suggest_resources: boolean | null
          circle_id: string
          content_guidelines: string | null
          created_at: string | null
          created_by: string | null
          custom_instructions: string | null
          encourage_member_interaction: boolean | null
          glossary: Json | null
          id: string
          key_topics: string[] | null
          persona_description: string | null
          persona_name: string | null
          persona_tone: string | null
          proactive_engagement: boolean | null
          recommended_resources: Json | null
          response_style: string | null
          restricted_topics: string[] | null
          updated_at: string | null
        }
        Insert: {
          auto_suggest_resources?: boolean | null
          circle_id: string
          content_guidelines?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_instructions?: string | null
          encourage_member_interaction?: boolean | null
          glossary?: Json | null
          id?: string
          key_topics?: string[] | null
          persona_description?: string | null
          persona_name?: string | null
          persona_tone?: string | null
          proactive_engagement?: boolean | null
          recommended_resources?: Json | null
          response_style?: string | null
          restricted_topics?: string[] | null
          updated_at?: string | null
        }
        Update: {
          auto_suggest_resources?: boolean | null
          circle_id?: string
          content_guidelines?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_instructions?: string | null
          encourage_member_interaction?: boolean | null
          glossary?: Json | null
          id?: string
          key_topics?: string[] | null
          persona_description?: string | null
          persona_name?: string | null
          persona_tone?: string | null
          proactive_engagement?: boolean | null
          recommended_resources?: Json | null
          response_style?: string | null
          restricted_topics?: string[] | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_match_config_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: true
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_content: {
        Row: {
          author_id: string | null
          circle_id: string | null
          content: string | null
          content_url: string | null
          id: string
          is_published: boolean | null
          pillar_type: string
          posted_at: string | null
          title: string
        }
        Insert: {
          author_id?: string | null
          circle_id?: string | null
          content?: string | null
          content_url?: string | null
          id?: string
          is_published?: boolean | null
          pillar_type: string
          posted_at?: string | null
          title: string
        }
        Update: {
          author_id?: string | null
          circle_id?: string | null
          content?: string | null
          content_url?: string | null
          id?: string
          is_published?: boolean | null
          pillar_type?: string
          posted_at?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_content_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circle_content_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circle_content_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_content_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_conversation_highlights: {
        Row: {
          auto_generated: boolean | null
          circle_id: string
          content_preview: string | null
          created_at: string
          highlighted_by: string | null
          id: string
          source_id: string
          source_type: string
          tags: string[] | null
          title: string
        }
        Insert: {
          auto_generated?: boolean | null
          circle_id: string
          content_preview?: string | null
          created_at?: string
          highlighted_by?: string | null
          id?: string
          source_id: string
          source_type: string
          tags?: string[] | null
          title: string
        }
        Update: {
          auto_generated?: boolean | null
          circle_id?: string
          content_preview?: string | null
          created_at?: string
          highlighted_by?: string | null
          id?: string
          source_id?: string
          source_type?: string
          tags?: string[] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_conversation_highlights_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_conversation_highlights_highlighted_by_fkey"
            columns: ["highlighted_by"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circle_conversation_highlights_highlighted_by_fkey"
            columns: ["highlighted_by"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circle_conversation_highlights_highlighted_by_fkey"
            columns: ["highlighted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_council_permissions: {
        Row: {
          can_approve_members: boolean | null
          can_manage_events: boolean | null
          can_manage_settings: boolean | null
          can_moderate_content: boolean | null
          can_pin_posts: boolean | null
          can_remove_members: boolean | null
          can_send_announcements: boolean | null
          can_view_analytics: boolean | null
          circle_id: string
          granted_at: string | null
          granted_by: string
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          can_approve_members?: boolean | null
          can_manage_events?: boolean | null
          can_manage_settings?: boolean | null
          can_moderate_content?: boolean | null
          can_pin_posts?: boolean | null
          can_remove_members?: boolean | null
          can_send_announcements?: boolean | null
          can_view_analytics?: boolean | null
          circle_id: string
          granted_at?: string | null
          granted_by: string
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          can_approve_members?: boolean | null
          can_manage_events?: boolean | null
          can_manage_settings?: boolean | null
          can_moderate_content?: boolean | null
          can_pin_posts?: boolean | null
          can_remove_members?: boolean | null
          can_send_announcements?: boolean | null
          can_view_analytics?: boolean | null
          circle_id?: string
          granted_at?: string | null
          granted_by?: string
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_council_permissions_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_images: {
        Row: {
          caption: string | null
          circle_id: string
          created_at: string | null
          id: string
          image_url: string
          user_id: string
        }
        Insert: {
          caption?: string | null
          circle_id: string
          created_at?: string | null
          id?: string
          image_url: string
          user_id: string
        }
        Update: {
          caption?: string | null
          circle_id?: string
          created_at?: string | null
          id?: string
          image_url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_images_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_images_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circle_images_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circle_images_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_learning_materials: {
        Row: {
          circle_id: string
          content_text: string | null
          content_type: string
          content_url: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          duration_minutes: number | null
          file_path: string | null
          id: string
          is_featured: boolean | null
          is_published: boolean | null
          order_index: number | null
          pillar_type: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          circle_id: string
          content_text?: string | null
          content_type: string
          content_url?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          duration_minutes?: number | null
          file_path?: string | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          order_index?: number | null
          pillar_type?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          circle_id?: string
          content_text?: string | null
          content_type?: string
          content_url?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          duration_minutes?: number | null
          file_path?: string | null
          id?: string
          is_featured?: boolean | null
          is_published?: boolean | null
          order_index?: number | null
          pillar_type?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circle_learning_materials_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_meeting_attendees: {
        Row: {
          attended_at: string | null
          id: string
          meeting_id: string
          notes: string | null
          rsvp_at: string | null
          rsvp_status: string
          user_id: string
        }
        Insert: {
          attended_at?: string | null
          id?: string
          meeting_id: string
          notes?: string | null
          rsvp_at?: string | null
          rsvp_status?: string
          user_id: string
        }
        Update: {
          attended_at?: string | null
          id?: string
          meeting_id?: string
          notes?: string | null
          rsvp_at?: string | null
          rsvp_status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_meeting_attendees_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "circle_meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_meetings: {
        Row: {
          circle_id: string
          cover_image_url: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          duration_minutes: number | null
          id: string
          is_cancelled: boolean | null
          location: string | null
          max_attendees: number | null
          meeting_date: string
          meeting_link: string | null
          meeting_type: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          circle_id: string
          cover_image_url?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_cancelled?: boolean | null
          location?: string | null
          max_attendees?: number | null
          meeting_date: string
          meeting_link?: string | null
          meeting_type?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          circle_id?: string
          cover_image_url?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          duration_minutes?: number | null
          id?: string
          is_cancelled?: boolean | null
          location?: string | null
          max_attendees?: number | null
          meeting_date?: string
          meeting_link?: string | null
          meeting_type?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circle_meetings_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_members: {
        Row: {
          circle_id: string | null
          id: string
          joined_at: string | null
          left_at: string | null
          paid_amount_cents: number | null
          payment_status: string | null
          role: string | null
          user_id: string | null
        }
        Insert: {
          circle_id?: string | null
          id?: string
          joined_at?: string | null
          left_at?: string | null
          paid_amount_cents?: number | null
          payment_status?: string | null
          role?: string | null
          user_id?: string | null
        }
        Update: {
          circle_id?: string | null
          id?: string
          joined_at?: string | null
          left_at?: string | null
          paid_amount_cents?: number | null
          payment_status?: string | null
          role?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circle_members_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circle_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circle_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_message_reactions: {
        Row: {
          created_at: string
          id: string
          message_id: string
          reaction_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_id: string
          reaction_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "circle_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circle_message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circle_message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_messages: {
        Row: {
          circle_id: string
          created_at: string | null
          id: string
          image_url: string | null
          is_lumina_message: boolean | null
          message_text: string
          parent_message_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          circle_id: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_lumina_message?: boolean | null
          message_text: string
          parent_message_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          circle_id?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_lumina_message?: boolean | null
          message_text?: string
          parent_message_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circle_messages_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_messages_parent_message_id_fkey"
            columns: ["parent_message_id"]
            isOneToOne: false
            referencedRelation: "circle_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circle_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circle_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_notifications: {
        Row: {
          circle_id: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          notified_at: string | null
        }
        Insert: {
          circle_id?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id?: string
          notified_at?: string | null
        }
        Update: {
          circle_id?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          notified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circle_notifications_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_payments: {
        Row: {
          amount_cents: number
          billing_cycle: string
          circle_id: string | null
          created_at: string | null
          id: string
          next_due: string | null
          status: string | null
          stripe_payment_id: string | null
          user_id: string | null
        }
        Insert: {
          amount_cents: number
          billing_cycle: string
          circle_id?: string | null
          created_at?: string | null
          id?: string
          next_due?: string | null
          status?: string | null
          stripe_payment_id?: string | null
          user_id?: string | null
        }
        Update: {
          amount_cents?: number
          billing_cycle?: string
          circle_id?: string | null
          created_at?: string | null
          id?: string
          next_due?: string | null
          status?: string | null
          stripe_payment_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circle_payments_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circle_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circle_payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_questions: {
        Row: {
          answer_text: string | null
          answered_at: string | null
          answered_by: string | null
          assigned_to_user_id: string | null
          circle_id: string
          created_at: string | null
          id: string
          is_featured: boolean | null
          pillar_type: string | null
          question_text: string
          status: string
          updated_at: string | null
          upvote_count: number | null
          user_id: string
        }
        Insert: {
          answer_text?: string | null
          answered_at?: string | null
          answered_by?: string | null
          assigned_to_user_id?: string | null
          circle_id: string
          created_at?: string | null
          id?: string
          is_featured?: boolean | null
          pillar_type?: string | null
          question_text: string
          status?: string
          updated_at?: string | null
          upvote_count?: number | null
          user_id: string
        }
        Update: {
          answer_text?: string | null
          answered_at?: string | null
          answered_by?: string | null
          assigned_to_user_id?: string | null
          circle_id?: string
          created_at?: string | null
          id?: string
          is_featured?: boolean | null
          pillar_type?: string | null
          question_text?: string
          status?: string
          updated_at?: string | null
          upvote_count?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_questions_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          circle_id: string
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          status: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean | null
          circle_id: string
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          circle_id?: string
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          status?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_subscriptions_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circle_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circle_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_tags: {
        Row: {
          circle_id: string
          confidence: number | null
          created_at: string | null
          id: string
          is_user_selected: boolean | null
          tag_id: string
        }
        Insert: {
          circle_id: string
          confidence?: number | null
          created_at?: string | null
          id?: string
          is_user_selected?: boolean | null
          tag_id: string
        }
        Update: {
          circle_id?: string
          confidence?: number | null
          created_at?: string | null
          id?: string
          is_user_selected?: boolean | null
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_tags_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "circle_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "smart_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      circle_transactions: {
        Row: {
          circle_id: string
          created_at: string
          finder_id: string
          gross_amount_cents: number
          id: string
          mentor_id: string
          mentor_payout_cents: number
          payout_status: string
          platform_fee_cents: number
          platform_fee_percentage: number
          stripe_payment_intent_id: string | null
          stripe_transfer_id: string | null
          transaction_type: string
          updated_at: string
        }
        Insert: {
          circle_id: string
          created_at?: string
          finder_id: string
          gross_amount_cents: number
          id?: string
          mentor_id: string
          mentor_payout_cents: number
          payout_status?: string
          platform_fee_cents: number
          platform_fee_percentage: number
          stripe_payment_intent_id?: string | null
          stripe_transfer_id?: string | null
          transaction_type?: string
          updated_at?: string
        }
        Update: {
          circle_id?: string
          created_at?: string
          finder_id?: string
          gross_amount_cents?: number
          id?: string
          mentor_id?: string
          mentor_payout_cents?: number
          payout_status?: string
          platform_fee_cents?: number
          platform_fee_percentage?: number
          stripe_payment_intent_id?: string | null
          stripe_transfer_id?: string | null
          transaction_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "circle_transactions_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      circles: {
        Row: {
          ai_level: Database["public"]["Enums"]["circle_ai_level"] | null
          billing_period: string | null
          circle_mode: Database["public"]["Enums"]["circle_mode"] | null
          cover_image_url: string | null
          created_at: string | null
          currency: string | null
          current_members: number | null
          deleted_at: string | null
          deleted_by: string | null
          description: string | null
          emojis: string[] | null
          features_enabled: Json | null
          guide_id: string | null
          id: string
          image_url: string | null
          invite_code: string | null
          is_active: boolean | null
          is_monetized: boolean | null
          max_ai_calls_per_day: number | null
          max_circles_per_mentor: number | null
          max_members: number | null
          name: string
          price_cents: number
          pricing_model: string | null
          requires_approval: boolean | null
          requires_stripe_connect: boolean | null
          short_description: string | null
          slug: string | null
          status: string | null
          stripe_price_id: string | null
          stripe_product_id: string | null
          tags: string[] | null
          target_audience: string | null
          tier: string | null
          topic: string
          updated_at: string | null
          upload_settings: Json | null
          visibility: string | null
          welcome_message: string | null
        }
        Insert: {
          ai_level?: Database["public"]["Enums"]["circle_ai_level"] | null
          billing_period?: string | null
          circle_mode?: Database["public"]["Enums"]["circle_mode"] | null
          cover_image_url?: string | null
          created_at?: string | null
          currency?: string | null
          current_members?: number | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          emojis?: string[] | null
          features_enabled?: Json | null
          guide_id?: string | null
          id?: string
          image_url?: string | null
          invite_code?: string | null
          is_active?: boolean | null
          is_monetized?: boolean | null
          max_ai_calls_per_day?: number | null
          max_circles_per_mentor?: number | null
          max_members?: number | null
          name: string
          price_cents: number
          pricing_model?: string | null
          requires_approval?: boolean | null
          requires_stripe_connect?: boolean | null
          short_description?: string | null
          slug?: string | null
          status?: string | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          tags?: string[] | null
          target_audience?: string | null
          tier?: string | null
          topic: string
          updated_at?: string | null
          upload_settings?: Json | null
          visibility?: string | null
          welcome_message?: string | null
        }
        Update: {
          ai_level?: Database["public"]["Enums"]["circle_ai_level"] | null
          billing_period?: string | null
          circle_mode?: Database["public"]["Enums"]["circle_mode"] | null
          cover_image_url?: string | null
          created_at?: string | null
          currency?: string | null
          current_members?: number | null
          deleted_at?: string | null
          deleted_by?: string | null
          description?: string | null
          emojis?: string[] | null
          features_enabled?: Json | null
          guide_id?: string | null
          id?: string
          image_url?: string | null
          invite_code?: string | null
          is_active?: boolean | null
          is_monetized?: boolean | null
          max_ai_calls_per_day?: number | null
          max_circles_per_mentor?: number | null
          max_members?: number | null
          name?: string
          price_cents?: number
          pricing_model?: string | null
          requires_approval?: boolean | null
          requires_stripe_connect?: boolean | null
          short_description?: string | null
          slug?: string | null
          status?: string | null
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          tags?: string[] | null
          target_audience?: string | null
          tier?: string | null
          topic?: string
          updated_at?: string | null
          upload_settings?: Json | null
          visibility?: string | null
          welcome_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "circles_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "circles_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "circles_guide_id_fkey"
            columns: ["guide_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coming_soon_signups: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      commission_profiles: {
        Row: {
          applies_to_recurring: boolean | null
          attribution_window_days: number | null
          commission_rate: number
          commission_type: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          mentor_id: string | null
          product_id: string | null
          product_type: string | null
          updated_at: string | null
        }
        Insert: {
          applies_to_recurring?: boolean | null
          attribution_window_days?: number | null
          commission_rate?: number
          commission_type?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          mentor_id?: string | null
          product_id?: string | null
          product_type?: string | null
          updated_at?: string | null
        }
        Update: {
          applies_to_recurring?: boolean | null
          attribution_window_days?: number | null
          commission_rate?: number
          commission_type?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          mentor_id?: string | null
          product_id?: string | null
          product_type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commission_profiles_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "commission_profiles_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "commission_profiles_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_submissions: {
        Row: {
          admin_notes: string | null
          created_at: string
          email: string
          first_name: string
          id: string
          last_name: string
          message: string
          status: string
          subject: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          email: string
          first_name: string
          id?: string
          last_name: string
          message: string
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          message?: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_flags: {
        Row: {
          action_taken: string | null
          admin_notes: string | null
          ai_confidence: number | null
          content_id: string | null
          content_snippet: string | null
          content_type: string
          created_at: string
          flag_source: string
          id: string
          reason: string
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          action_taken?: string | null
          admin_notes?: string | null
          ai_confidence?: number | null
          content_id?: string | null
          content_snippet?: string | null
          content_type: string
          created_at?: string
          flag_source?: string
          id?: string
          reason: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_taken?: string | null
          admin_notes?: string | null
          ai_confidence?: number | null
          content_id?: string | null
          content_snippet?: string | null
          content_type?: string
          created_at?: string
          flag_source?: string
          id?: string
          reason?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      content_tags: {
        Row: {
          confidence: number | null
          content_id: string
          created_at: string | null
          id: string
          tag_id: string
        }
        Insert: {
          confidence?: number | null
          content_id: string
          created_at?: string | null
          id?: string
          tag_id: string
        }
        Update: {
          confidence?: number | null
          content_id?: string
          created_at?: string | null
          id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_tags_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "resource_library"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "smart_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      council_members: {
        Row: {
          circle_id: string | null
          id: string
          joined_at: string | null
          revenue_split_pct: number | null
          role: string | null
          user_id: string | null
        }
        Insert: {
          circle_id?: string | null
          id?: string
          joined_at?: string | null
          revenue_split_pct?: number | null
          role?: string | null
          user_id?: string | null
        }
        Update: {
          circle_id?: string | null
          id?: string
          joined_at?: string | null
          revenue_split_pct?: number | null
          role?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "council_members_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "council_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "council_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "council_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      digital_products: {
        Row: {
          created_at: string
          description: string | null
          download_count: number | null
          file_url: string | null
          id: string
          is_active: boolean | null
          mentor_id: string
          name: string
          price_cents: number
          product_type: string
          thumbnail_url: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          download_count?: number | null
          file_url?: string | null
          id?: string
          is_active?: boolean | null
          mentor_id: string
          name: string
          price_cents: number
          product_type: string
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          download_count?: number | null
          file_url?: string | null
          id?: string
          is_active?: boolean | null
          mentor_id?: string
          name?: string
          price_cents?: number
          product_type?: string
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      discussion_forums: {
        Row: {
          allowed_user_types: string[] | null
          category: string
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_private: boolean
          member_count: number
          post_count: number
          title: string
          updated_at: string
        }
        Insert: {
          allowed_user_types?: string[] | null
          category: string
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_private?: boolean
          member_count?: number
          post_count?: number
          title: string
          updated_at?: string
        }
        Update: {
          allowed_user_types?: string[] | null
          category?: string
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_private?: boolean
          member_count?: number
          post_count?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          content: string
          created_at: string
          file_path: string | null
          id: string
          title: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          content: string
          created_at?: string
          file_path?: string | null
          id?: string
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          content?: string
          created_at?: string
          file_path?: string | null
          id?: string
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      email_campaigns: {
        Row: {
          click_count: number | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          open_count: number | null
          sent_count: number | null
          status: string
          subject: string
          template_id: string
          type: string
          updated_at: string
        }
        Insert: {
          click_count?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          open_count?: number | null
          sent_count?: number | null
          status?: string
          subject: string
          template_id: string
          type: string
          updated_at?: string
        }
        Update: {
          click_count?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          open_count?: number | null
          sent_count?: number | null
          status?: string
          subject?: string
          template_id?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_logs: {
        Row: {
          bounced_at: string | null
          campaign_id: string | null
          clicked_at: string | null
          created_at: string
          email_type: string
          error_message: string | null
          id: string
          opened_at: string | null
          recipient_email: string
          resend_id: string | null
          sent_at: string | null
          status: string
        }
        Insert: {
          bounced_at?: string | null
          campaign_id?: string | null
          clicked_at?: string | null
          created_at?: string
          email_type: string
          error_message?: string | null
          id?: string
          opened_at?: string | null
          recipient_email: string
          resend_id?: string | null
          sent_at?: string | null
          status?: string
        }
        Update: {
          bounced_at?: string | null
          campaign_id?: string | null
          clicked_at?: string | null
          created_at?: string
          email_type?: string
          error_message?: string | null
          id?: string
          opened_at?: string | null
          recipient_email?: string
          resend_id?: string | null
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_logs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      event_definitions: {
        Row: {
          attendee_limit: number | null
          created_at: string | null
          date: string
          description: string | null
          id: string
          is_active: boolean | null
          location: string
          name: string
          time: string
          updated_at: string | null
          zoom_link: string | null
        }
        Insert: {
          attendee_limit?: number | null
          created_at?: string | null
          date: string
          description?: string | null
          id: string
          is_active?: boolean | null
          location: string
          name: string
          time: string
          updated_at?: string | null
          zoom_link?: string | null
        }
        Update: {
          attendee_limit?: number | null
          created_at?: string | null
          date?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          location?: string
          name?: string
          time?: string
          updated_at?: string | null
          zoom_link?: string | null
        }
        Relationships: []
      }
      event_rsvps: {
        Row: {
          additional_info: string | null
          created_at: string
          email: string
          event_id: string
          event_name: string | null
          full_name: string
          id: string
          phone: string | null
          specific_event_id: string | null
          status: string
          updated_at: string
          user_id: string | null
          zoom_link: string | null
        }
        Insert: {
          additional_info?: string | null
          created_at?: string
          email: string
          event_id: string
          event_name?: string | null
          full_name: string
          id?: string
          phone?: string | null
          specific_event_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
          zoom_link?: string | null
        }
        Update: {
          additional_info?: string | null
          created_at?: string
          email?: string
          event_id?: string
          event_name?: string | null
          full_name?: string
          id?: string
          phone?: string | null
          specific_event_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
          zoom_link?: string | null
        }
        Relationships: []
      }
      event_tags: {
        Row: {
          confidence: number | null
          created_at: string | null
          event_id: string
          id: string
          tag_id: string
        }
        Insert: {
          confidence?: number | null
          created_at?: string | null
          event_id: string
          id?: string
          tag_id: string
        }
        Update: {
          confidence?: number | null
          created_at?: string | null
          event_id?: string
          id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_tags_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "event_rsvps"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "smart_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          created_at: string
          description: string | null
          flag_key: string
          id: string
          is_enabled: boolean
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          flag_key: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          flag_key?: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      feature_subscriptions: {
        Row: {
          billing_cycle: string
          cancelled_at: string | null
          created_at: string
          current_period_end: string | null
          feature_name: string
          feature_price_cents: number
          id: string
          started_at: string
          status: string
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_cycle?: string
          cancelled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          feature_name: string
          feature_price_cents: number
          id?: string
          started_at?: string
          status?: string
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_cycle?: string
          cancelled_at?: string | null
          created_at?: string
          current_period_end?: string | null
          feature_name?: string
          feature_price_cents?: number
          id?: string
          started_at?: string
          status?: string
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      forum_memberships: {
        Row: {
          forum_id: string
          id: string
          joined_at: string
          last_visited: string | null
          role: string
          user_id: string
        }
        Insert: {
          forum_id: string
          id?: string
          joined_at?: string
          last_visited?: string | null
          role?: string
          user_id: string
        }
        Update: {
          forum_id?: string
          id?: string
          joined_at?: string
          last_visited?: string | null
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "forum_memberships_forum_id_fkey"
            columns: ["forum_id"]
            isOneToOne: false
            referencedRelation: "discussion_forums"
            referencedColumns: ["id"]
          },
        ]
      }
      forum_posts: {
        Row: {
          author_id: string
          content: string
          created_at: string
          forum_id: string
          id: string
          is_locked: boolean
          is_pinned: boolean
          last_activity: string
          like_count: number
          post_type: string
          reply_count: number
          title: string
          updated_at: string
          view_count: number
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          forum_id: string
          id?: string
          is_locked?: boolean
          is_pinned?: boolean
          last_activity?: string
          like_count?: number
          post_type?: string
          reply_count?: number
          title: string
          updated_at?: string
          view_count?: number
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          forum_id?: string
          id?: string
          is_locked?: boolean
          is_pinned?: boolean
          last_activity?: string
          like_count?: number
          post_type?: string
          reply_count?: number
          title?: string
          updated_at?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "forum_posts_forum_id_fkey"
            columns: ["forum_id"]
            isOneToOne: false
            referencedRelation: "discussion_forums"
            referencedColumns: ["id"]
          },
        ]
      }
      founders: {
        Row: {
          achievements: string[] | null
          background: string | null
          created_at: string
          display_order: number | null
          expertise: string | null
          facebook_url: string | null
          full_bio: string | null
          id: string
          image_url: string | null
          instagram_url: string | null
          is_active: boolean | null
          linkedin_url: string | null
          name: string
          quote: string | null
          skills: string[] | null
          title: string
          twitter_url: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          achievements?: string[] | null
          background?: string | null
          created_at?: string
          display_order?: number | null
          expertise?: string | null
          facebook_url?: string | null
          full_bio?: string | null
          id?: string
          image_url?: string | null
          instagram_url?: string | null
          is_active?: boolean | null
          linkedin_url?: string | null
          name: string
          quote?: string | null
          skills?: string[] | null
          title: string
          twitter_url?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          achievements?: string[] | null
          background?: string | null
          created_at?: string
          display_order?: number | null
          expertise?: string | null
          facebook_url?: string | null
          full_bio?: string | null
          id?: string
          image_url?: string | null
          instagram_url?: string | null
          is_active?: boolean | null
          linkedin_url?: string | null
          name?: string
          quote?: string | null
          skills?: string[] | null
          title?: string
          twitter_url?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      founding_member_invitations: {
        Row: {
          clicked_at: string | null
          created_at: string | null
          expires_at: string
          id: string
          invitation_token: string
          membership_id: string | null
          opened_at: string | null
          recipient_email: string
          recipient_name: string
          sent_at: string | null
          status: string
        }
        Insert: {
          clicked_at?: string | null
          created_at?: string | null
          expires_at: string
          id?: string
          invitation_token: string
          membership_id?: string | null
          opened_at?: string | null
          recipient_email: string
          recipient_name: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          clicked_at?: string | null
          created_at?: string | null
          expires_at?: string
          id?: string
          invitation_token?: string
          membership_id?: string | null
          opened_at?: string | null
          recipient_email?: string
          recipient_name?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "founding_member_invitations_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      group_memberships: {
        Row: {
          group_id: string
          id: string
          joined_at: string
          role: string
          status: string
          user_id: string
        }
        Insert: {
          group_id: string
          id?: string
          joined_at?: string
          role?: string
          status?: string
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string
          role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_memberships_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "mentorship_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      guide_applications: {
        Row: {
          admin_notes: string | null
          bio: string
          created_at: string
          created_circle_id: string | null
          email: string
          expertise_areas: string[]
          full_name: string
          id: string
          linkedin_url: string | null
          proposed_circle_name: string
          proposed_description: string
          proposed_max_members: number
          proposed_price_cents: number
          proposed_tags: string[] | null
          proposed_topic: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          target_audience: string | null
          unique_value_proposition: string | null
          updated_at: string
          user_id: string
          why_become_guide: string
          years_of_experience: string | null
        }
        Insert: {
          admin_notes?: string | null
          bio: string
          created_at?: string
          created_circle_id?: string | null
          email: string
          expertise_areas?: string[]
          full_name: string
          id?: string
          linkedin_url?: string | null
          proposed_circle_name: string
          proposed_description: string
          proposed_max_members?: number
          proposed_price_cents?: number
          proposed_tags?: string[] | null
          proposed_topic: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_audience?: string | null
          unique_value_proposition?: string | null
          updated_at?: string
          user_id: string
          why_become_guide: string
          years_of_experience?: string | null
        }
        Update: {
          admin_notes?: string | null
          bio?: string
          created_at?: string
          created_circle_id?: string | null
          email?: string
          expertise_areas?: string[]
          full_name?: string
          id?: string
          linkedin_url?: string | null
          proposed_circle_name?: string
          proposed_description?: string
          proposed_max_members?: number
          proposed_price_cents?: number
          proposed_tags?: string[] | null
          proposed_topic?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          target_audience?: string | null
          unique_value_proposition?: string | null
          updated_at?: string
          user_id?: string
          why_become_guide?: string
          years_of_experience?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "guide_applications_created_circle_id_fkey"
            columns: ["created_circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      handle_subscriptions: {
        Row: {
          created_at: string | null
          current_period_end: string | null
          current_period_start: string | null
          id: string
          status: string | null
          stripe_subscription_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          status?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          status?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "handle_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "handle_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "handle_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ip_tracking: {
        Row: {
          created_at: string
          id: string
          ip_address: string
          location_data: Json | null
          login_time: string | null
          page_url: string | null
          session_id: string | null
          user_agent: string | null
          user_id: string | null
          visit_time: string
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address: string
          location_data?: Json | null
          login_time?: string | null
          page_url?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
          visit_time?: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string
          location_data?: Json | null
          login_time?: string | null
          page_url?: string | null
          session_id?: string | null
          user_agent?: string | null
          user_id?: string | null
          visit_time?: string
        }
        Relationships: []
      }
      learning_achievements: {
        Row: {
          achievement_type: string
          course_id: string | null
          description: string | null
          earned_at: string
          icon_url: string | null
          id: string
          metadata: Json | null
          points: number | null
          title: string
          user_id: string
        }
        Insert: {
          achievement_type: string
          course_id?: string | null
          description?: string | null
          earned_at?: string
          icon_url?: string | null
          id?: string
          metadata?: Json | null
          points?: number | null
          title: string
          user_id: string
        }
        Update: {
          achievement_type?: string
          course_id?: string | null
          description?: string | null
          earned_at?: string
          icon_url?: string | null
          id?: string
          metadata?: Json | null
          points?: number | null
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_achievements_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      learning_goals: {
        Row: {
          completed_at: string | null
          course_ids: string[] | null
          created_at: string
          description: string | null
          id: string
          priority: string | null
          status: string
          target_date: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          course_ids?: string[] | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: string | null
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_ids?: string[] | null
          created_at?: string
          description?: string | null
          id?: string
          priority?: string | null
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      learning_sessions: {
        Row: {
          activity_type: string | null
          course_id: string | null
          created_at: string
          duration_minutes: number | null
          id: string
          notes: string | null
          session_end: string | null
          session_start: string
          user_id: string
        }
        Insert: {
          activity_type?: string | null
          course_id?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          session_end?: string | null
          session_start?: string
          user_id: string
        }
        Update: {
          activity_type?: string | null
          course_id?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          notes?: string | null
          session_end?: string | null
          session_start?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "learning_sessions_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      linked_accounts: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          label: string | null
          linked_group_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string | null
          linked_group_id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string | null
          linked_group_id?: string
          user_id?: string
        }
        Relationships: []
      }
      lumina_backup_log: {
        Row: {
          completed_at: string | null
          error_details: Json | null
          id: string
          initiated_by: string | null
          items_failed: number | null
          items_processed: number | null
          items_succeeded: number | null
          notes: string | null
          operation: string
          started_at: string
        }
        Insert: {
          completed_at?: string | null
          error_details?: Json | null
          id?: string
          initiated_by?: string | null
          items_failed?: number | null
          items_processed?: number | null
          items_succeeded?: number | null
          notes?: string | null
          operation: string
          started_at?: string
        }
        Update: {
          completed_at?: string | null
          error_details?: Json | null
          id?: string
          initiated_by?: string | null
          items_failed?: number | null
          items_processed?: number | null
          items_succeeded?: number | null
          notes?: string | null
          operation?: string
          started_at?: string
        }
        Relationships: []
      }
      lumina_knowledge_base: {
        Row: {
          content: string
          content_type: string
          created_at: string
          created_by: string | null
          file_path: string | null
          id: string
          status: string
          tags: string[] | null
          title: string
          updated_at: string
          url: string | null
          user_id: string | null
        }
        Insert: {
          content: string
          content_type?: string
          created_at?: string
          created_by?: string | null
          file_path?: string | null
          id?: string
          status?: string
          tags?: string[] | null
          title: string
          updated_at?: string
          url?: string | null
          user_id?: string | null
        }
        Update: {
          content?: string
          content_type?: string
          created_at?: string
          created_by?: string | null
          file_path?: string | null
          id?: string
          status?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
          url?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      lumina_knowledge_base_backups: {
        Row: {
          backed_up_at: string
          backed_up_by: string | null
          backup_reason: string | null
          backup_type: string
          content: string
          content_type: string
          file_path: string | null
          id: string
          is_restored: boolean | null
          original_created_at: string
          original_created_by: string | null
          original_id: string
          original_updated_at: string
          original_user_id: string | null
          restored_at: string | null
          restored_by: string | null
          status: string
          tags: string[] | null
          title: string
          url: string | null
        }
        Insert: {
          backed_up_at?: string
          backed_up_by?: string | null
          backup_reason?: string | null
          backup_type?: string
          content: string
          content_type: string
          file_path?: string | null
          id?: string
          is_restored?: boolean | null
          original_created_at: string
          original_created_by?: string | null
          original_id: string
          original_updated_at: string
          original_user_id?: string | null
          restored_at?: string | null
          restored_by?: string | null
          status: string
          tags?: string[] | null
          title: string
          url?: string | null
        }
        Update: {
          backed_up_at?: string
          backed_up_by?: string | null
          backup_reason?: string | null
          backup_type?: string
          content?: string
          content_type?: string
          file_path?: string | null
          id?: string
          is_restored?: boolean | null
          original_created_at?: string
          original_created_by?: string | null
          original_id?: string
          original_updated_at?: string
          original_user_id?: string | null
          restored_at?: string | null
          restored_by?: string | null
          status?: string
          tags?: string[] | null
          title?: string
          url?: string | null
        }
        Relationships: []
      }
      lumina_onboarding_sessions: {
        Row: {
          circle_id: string | null
          completed: boolean | null
          completed_at: string | null
          conversation_data: Json | null
          created_at: string | null
          id: string
          session_type: string
          user_id: string
        }
        Insert: {
          circle_id?: string | null
          completed?: boolean | null
          completed_at?: string | null
          conversation_data?: Json | null
          created_at?: string | null
          id?: string
          session_type: string
          user_id: string
        }
        Update: {
          circle_id?: string | null
          completed?: boolean | null
          completed_at?: string | null
          conversation_data?: Json | null
          created_at?: string | null
          id?: string
          session_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lumina_onboarding_sessions_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lumina_onboarding_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "lumina_onboarding_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "lumina_onboarding_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      lumina_recommendations: {
        Row: {
          attributed_mentor_id: string | null
          circle_id: string | null
          clicked_at: string | null
          commission_earned_cents: number | null
          context: string | null
          conversion_value_cents: number | null
          converted_at: string | null
          created_at: string | null
          explanation: string | null
          id: string
          recommendation_type: string
          recommended_item_id: string
          recommended_item_type: string
          source_mentor_id: string | null
          source_type: string | null
          user_id: string
          was_clicked: boolean | null
          was_converted: boolean | null
        }
        Insert: {
          attributed_mentor_id?: string | null
          circle_id?: string | null
          clicked_at?: string | null
          commission_earned_cents?: number | null
          context?: string | null
          conversion_value_cents?: number | null
          converted_at?: string | null
          created_at?: string | null
          explanation?: string | null
          id?: string
          recommendation_type: string
          recommended_item_id: string
          recommended_item_type: string
          source_mentor_id?: string | null
          source_type?: string | null
          user_id: string
          was_clicked?: boolean | null
          was_converted?: boolean | null
        }
        Update: {
          attributed_mentor_id?: string | null
          circle_id?: string | null
          clicked_at?: string | null
          commission_earned_cents?: number | null
          context?: string | null
          conversion_value_cents?: number | null
          converted_at?: string | null
          created_at?: string | null
          explanation?: string | null
          id?: string
          recommendation_type?: string
          recommended_item_id?: string
          recommended_item_type?: string
          source_mentor_id?: string | null
          source_type?: string | null
          user_id?: string
          was_clicked?: boolean | null
          was_converted?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "lumina_recommendations_attributed_mentor_id_fkey"
            columns: ["attributed_mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "lumina_recommendations_attributed_mentor_id_fkey"
            columns: ["attributed_mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "lumina_recommendations_attributed_mentor_id_fkey"
            columns: ["attributed_mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lumina_recommendations_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      match_algorithm_configs: {
        Row: {
          availability_weight: number | null
          communication_weight: number | null
          config_name: string
          created_at: string | null
          dei_weight: number | null
          description: string | null
          expertise_weight: number | null
          id: string
          is_active: boolean | null
          learning_weight: number | null
          personality_weight: number | null
          soft_skills_weight: number | null
          updated_at: string | null
          version: Database["public"]["Enums"]["match_algorithm_version"]
        }
        Insert: {
          availability_weight?: number | null
          communication_weight?: number | null
          config_name: string
          created_at?: string | null
          dei_weight?: number | null
          description?: string | null
          expertise_weight?: number | null
          id?: string
          is_active?: boolean | null
          learning_weight?: number | null
          personality_weight?: number | null
          soft_skills_weight?: number | null
          updated_at?: string | null
          version: Database["public"]["Enums"]["match_algorithm_version"]
        }
        Update: {
          availability_weight?: number | null
          communication_weight?: number | null
          config_name?: string
          created_at?: string | null
          dei_weight?: number | null
          description?: string | null
          expertise_weight?: number | null
          id?: string
          is_active?: boolean | null
          learning_weight?: number | null
          personality_weight?: number | null
          soft_skills_weight?: number | null
          updated_at?: string | null
          version?: Database["public"]["Enums"]["match_algorithm_version"]
        }
        Relationships: []
      }
      match_feedback: {
        Row: {
          created_at: string | null
          feedback_text: string | null
          feedback_type: string
          feedback_value: number
          id: string
          match_score_id: string | null
          mentor_id: string
          relationship_duration_days: number | null
          session_count: number | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          feedback_text?: string | null
          feedback_type: string
          feedback_value: number
          id?: string
          match_score_id?: string | null
          mentor_id: string
          relationship_duration_days?: number | null
          session_count?: number | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          feedback_text?: string | null
          feedback_type?: string
          feedback_value?: number
          id?: string
          match_score_id?: string | null
          mentor_id?: string
          relationship_duration_days?: number | null
          session_count?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_feedback_match_score_id_fkey"
            columns: ["match_score_id"]
            isOneToOne: false
            referencedRelation: "mentor_match_scores"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_stats: {
        Row: {
          current_tier: number
          golden_circle_sold: number
          id: string
          total_commissions_paid_cents: number
          total_memberships_sold: number
          total_revenue_cents: number
          updated_at: string
        }
        Insert: {
          current_tier?: number
          golden_circle_sold?: number
          id?: string
          total_commissions_paid_cents?: number
          total_memberships_sold?: number
          total_revenue_cents?: number
          updated_at?: string
        }
        Update: {
          current_tier?: number
          golden_circle_sold?: number
          id?: string
          total_commissions_paid_cents?: number
          total_memberships_sold?: number
          total_revenue_cents?: number
          updated_at?: string
        }
        Relationships: []
      }
      membership_tiers: {
        Row: {
          created_at: string
          id: number
          memberships_end: number
          memberships_start: number
          price_cents: number
          tier_name: string
          tier_number: number
        }
        Insert: {
          created_at?: string
          id?: number
          memberships_end: number
          memberships_start: number
          price_cents: number
          tier_name: string
          tier_number: number
        }
        Update: {
          created_at?: string
          id?: number
          memberships_end?: number
          memberships_start?: number
          price_cents?: number
          tier_name?: string
          tier_number?: number
        }
        Relationships: []
      }
      memberships: {
        Row: {
          commission_eligible: boolean
          created_at: string
          id: string
          interested_services: string[] | null
          invitation_expires_at: string | null
          invitation_sent_at: string | null
          invitation_token: string | null
          membership_number: number
          membership_type: string
          purchase_price_cents: number
          purchased_at: string
          referrer_id: string | null
          status: string
          stripe_payment_intent_id: string | null
          stripe_session_id: string | null
          tier_id: number | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          commission_eligible?: boolean
          created_at?: string
          id?: string
          interested_services?: string[] | null
          invitation_expires_at?: string | null
          invitation_sent_at?: string | null
          invitation_token?: string | null
          membership_number: number
          membership_type: string
          purchase_price_cents: number
          purchased_at?: string
          referrer_id?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tier_id?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          commission_eligible?: boolean
          created_at?: string
          id?: string
          interested_services?: string[] | null
          invitation_expires_at?: string | null
          invitation_sent_at?: string | null
          invitation_token?: string | null
          membership_number?: number
          membership_type?: string
          purchase_price_cents?: number
          purchased_at?: string
          referrer_id?: string | null
          status?: string
          stripe_payment_intent_id?: string | null
          stripe_session_id?: string | null
          tier_id?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "memberships_tier_id_fkey"
            columns: ["tier_id"]
            isOneToOne: false
            referencedRelation: "membership_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_capacity_billing: {
        Row: {
          amount_cents: number
          billing_period_end: string
          billing_period_start: string
          capacity_units: number
          created_at: string
          id: string
          mentor_id: string
          status: string
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          total_members_across_circles: number
          updated_at: string
        }
        Insert: {
          amount_cents?: number
          billing_period_end: string
          billing_period_start: string
          capacity_units?: number
          created_at?: string
          id?: string
          mentor_id: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          total_members_across_circles?: number
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          billing_period_end?: string
          billing_period_start?: string
          capacity_units?: number
          created_at?: string
          id?: string
          mentor_id?: string
          status?: string
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          total_members_across_circles?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_capacity_billing_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_capacity_billing_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_capacity_billing_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_contact_messages: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          mentor_id: string
          message: string
          receiver_profile_type: string | null
          reply_to_id: string | null
          sender_id: string
          sender_profile_type: string | null
          subject: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          mentor_id: string
          message: string
          receiver_profile_type?: string | null
          reply_to_id?: string | null
          sender_id: string
          sender_profile_type?: string | null
          subject: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          mentor_id?: string
          message?: string
          receiver_profile_type?: string | null
          reply_to_id?: string | null
          sender_id?: string
          sender_profile_type?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_contact_messages_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_contact_messages_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_contact_messages_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_contact_messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "mentor_contact_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_contact_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_contact_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_contact_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_match_scores: {
        Row: {
          algorithm_version: Database["public"]["Enums"]["match_algorithm_version"]
          availability_score: number | null
          communication_score: number | null
          created_at: string | null
          dei_score: number | null
          expertise_score: number | null
          id: string
          learning_score: number | null
          mentor_id: string
          overall_score: number
          personality_score: number | null
          score_factors: Json | null
          soft_skills_score: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          algorithm_version?: Database["public"]["Enums"]["match_algorithm_version"]
          availability_score?: number | null
          communication_score?: number | null
          created_at?: string | null
          dei_score?: number | null
          expertise_score?: number | null
          id?: string
          learning_score?: number | null
          mentor_id: string
          overall_score: number
          personality_score?: number | null
          score_factors?: Json | null
          soft_skills_score?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          algorithm_version?: Database["public"]["Enums"]["match_algorithm_version"]
          availability_score?: number | null
          communication_score?: number | null
          created_at?: string | null
          dei_score?: number | null
          expertise_score?: number | null
          id?: string
          learning_score?: number | null
          mentor_id?: string
          overall_score?: number
          personality_score?: number | null
          score_factors?: Json | null
          soft_skills_score?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      mentor_matches: {
        Row: {
          created_at: string
          finder_id: string
          id: string
          match_date: string
          mentor_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          finder_id: string
          id?: string
          match_date?: string
          mentor_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          finder_id?: string
          id?: string
          match_date?: string
          mentor_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      mentor_profile_views: {
        Row: {
          created_at: string
          id: string
          mentor_id: string
          viewed_at: string
          viewed_on: string
          viewer_key: string
          viewer_profile_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          mentor_id: string
          viewed_at?: string
          viewed_on?: string
          viewer_key: string
          viewer_profile_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          mentor_id?: string
          viewed_at?: string
          viewed_on?: string
          viewer_key?: string
          viewer_profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mentor_profile_views_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_profile_views_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_profile_views_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_profile_views_viewer_profile_id_fkey"
            columns: ["viewer_profile_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_profile_views_viewer_profile_id_fkey"
            columns: ["viewer_profile_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_profile_views_viewer_profile_id_fkey"
            columns: ["viewer_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_referrals: {
        Row: {
          attribution_window_days: number | null
          conversion_type: string | null
          conversion_value_cents: number | null
          converted_at: string | null
          id: string
          invite_code: string | null
          invited_at: string | null
          invited_user_id: string | null
          invited_via_circle_id: string | null
          inviting_mentor_id: string
          status: string | null
        }
        Insert: {
          attribution_window_days?: number | null
          conversion_type?: string | null
          conversion_value_cents?: number | null
          converted_at?: string | null
          id?: string
          invite_code?: string | null
          invited_at?: string | null
          invited_user_id?: string | null
          invited_via_circle_id?: string | null
          inviting_mentor_id: string
          status?: string | null
        }
        Update: {
          attribution_window_days?: number | null
          conversion_type?: string | null
          conversion_value_cents?: number | null
          converted_at?: string | null
          id?: string
          invite_code?: string | null
          invited_at?: string | null
          invited_user_id?: string | null
          invited_via_circle_id?: string | null
          inviting_mentor_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mentor_referrals_invited_via_circle_id_fkey"
            columns: ["invited_via_circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_referrals_inviting_mentor_id_fkey"
            columns: ["inviting_mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_referrals_inviting_mentor_id_fkey"
            columns: ["inviting_mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_referrals_inviting_mentor_id_fkey"
            columns: ["inviting_mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_swipes: {
        Row: {
          created_at: string
          id: string
          mentor_id: string
          swipe_direction: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          mentor_id: string
          swipe_direction: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mentor_id?: string
          swipe_direction?: string
          user_id?: string
        }
        Relationships: []
      }
      mentor_testimonials: {
        Row: {
          author_id: string | null
          author_name: string
          created_at: string
          id: string
          is_approved: boolean
          is_featured: boolean
          mentor_id: string
          rating: number
          text: string
          title: string | null
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          author_name: string
          created_at?: string
          id?: string
          is_approved?: boolean
          is_featured?: boolean
          mentor_id: string
          rating?: number
          text: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          author_name?: string
          created_at?: string
          id?: string
          is_approved?: boolean
          is_featured?: boolean
          mentor_id?: string
          rating?: number
          text?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mentor_testimonials_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_testimonials_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_testimonials_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mentor_testimonials_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_testimonials_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_testimonials_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_verification_requests: {
        Row: {
          achievements: string | null
          admin_notes: string | null
          ai_review_completed_at: string | null
          ai_review_result: Json | null
          application_score: number | null
          auto_approved: boolean | null
          availability: string | null
          avatar_display_size: number | null
          banner_image: string | null
          bio: string
          certifications: string | null
          communication_window: string | null
          company: string | null
          created_at: string
          email: string
          expertise_areas: string[] | null
          facebook_url: string | null
          first_session_expectations: string[] | null
          fit_best_for: string[] | null
          fit_not_ideal_for: string[] | null
          formats_available: string[] | null
          framework_description: string | null
          framework_pillars: Json | null
          framework_title: string | null
          full_name: string
          gender: string | null
          hold_space_text: string | null
          id: string
          instagram_url: string | null
          intention_statement: string | null
          job_title: string | null
          linkedin_url: string | null
          linkedin_verified: boolean | null
          mentored_count: number | null
          mentorship_approach: string | null
          messaging_between_sessions: boolean | null
          portfolio_url: string | null
          professional_experience: string | null
          rejection_reason: string | null
          requires_manual_review: boolean | null
          response_time: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          score_breakdown: Json | null
          services: Json | null
          status: string
          style_tags: string[] | null
          submitted_at: string
          testimonials: Json | null
          time_zone: string | null
          updated_at: string
          user_id: string
          video_intro_url: string | null
          who_i_work_with: string | null
          why_mentor: string
          working_agreement: string[] | null
          years_of_experience: number | null
          youtube_url: string | null
        }
        Insert: {
          achievements?: string | null
          admin_notes?: string | null
          ai_review_completed_at?: string | null
          ai_review_result?: Json | null
          application_score?: number | null
          auto_approved?: boolean | null
          availability?: string | null
          avatar_display_size?: number | null
          banner_image?: string | null
          bio: string
          certifications?: string | null
          communication_window?: string | null
          company?: string | null
          created_at?: string
          email: string
          expertise_areas?: string[] | null
          facebook_url?: string | null
          first_session_expectations?: string[] | null
          fit_best_for?: string[] | null
          fit_not_ideal_for?: string[] | null
          formats_available?: string[] | null
          framework_description?: string | null
          framework_pillars?: Json | null
          framework_title?: string | null
          full_name: string
          gender?: string | null
          hold_space_text?: string | null
          id?: string
          instagram_url?: string | null
          intention_statement?: string | null
          job_title?: string | null
          linkedin_url?: string | null
          linkedin_verified?: boolean | null
          mentored_count?: number | null
          mentorship_approach?: string | null
          messaging_between_sessions?: boolean | null
          portfolio_url?: string | null
          professional_experience?: string | null
          rejection_reason?: string | null
          requires_manual_review?: boolean | null
          response_time?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score_breakdown?: Json | null
          services?: Json | null
          status?: string
          style_tags?: string[] | null
          submitted_at?: string
          testimonials?: Json | null
          time_zone?: string | null
          updated_at?: string
          user_id: string
          video_intro_url?: string | null
          who_i_work_with?: string | null
          why_mentor: string
          working_agreement?: string[] | null
          years_of_experience?: number | null
          youtube_url?: string | null
        }
        Update: {
          achievements?: string | null
          admin_notes?: string | null
          ai_review_completed_at?: string | null
          ai_review_result?: Json | null
          application_score?: number | null
          auto_approved?: boolean | null
          availability?: string | null
          avatar_display_size?: number | null
          banner_image?: string | null
          bio?: string
          certifications?: string | null
          communication_window?: string | null
          company?: string | null
          created_at?: string
          email?: string
          expertise_areas?: string[] | null
          facebook_url?: string | null
          first_session_expectations?: string[] | null
          fit_best_for?: string[] | null
          fit_not_ideal_for?: string[] | null
          formats_available?: string[] | null
          framework_description?: string | null
          framework_pillars?: Json | null
          framework_title?: string | null
          full_name?: string
          gender?: string | null
          hold_space_text?: string | null
          id?: string
          instagram_url?: string | null
          intention_statement?: string | null
          job_title?: string | null
          linkedin_url?: string | null
          linkedin_verified?: boolean | null
          mentored_count?: number | null
          mentorship_approach?: string | null
          messaging_between_sessions?: boolean | null
          portfolio_url?: string | null
          professional_experience?: string | null
          rejection_reason?: string | null
          requires_manual_review?: boolean | null
          response_time?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          score_breakdown?: Json | null
          services?: Json | null
          status?: string
          style_tags?: string[] | null
          submitted_at?: string
          testimonials?: Json | null
          time_zone?: string | null
          updated_at?: string
          user_id?: string
          video_intro_url?: string | null
          who_i_work_with?: string | null
          why_mentor?: string
          working_agreement?: string[] | null
          years_of_experience?: number | null
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mentor_verification_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_verification_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_verification_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentor_website_content: {
        Row: {
          about_me: string | null
          banner_image: string | null
          created_at: string | null
          expertise_areas: string[] | null
          facebook_url: string | null
          framework_description: string | null
          framework_pillars: Json | null
          framework_title: string | null
          id: string
          instagram_url: string | null
          intention_statement: string | null
          intro_video_thumbnail: string | null
          intro_video_url: string | null
          linkedin_url: string | null
          mentor_id: string
          services: Json | null
          testimonials: Json | null
          updated_at: string | null
          what_to_expect: string | null
          who_i_work_with: string | null
          youtube_url: string | null
        }
        Insert: {
          about_me?: string | null
          banner_image?: string | null
          created_at?: string | null
          expertise_areas?: string[] | null
          facebook_url?: string | null
          framework_description?: string | null
          framework_pillars?: Json | null
          framework_title?: string | null
          id?: string
          instagram_url?: string | null
          intention_statement?: string | null
          intro_video_thumbnail?: string | null
          intro_video_url?: string | null
          linkedin_url?: string | null
          mentor_id: string
          services?: Json | null
          testimonials?: Json | null
          updated_at?: string | null
          what_to_expect?: string | null
          who_i_work_with?: string | null
          youtube_url?: string | null
        }
        Update: {
          about_me?: string | null
          banner_image?: string | null
          created_at?: string | null
          expertise_areas?: string[] | null
          facebook_url?: string | null
          framework_description?: string | null
          framework_pillars?: Json | null
          framework_title?: string | null
          id?: string
          instagram_url?: string | null
          intention_statement?: string | null
          intro_video_thumbnail?: string | null
          intro_video_url?: string | null
          linkedin_url?: string | null
          mentor_id?: string
          services?: Json | null
          testimonials?: Json | null
          updated_at?: string | null
          what_to_expect?: string | null
          who_i_work_with?: string | null
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mentor_website_content_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: true
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "mentor_website_content_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: true
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "mentor_website_content_mentor_id_fkey"
            columns: ["mentor_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mentorship_groups: {
        Row: {
          created_at: string
          created_by: string
          current_members: number
          description: string | null
          end_date: string | null
          focus_area: string
          group_type: string
          id: string
          is_private: boolean
          max_members: number | null
          meeting_schedule: string | null
          name: string
          requires_approval: boolean
          start_date: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by: string
          current_members?: number
          description?: string | null
          end_date?: string | null
          focus_area: string
          group_type: string
          id?: string
          is_private?: boolean
          max_members?: number | null
          meeting_schedule?: string | null
          name: string
          requires_approval?: boolean
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          current_members?: number
          description?: string | null
          end_date?: string | null
          focus_area?: string
          group_type?: string
          id?: string
          is_private?: boolean
          max_members?: number | null
          meeting_schedule?: string | null
          name?: string
          requires_approval?: boolean
          start_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      mentorship_sessions: {
        Row: {
          agenda: string | null
          created_at: string
          duration_minutes: number
          id: string
          meeting_link: string | null
          mentee_id: string
          mentor_id: string
          notes: string | null
          scheduled_at: string
          session_type: string
          status: string
          updated_at: string
        }
        Insert: {
          agenda?: string | null
          created_at?: string
          duration_minutes?: number
          id?: string
          meeting_link?: string | null
          mentee_id: string
          mentor_id: string
          notes?: string | null
          scheduled_at: string
          session_type?: string
          status?: string
          updated_at?: string
        }
        Update: {
          agenda?: string | null
          created_at?: string
          duration_minutes?: number
          id?: string
          meeting_link?: string | null
          mentee_id?: string
          mentor_id?: string
          notes?: string | null
          scheduled_at?: string
          session_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      news_categories: {
        Row: {
          color: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_default: boolean | null
          name: string
          slug: string
          updated_at: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      news_posts: {
        Row: {
          author_id: string | null
          body: string
          created_at: string
          date: string
          edit_status: string | null
          featured_image: string | null
          id: string
          is_published: boolean
          last_edited_at: string | null
          last_edited_by: string | null
          slug: string
          summary: string | null
          tags: string[] | null
          title: string
          type: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          body: string
          created_at?: string
          date?: string
          edit_status?: string | null
          featured_image?: string | null
          id?: string
          is_published?: boolean
          last_edited_at?: string | null
          last_edited_by?: string | null
          slug: string
          summary?: string | null
          tags?: string[] | null
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: string
          created_at?: string
          date?: string
          edit_status?: string | null
          featured_image?: string | null
          id?: string
          is_published?: boolean
          last_edited_at?: string | null
          last_edited_by?: string | null
          slug?: string
          summary?: string | null
          tags?: string[] | null
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "news_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "news_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "news_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          community_updates: boolean | null
          created_at: string
          email_notifications: boolean | null
          id: string
          marketing_emails: boolean | null
          mentor_match_alerts: boolean | null
          push_notifications: boolean | null
          session_reminders: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          community_updates?: boolean | null
          created_at?: string
          email_notifications?: boolean | null
          id?: string
          marketing_emails?: boolean | null
          mentor_match_alerts?: boolean | null
          push_notifications?: boolean | null
          session_reminders?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          community_updates?: boolean | null
          created_at?: string
          email_notifications?: boolean | null
          id?: string
          marketing_emails?: boolean | null
          mentor_match_alerts?: boolean | null
          push_notifications?: boolean | null
          session_reminders?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payout_notifications: {
        Row: {
          affiliate_user_id: string
          created_at: string | null
          dashboard_shown: boolean | null
          email_sent: boolean | null
          id: string
          notification_data: Json | null
          notification_type: string
          payout_request_id: string | null
          sent_at: string | null
        }
        Insert: {
          affiliate_user_id: string
          created_at?: string | null
          dashboard_shown?: boolean | null
          email_sent?: boolean | null
          id?: string
          notification_data?: Json | null
          notification_type: string
          payout_request_id?: string | null
          sent_at?: string | null
        }
        Update: {
          affiliate_user_id?: string
          created_at?: string | null
          dashboard_shown?: boolean | null
          email_sent?: boolean | null
          id?: string
          notification_data?: Json | null
          notification_type?: string
          payout_request_id?: string | null
          sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payout_notifications_affiliate_user_id_fkey"
            columns: ["affiliate_user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "payout_notifications_affiliate_user_id_fkey"
            columns: ["affiliate_user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "payout_notifications_affiliate_user_id_fkey"
            columns: ["affiliate_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payout_notifications_payout_request_id_fkey"
            columns: ["payout_request_id"]
            isOneToOne: false
            referencedRelation: "affiliate_payout_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_images: {
        Row: {
          admin_notes: string | null
          id: string
          image_path: string | null
          image_url: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
          upload_context: string | null
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          id?: string
          image_path?: string | null
          image_url: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          upload_context?: string | null
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          id?: string
          image_path?: string | null
          image_url?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          upload_context?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_pending_images_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "fk_pending_images_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "fk_pending_images_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_links: {
        Row: {
          admin_notes: string | null
          id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          submitted_at: string
          user_id: string
          website_url: string
        }
        Insert: {
          admin_notes?: string | null
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          user_id: string
          website_url: string
        }
        Update: {
          admin_notes?: string | null
          id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          submitted_at?: string
          user_id?: string
          website_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_pending_links_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "fk_pending_links_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "fk_pending_links_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_limits: {
        Row: {
          ai_level: Database["public"]["Enums"]["circle_ai_level"]
          allow_member_images: boolean
          allow_member_posts: boolean
          allow_native_video: boolean
          billing_period: string
          circle_mode: Database["public"]["Enums"]["circle_mode"]
          created_at: string | null
          description: string | null
          features: Json | null
          id: string
          max_ai_calls_per_day: number
          max_ai_calls_per_user: number
          max_circles_per_mentor: number
          max_image_size_mb: number
          max_members_per_circle: number
          message_rate_limit_per_minute: number
          notification_policy: string
          plan_id: string
          plan_name: string
          price_cents: number
          updated_at: string | null
        }
        Insert: {
          ai_level?: Database["public"]["Enums"]["circle_ai_level"]
          allow_member_images?: boolean
          allow_member_posts?: boolean
          allow_native_video?: boolean
          billing_period?: string
          circle_mode?: Database["public"]["Enums"]["circle_mode"]
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          max_ai_calls_per_day?: number
          max_ai_calls_per_user?: number
          max_circles_per_mentor?: number
          max_image_size_mb?: number
          max_members_per_circle?: number
          message_rate_limit_per_minute?: number
          notification_policy?: string
          plan_id: string
          plan_name: string
          price_cents?: number
          updated_at?: string | null
        }
        Update: {
          ai_level?: Database["public"]["Enums"]["circle_ai_level"]
          allow_member_images?: boolean
          allow_member_posts?: boolean
          allow_native_video?: boolean
          billing_period?: string
          circle_mode?: Database["public"]["Enums"]["circle_mode"]
          created_at?: string | null
          description?: string | null
          features?: Json | null
          id?: string
          max_ai_calls_per_day?: number
          max_ai_calls_per_user?: number
          max_circles_per_mentor?: number
          max_image_size_mb?: number
          max_members_per_circle?: number
          message_rate_limit_per_minute?: number
          notification_policy?: string
          plan_id?: string
          plan_name?: string
          price_cents?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      platform_error_logs: {
        Row: {
          component_stack: string | null
          created_at: string
          error_message: string
          error_stack: string | null
          error_type: string
          id: string
          metadata: Json | null
          page_url: string | null
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          component_stack?: string | null
          created_at?: string
          error_message: string
          error_stack?: string | null
          error_type?: string
          id?: string
          metadata?: Json | null
          page_url?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          component_stack?: string | null
          created_at?: string
          error_message?: string
          error_stack?: string | null
          error_type?: string
          id?: string
          metadata?: Json | null
          page_url?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      platform_heartbeats: {
        Row: {
          checked_at: string
          health_checks: Json
          id: string
          metrics: Json | null
          overall_status: string
        }
        Insert: {
          checked_at?: string
          health_checks?: Json
          id?: string
          metrics?: Json | null
          overall_status?: string
        }
        Update: {
          checked_at?: string
          health_checks?: Json
          id?: string
          metrics?: Json | null
          overall_status?: string
        }
        Relationships: []
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string | null
          reply_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id?: string | null
          reply_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string | null
          reply_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_reply_id_fkey"
            columns: ["reply_id"]
            isOneToOne: false
            referencedRelation: "post_replies"
            referencedColumns: ["id"]
          },
        ]
      }
      post_replies: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          is_solution: boolean
          like_count: number
          parent_reply_id: string | null
          post_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          is_solution?: boolean
          like_count?: number
          parent_reply_id?: string | null
          post_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          is_solution?: boolean
          like_count?: number
          parent_reply_id?: string | null
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_replies_parent_reply_id_fkey"
            columns: ["parent_reply_id"]
            isOneToOne: false
            referencedRelation: "post_replies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_replies_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "forum_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      product_sales: {
        Row: {
          buyer_id: string
          created_at: string
          id: string
          mentor_id: string
          mentor_payout_cents: number
          payout_status: string
          platform_commission_cents: number
          product_id: string
          sale_amount_cents: number
          stripe_payment_intent_id: string | null
          stripe_transfer_id: string | null
        }
        Insert: {
          buyer_id: string
          created_at?: string
          id?: string
          mentor_id: string
          mentor_payout_cents: number
          payout_status?: string
          platform_commission_cents: number
          product_id: string
          sale_amount_cents: number
          stripe_payment_intent_id?: string | null
          stripe_transfer_id?: string | null
        }
        Update: {
          buyer_id?: string
          created_at?: string
          id?: string
          mentor_id?: string
          mentor_payout_cents?: number
          payout_status?: string
          platform_commission_cents?: number
          product_id?: string
          sale_amount_cents?: number
          stripe_payment_intent_id?: string | null
          stripe_transfer_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "digital_products"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_reports: {
        Row: {
          admin_notes: string | null
          created_at: string
          details: string | null
          id: string
          reason: string
          reported_profile_id: string
          reporter_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reported_profile_id: string
          reporter_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reported_profile_id?: string
          reporter_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_reports_reported_profile_id_fkey"
            columns: ["reported_profile_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "profile_reports_reported_profile_id_fkey"
            columns: ["reported_profile_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "profile_reports_reported_profile_id_fkey"
            columns: ["reported_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_tags: {
        Row: {
          confidence: number | null
          created_at: string | null
          id: string
          is_user_selected: boolean | null
          profile_id: string
          tag_id: string
        }
        Insert: {
          confidence?: number | null
          created_at?: string | null
          id?: string
          is_user_selected?: boolean | null
          profile_id: string
          tag_id: string
        }
        Update: {
          confidence?: number | null
          created_at?: string | null
          id?: string
          is_user_selected?: boolean | null
          profile_id?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_tags_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "profile_tags_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "profile_tags_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profile_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "smart_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_deleted_at: string | null
          account_status: string
          account_type: string
          activation_date: string | null
          approved_website_url: string | null
          availability_status: string | null
          avatar_url: string | null
          bio: string | null
          can_monetize_circles: boolean | null
          can_receive_circle_notifications: boolean | null
          can_receive_marketing: boolean | null
          can_receive_product_updates: boolean | null
          can_test_onboarding: boolean | null
          circle_emojis: string[] | null
          circle_pro_until: string | null
          city: string | null
          company: string | null
          country: string | null
          created_at: string
          date_of_birth: string | null
          email: string | null
          email_notifications_enabled: boolean | null
          founding_member_number: number | null
          founding_member_wave: number | null
          full_name: string | null
          gender: string | null
          handle: string | null
          has_completed_onboarding: boolean | null
          has_configured_finder_profile: boolean | null
          has_custom_handle_access: boolean | null
          has_logged_in_before: boolean | null
          has_website_access: boolean | null
          id: string
          identity_verification_method: string | null
          identity_verified: boolean | null
          identity_verified_at: string | null
          interested_in_founding_membership: boolean | null
          is_admin: boolean | null
          is_founding_member: boolean | null
          is_founding_member_presignup: boolean | null
          is_honorary: boolean
          is_mentor: boolean | null
          is_on_sabbatical: boolean | null
          is_pap_affiliate: boolean | null
          job_title: string | null
          language: string | null
          linkedin_url: string | null
          membership_id: string | null
          membership_type: string | null
          mentor_avatar_url: string | null
          mentor_rating: number | null
          mentor_verification_status: string | null
          pap_affiliate_id: string | null
          pap_refid: string | null
          phone: string | null
          points_last_updated_at: string | null
          preferred_languages: string[] | null
          referral_code: string | null
          referral_earnings_cents: number | null
          response_time: string | null
          sabbatical_message: string | null
          state: string | null
          storage_limit_bytes: number | null
          storage_used_bytes: number | null
          stripe_connect_account_id: string | null
          stripe_connect_charges_enabled: boolean | null
          stripe_connect_onboarding_complete: boolean | null
          stripe_connect_payouts_enabled: boolean | null
          subscription_current_period_end: string | null
          subscription_plan:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          subscription_started_at: string | null
          subscription_stripe_id: string | null
          time_zone: string | null
          total_mentees: number | null
          transaction_fee_percentage: number | null
          updated_at: string
          verified_at: string | null
          website_status: string | null
          world_improvement_points: number | null
        }
        Insert: {
          account_deleted_at?: string | null
          account_status?: string
          account_type?: string
          activation_date?: string | null
          approved_website_url?: string | null
          availability_status?: string | null
          avatar_url?: string | null
          bio?: string | null
          can_monetize_circles?: boolean | null
          can_receive_circle_notifications?: boolean | null
          can_receive_marketing?: boolean | null
          can_receive_product_updates?: boolean | null
          can_test_onboarding?: boolean | null
          circle_emojis?: string[] | null
          circle_pro_until?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          email_notifications_enabled?: boolean | null
          founding_member_number?: number | null
          founding_member_wave?: number | null
          full_name?: string | null
          gender?: string | null
          handle?: string | null
          has_completed_onboarding?: boolean | null
          has_configured_finder_profile?: boolean | null
          has_custom_handle_access?: boolean | null
          has_logged_in_before?: boolean | null
          has_website_access?: boolean | null
          id: string
          identity_verification_method?: string | null
          identity_verified?: boolean | null
          identity_verified_at?: string | null
          interested_in_founding_membership?: boolean | null
          is_admin?: boolean | null
          is_founding_member?: boolean | null
          is_founding_member_presignup?: boolean | null
          is_honorary?: boolean
          is_mentor?: boolean | null
          is_on_sabbatical?: boolean | null
          is_pap_affiliate?: boolean | null
          job_title?: string | null
          language?: string | null
          linkedin_url?: string | null
          membership_id?: string | null
          membership_type?: string | null
          mentor_avatar_url?: string | null
          mentor_rating?: number | null
          mentor_verification_status?: string | null
          pap_affiliate_id?: string | null
          pap_refid?: string | null
          phone?: string | null
          points_last_updated_at?: string | null
          preferred_languages?: string[] | null
          referral_code?: string | null
          referral_earnings_cents?: number | null
          response_time?: string | null
          sabbatical_message?: string | null
          state?: string | null
          storage_limit_bytes?: number | null
          storage_used_bytes?: number | null
          stripe_connect_account_id?: string | null
          stripe_connect_charges_enabled?: boolean | null
          stripe_connect_onboarding_complete?: boolean | null
          stripe_connect_payouts_enabled?: boolean | null
          subscription_current_period_end?: string | null
          subscription_plan?:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          subscription_started_at?: string | null
          subscription_stripe_id?: string | null
          time_zone?: string | null
          total_mentees?: number | null
          transaction_fee_percentage?: number | null
          updated_at?: string
          verified_at?: string | null
          website_status?: string | null
          world_improvement_points?: number | null
        }
        Update: {
          account_deleted_at?: string | null
          account_status?: string
          account_type?: string
          activation_date?: string | null
          approved_website_url?: string | null
          availability_status?: string | null
          avatar_url?: string | null
          bio?: string | null
          can_monetize_circles?: boolean | null
          can_receive_circle_notifications?: boolean | null
          can_receive_marketing?: boolean | null
          can_receive_product_updates?: boolean | null
          can_test_onboarding?: boolean | null
          circle_emojis?: string[] | null
          circle_pro_until?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string | null
          email_notifications_enabled?: boolean | null
          founding_member_number?: number | null
          founding_member_wave?: number | null
          full_name?: string | null
          gender?: string | null
          handle?: string | null
          has_completed_onboarding?: boolean | null
          has_configured_finder_profile?: boolean | null
          has_custom_handle_access?: boolean | null
          has_logged_in_before?: boolean | null
          has_website_access?: boolean | null
          id?: string
          identity_verification_method?: string | null
          identity_verified?: boolean | null
          identity_verified_at?: string | null
          interested_in_founding_membership?: boolean | null
          is_admin?: boolean | null
          is_founding_member?: boolean | null
          is_founding_member_presignup?: boolean | null
          is_honorary?: boolean
          is_mentor?: boolean | null
          is_on_sabbatical?: boolean | null
          is_pap_affiliate?: boolean | null
          job_title?: string | null
          language?: string | null
          linkedin_url?: string | null
          membership_id?: string | null
          membership_type?: string | null
          mentor_avatar_url?: string | null
          mentor_rating?: number | null
          mentor_verification_status?: string | null
          pap_affiliate_id?: string | null
          pap_refid?: string | null
          phone?: string | null
          points_last_updated_at?: string | null
          preferred_languages?: string[] | null
          referral_code?: string | null
          referral_earnings_cents?: number | null
          response_time?: string | null
          sabbatical_message?: string | null
          state?: string | null
          storage_limit_bytes?: number | null
          storage_used_bytes?: number | null
          stripe_connect_account_id?: string | null
          stripe_connect_charges_enabled?: boolean | null
          stripe_connect_onboarding_complete?: boolean | null
          stripe_connect_payouts_enabled?: boolean | null
          subscription_current_period_end?: string | null
          subscription_plan?:
            | Database["public"]["Enums"]["subscription_plan"]
            | null
          subscription_started_at?: string | null
          subscription_stripe_id?: string | null
          time_zone?: string | null
          total_mentees?: number | null
          transaction_fee_percentage?: number | null
          updated_at?: string
          verified_at?: string | null
          website_status?: string | null
          world_improvement_points?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      resource_library: {
        Row: {
          category: string
          content_type: string
          created_at: string
          created_by: string
          description: string | null
          difficulty_level: string | null
          estimated_time: number | null
          file_path: string | null
          id: string
          is_featured: boolean
          is_premium: boolean
          like_count: number
          tags: string[] | null
          title: string
          updated_at: string
          url: string | null
          view_count: number
        }
        Insert: {
          category: string
          content_type: string
          created_at?: string
          created_by: string
          description?: string | null
          difficulty_level?: string | null
          estimated_time?: number | null
          file_path?: string | null
          id?: string
          is_featured?: boolean
          is_premium?: boolean
          like_count?: number
          tags?: string[] | null
          title: string
          updated_at?: string
          url?: string | null
          view_count?: number
        }
        Update: {
          category?: string
          content_type?: string
          created_at?: string
          created_by?: string
          description?: string | null
          difficulty_level?: string | null
          estimated_time?: number | null
          file_path?: string | null
          id?: string
          is_featured?: boolean
          is_premium?: boolean
          like_count?: number
          tags?: string[] | null
          title?: string
          updated_at?: string
          url?: string | null
          view_count?: number
        }
        Relationships: []
      }
      revenue_splits: {
        Row: {
          circle_id: string | null
          council_pct: number | null
          created_at: string | null
          guide_pct: number | null
          id: string
          month: string
          paid_at: string | null
          platform_pct: number | null
          total_revenue_cents: number | null
        }
        Insert: {
          circle_id?: string | null
          council_pct?: number | null
          created_at?: string | null
          guide_pct?: number | null
          id?: string
          month: string
          paid_at?: string | null
          platform_pct?: number | null
          total_revenue_cents?: number | null
        }
        Update: {
          circle_id?: string | null
          council_pct?: number | null
          created_at?: string | null
          guide_pct?: number | null
          id?: string
          month?: string
          paid_at?: string | null
          platform_pct?: number | null
          total_revenue_cents?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "revenue_splits_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      sample_circles: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          estimated_launch_date: string | null
          id: string
          is_active: boolean | null
          mentor_name: string | null
          name: string
          preview_image_url: string | null
          sample_content: string | null
          tags: string[] | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          estimated_launch_date?: string | null
          id?: string
          is_active?: boolean | null
          mentor_name?: string | null
          name: string
          preview_image_url?: string | null
          sample_content?: string | null
          tags?: string[] | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          estimated_launch_date?: string | null
          id?: string
          is_active?: boolean | null
          mentor_name?: string | null
          name?: string
          preview_image_url?: string | null
          sample_content?: string | null
          tags?: string[] | null
        }
        Relationships: []
      }
      semantic_clusters: {
        Row: {
          centroid_embedding: Json | null
          created_at: string | null
          description: string | null
          id: string
          name: string
        }
        Insert: {
          centroid_embedding?: Json | null
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
        }
        Update: {
          centroid_embedding?: Json | null
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      session_feedback: {
        Row: {
          areas_of_improvement: string[] | null
          created_at: string
          feedback_categories: Json | null
          feedback_text: string | null
          highlights: string[] | null
          id: string
          rating: number
          reviewer_id: string
          session_id: string
          would_recommend: boolean | null
        }
        Insert: {
          areas_of_improvement?: string[] | null
          created_at?: string
          feedback_categories?: Json | null
          feedback_text?: string | null
          highlights?: string[] | null
          id?: string
          rating: number
          reviewer_id: string
          session_id: string
          would_recommend?: boolean | null
        }
        Update: {
          areas_of_improvement?: string[] | null
          created_at?: string
          feedback_categories?: Json | null
          feedback_text?: string | null
          highlights?: string[] | null
          id?: string
          rating?: number
          reviewer_id?: string
          session_id?: string
          would_recommend?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "session_feedback_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "mentorship_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      session_goals: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          mentor_id: string
          milestones: Json | null
          priority: string
          progress_percentage: number
          status: string
          target_date: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id?: string
          mentor_id: string
          milestones?: Json | null
          priority?: string
          progress_percentage?: number
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          mentor_id?: string
          milestones?: Json | null
          priority?: string
          progress_percentage?: number
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      smart_categories: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          parent_id: string | null
          updated_at: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          parent_id?: string | null
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          parent_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "smart_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_tags: {
        Row: {
          category_id: string | null
          created_at: string | null
          description: string | null
          id: string
          is_verified: boolean | null
          name: string
          normalized_name: string
          updated_at: string | null
          usage_count: number | null
        }
        Insert: {
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_verified?: boolean | null
          name: string
          normalized_name: string
          updated_at?: string | null
          usage_count?: number | null
        }
        Update: {
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_verified?: boolean | null
          name?: string
          normalized_name?: string
          updated_at?: string | null
          usage_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_tags_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "smart_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      storage_tiers: {
        Row: {
          created_at: string
          id: string
          is_active: boolean | null
          monthly_price_cents: number
          name: string
          sort_order: number | null
          storage_bytes: number
          stripe_price_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          monthly_price_cents: number
          name: string
          sort_order?: number | null
          storage_bytes: number
          stripe_price_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean | null
          monthly_price_cents?: number
          name?: string
          sort_order?: number | null
          storage_bytes?: number
          stripe_price_id?: string | null
        }
        Relationships: []
      }
      storage_usage: {
        Row: {
          circle_id: string | null
          created_at: string | null
          file_count: number | null
          id: string
          last_calculated_at: string | null
          total_bytes: number | null
        }
        Insert: {
          circle_id?: string | null
          created_at?: string | null
          file_count?: number | null
          id?: string
          last_calculated_at?: string | null
          total_bytes?: number | null
        }
        Update: {
          circle_id?: string | null
          created_at?: string | null
          file_count?: number | null
          id?: string
          last_calculated_at?: string | null
          total_bytes?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "storage_usage_circle_id_fkey"
            columns: ["circle_id"]
            isOneToOne: false
            referencedRelation: "circles"
            referencedColumns: ["id"]
          },
        ]
      }
      support_responses: {
        Row: {
          created_at: string | null
          id: string
          is_staff_response: boolean
          message: string
          responder_id: string | null
          ticket_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_staff_response?: boolean
          message: string
          responder_id?: string | null
          ticket_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_staff_response?: boolean
          message?: string
          responder_id?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_responses_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          created_at: string | null
          description: string
          id: string
          metadata: Json | null
          priority: string | null
          resolved_at: string | null
          screenshot_urls: string[] | null
          status: string
          ticket_type: string
          title: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          metadata?: Json | null
          priority?: string | null
          resolved_at?: string | null
          screenshot_urls?: string[] | null
          status?: string
          ticket_type: string
          title: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          metadata?: Json | null
          priority?: string | null
          resolved_at?: string | null
          screenshot_urls?: string[] | null
          status?: string
          ticket_type?: string
          title?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      tag_relationships: {
        Row: {
          created_at: string | null
          id: string
          related_tag_id: string
          relationship_type: string
          strength: number | null
          tag_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          related_tag_id: string
          relationship_type: string
          strength?: number | null
          tag_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          related_tag_id?: string
          relationship_type?: string
          strength?: number | null
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tag_relationships_related_tag_id_fkey"
            columns: ["related_tag_id"]
            isOneToOne: false
            referencedRelation: "smart_tags"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tag_relationships_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "smart_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          added_by: string
          created_at: string
          id: string
          is_hidden: boolean
          permissions: Json
          role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          added_by: string
          created_at?: string
          id?: string
          is_hidden?: boolean
          permissions?: Json
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          added_by?: string
          created_at?: string
          id?: string
          is_hidden?: boolean
          permissions?: Json
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "team_members_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "team_members_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "team_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_actions: {
        Row: {
          action_type: string
          admin_user_id: string
          created_at: string
          id: string
          notes: string | null
          reason: string | null
          target_user_id: string
        }
        Insert: {
          action_type: string
          admin_user_id: string
          created_at?: string
          id?: string
          notes?: string | null
          reason?: string | null
          target_user_id: string
        }
        Update: {
          action_type?: string
          admin_user_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          reason?: string | null
          target_user_id?: string
        }
        Relationships: []
      }
      user_active_time: {
        Row: {
          active_date: string
          active_minutes: number
          id: string
          points_awarded: number
          updated_at: string
          user_id: string
        }
        Insert: {
          active_date?: string
          active_minutes?: number
          id?: string
          points_awarded?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          active_date?: string
          active_minutes?: number
          id?: string
          points_awarded?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_availability_preferences: {
        Row: {
          created_at: string | null
          flexibility_level: number
          id: string
          preferred_days: string[]
          preferred_times: string[]
          session_duration: number
          session_frequency: string
          timezone: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          flexibility_level: number
          id?: string
          preferred_days: string[]
          preferred_times: string[]
          session_duration?: number
          session_frequency: string
          timezone: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          flexibility_level?: number
          id?: string
          preferred_days?: string[]
          preferred_times?: string[]
          session_duration?: number
          session_frequency?: string
          timezone?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_communication_styles: {
        Row: {
          created_at: string | null
          id: string
          primary_style: Database["public"]["Enums"]["communication_style"]
          secondary_style:
            | Database["public"]["Enums"]["communication_style"]
            | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          primary_style: Database["public"]["Enums"]["communication_style"]
          secondary_style?:
            | Database["public"]["Enums"]["communication_style"]
            | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          primary_style?: Database["public"]["Enums"]["communication_style"]
          secondary_style?:
            | Database["public"]["Enums"]["communication_style"]
            | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_course_progress: {
        Row: {
          completed_at: string | null
          course_id: string
          created_at: string
          id: string
          last_accessed_at: string | null
          progress_percentage: number | null
          started_at: string | null
          status: string
          time_spent_minutes: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          course_id: string
          created_at?: string
          id?: string
          last_accessed_at?: string | null
          progress_percentage?: number | null
          started_at?: string | null
          status?: string
          time_spent_minutes?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          created_at?: string
          id?: string
          last_accessed_at?: string | null
          progress_percentage?: number | null
          started_at?: string | null
          status?: string
          time_spent_minutes?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_course_progress_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "academy_courses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_dei_preferences: {
        Row: {
          accessibility_needs: string | null
          created_at: string | null
          cultural_considerations: string | null
          id: string
          prefer_diverse_mentors: boolean | null
          preferred_mentor_backgrounds: string[] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          accessibility_needs?: string | null
          created_at?: string | null
          cultural_considerations?: string | null
          id?: string
          prefer_diverse_mentors?: boolean | null
          preferred_mentor_backgrounds?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          accessibility_needs?: string | null
          created_at?: string | null
          cultural_considerations?: string | null
          id?: string
          prefer_diverse_mentors?: boolean | null
          preferred_mentor_backgrounds?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_interests: {
        Row: {
          career_level: string | null
          created_at: string
          goals: string | null
          id: string
          industry: string | null
          interests: string[]
          preferences: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          career_level?: string | null
          created_at?: string
          goals?: string | null
          id?: string
          industry?: string | null
          interests?: string[]
          preferences?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          career_level?: string | null
          created_at?: string
          goals?: string | null
          id?: string
          industry?: string | null
          interests?: string[]
          preferences?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_learning_modalities: {
        Row: {
          created_at: string | null
          id: string
          modality: Database["public"]["Enums"]["learning_modality"]
          preference_strength: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          modality: Database["public"]["Enums"]["learning_modality"]
          preference_strength: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          modality?: Database["public"]["Enums"]["learning_modality"]
          preference_strength?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_notification_preferences: {
        Row: {
          created_at: string | null
          email_application_status: boolean | null
          email_meeting_reminders: boolean | null
          email_new_content: boolean | null
          email_new_questions: boolean | null
          email_payment_updates: boolean | null
          email_question_answered: boolean | null
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email_application_status?: boolean | null
          email_meeting_reminders?: boolean | null
          email_new_content?: boolean | null
          email_new_questions?: boolean | null
          email_payment_updates?: boolean | null
          email_question_answered?: boolean | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email_application_status?: boolean | null
          email_meeting_reminders?: boolean | null
          email_new_content?: boolean | null
          email_new_questions?: boolean | null
          email_payment_updates?: boolean | null
          email_question_answered?: boolean | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_notifications: {
        Row: {
          created_at: string
          data: Json | null
          id: string
          is_read: boolean | null
          message: string
          read_at: string | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json | null
          id?: string
          is_read?: boolean | null
          message: string
          read_at?: string | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json | null
          id?: string
          is_read?: boolean | null
          message?: string
          read_at?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      user_personality_assessments: {
        Row: {
          created_at: string | null
          id: string
          personality_type: Database["public"]["Enums"]["personality_type"]
          score: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          personality_type: Database["public"]["Enums"]["personality_type"]
          score: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          personality_type?: Database["public"]["Enums"]["personality_type"]
          score?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_point_activities: {
        Row: {
          activity_type: string
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          points_earned: number
          user_id: string
        }
        Insert: {
          activity_type: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          points_earned: number
          user_id: string
        }
        Update: {
          activity_type?: string
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          points_earned?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_point_activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_1"]
          },
          {
            foreignKeyName: "user_point_activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "potential_duplicate_members"
            referencedColumns: ["user_id_2"]
          },
          {
            foreignKeyName: "user_point_activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_soft_skills: {
        Row: {
          created_at: string | null
          id: string
          proficiency_level: number
          skill_name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          proficiency_level: number
          skill_name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          proficiency_level?: number
          skill_name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      affiliate_commission_breakdown: {
        Row: {
          affiliate_user_id: string | null
          commission_count: number | null
          commission_date: string | null
          email: string | null
          full_name: string | null
          month_start: string | null
          status: string | null
          total_cents: number | null
          week_start: string | null
        }
        Relationships: []
      }
      potential_duplicate_members: {
        Row: {
          email_1: string | null
          email_2: string | null
          match_reason: string | null
          name_1: string | null
          name_2: string | null
          user_id_1: string | null
          user_id_2: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_get_all_event_rsvps: {
        Args: never
        Returns: {
          additional_info: string | null
          created_at: string
          email: string
          event_id: string
          event_name: string | null
          full_name: string
          id: string
          phone: string | null
          specific_event_id: string | null
          status: string
          updated_at: string
          user_id: string | null
          zoom_link: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "event_rsvps"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      approve_from_waitlist: {
        Args: { approver_id: string; waitlist_email: string }
        Returns: string
      }
      award_world_improvement_points: {
        Args: {
          p_activity_type: string
          p_description?: string
          p_metadata?: Json
          p_points: number
          p_user_id: string
        }
        Returns: number
      }
      backup_all_knowledge_items: {
        Args: { p_backup_reason?: string }
        Returns: number
      }
      calculate_membership_commission: {
        Args: { membership_id_param: string; referrer_id_param: string }
        Returns: undefined
      }
      calculate_mentor_capacity: {
        Args: { p_mentor_id: string }
        Returns: {
          amount_cents: number
          capacity_units: number
          total_members: number
        }[]
      }
      can_post_in_circle: {
        Args: { p_circle_id: string; p_user_id: string }
        Returns: boolean
      }
      can_upload_images_in_circle: {
        Args: { p_circle_id: string; p_user_id: string }
        Returns: boolean
      }
      check_ai_usage_limit: {
        Args: { p_circle_id: string; p_usage_type: string; p_user_id: string }
        Returns: Json
      }
      complete_payout: {
        Args: {
          payout_id: string
          processed_by_id: string
          transaction_id: string
        }
        Returns: undefined
      }
      confirm_user_email: { Args: { user_email: string }; Returns: Json }
      create_payout_request: {
        Args: {
          p_affiliate_user_id: string
          p_amount_cents: number
          p_payout_details: Json
          p_payout_method: string
        }
        Returns: string
      }
      fail_payout: {
        Args: { failure_reason: string; payout_id: string }
        Returns: undefined
      }
      generate_random_handle: { Args: never; Returns: string }
      get_current_membership_pricing: {
        Args: never
        Returns: {
          is_golden_circle: boolean
          memberships_remaining: number
          price_cents: number
          tier_name: string
        }[]
      }
      get_global_improvement_stats: {
        Args: never
        Returns: {
          points_today: number
          top_activity_type: string
          total_contributors: number
          total_points: number
        }[]
      }
      get_pending_payouts: {
        Args: { batch_size?: number }
        Returns: {
          affiliate_email: string
          affiliate_user_id: string
          amount_cents: number
          payout_details: Json
          payout_id: string
          payout_method: string
        }[]
      }
      get_public_mentor_stats: {
        Args: { p_mentor_id: string }
        Returns: {
          impact_score: number
          profile_views: number
          rating: number
          response_rate: number
        }[]
      }
      has_active_membership: { Args: { _user_id: string }; Returns: boolean }
      has_council_permission: {
        Args: { p_circle_id: string; p_permission: string; p_user_id: string }
        Returns: boolean
      }
      has_mentor_application: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: { user_id?: string }; Returns: boolean }
      is_alpha_approved: { Args: { user_email: string }; Returns: boolean }
      is_circle_council_member: {
        Args: { p_circle_id: string; p_user_id: string }
        Returns: boolean
      }
      is_circle_guide: {
        Args: { _circle_id: string; _user_id: string }
        Returns: boolean
      }
      is_circle_member: {
        Args: { _circle_id: string; _user_id: string }
        Returns: boolean
      }
      is_circle_moderator: {
        Args: { _circle_id: string; _user_id: string }
        Returns: boolean
      }
      is_guide: { Args: { _user_id?: string }; Returns: boolean }
      is_thread_participant: {
        Args: { _reply_to_id: string; _user_id: string }
        Returns: boolean
      }
      is_user_suspended: { Args: { p_user_id: string }; Returns: boolean }
      make_user_admin_with_actor: {
        Args: { acting_admin_id: string; target_user_id: string }
        Returns: undefined
      }
      mark_payout_processing: {
        Args: { payout_id: string }
        Returns: undefined
      }
      permanently_delete_expired_circles: { Args: never; Returns: number }
      record_active_time: { Args: { p_minutes: number }; Returns: Json }
      restore_knowledge_backup: {
        Args: { p_backup_id: string }
        Returns: string
      }
      track_public_mentor_view: {
        Args: {
          p_mentor_id: string
          p_viewer_key?: string
          p_viewer_profile_id?: string
        }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "mentor" | "guide" | "council" | "member" | "user"
      circle_ai_level: "AI_BASIC" | "AI_ENHANCED" | "FULL_CIRCLEBRAIN"
      circle_mode: "BROADCAST" | "COMMUNITY"
      communication_style:
        | "direct"
        | "collaborative"
        | "supportive"
        | "analytical"
        | "expressive"
      learning_modality:
        | "visual"
        | "auditory"
        | "kinesthetic"
        | "reading_writing"
      match_algorithm_version: "v1_basic" | "v2_enhanced" | "v3_experimental"
      personality_type:
        | "extraversion"
        | "agreeableness"
        | "conscientiousness"
        | "neuroticism"
        | "openness"
      subscription_plan: "free" | "starter" | "pro" | "founding_member"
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
      app_role: ["admin", "mentor", "guide", "council", "member", "user"],
      circle_ai_level: ["AI_BASIC", "AI_ENHANCED", "FULL_CIRCLEBRAIN"],
      circle_mode: ["BROADCAST", "COMMUNITY"],
      communication_style: [
        "direct",
        "collaborative",
        "supportive",
        "analytical",
        "expressive",
      ],
      learning_modality: [
        "visual",
        "auditory",
        "kinesthetic",
        "reading_writing",
      ],
      match_algorithm_version: ["v1_basic", "v2_enhanced", "v3_experimental"],
      personality_type: [
        "extraversion",
        "agreeableness",
        "conscientiousness",
        "neuroticism",
        "openness",
      ],
      subscription_plan: ["free", "starter", "pro", "founding_member"],
    },
  },
} as const
