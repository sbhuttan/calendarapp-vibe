import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface Database {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string
          title: string
          due_date: string
          completed: boolean
          created_at: string
          priority: 'high' | 'medium' | 'low'
          user_id?: string
        }
        Insert: {
          id?: string
          title: string
          due_date: string
          completed?: boolean
          created_at?: string
          priority?: 'high' | 'medium' | 'low'
          user_id?: string
        }
        Update: {
          id?: string
          title?: string
          due_date?: string
          completed?: boolean
          created_at?: string
          priority?: 'high' | 'medium' | 'low'
          user_id?: string
        }
      }
    }
  }
}
