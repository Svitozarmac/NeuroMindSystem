import { createClient } from '@supabase/supabase-js'
import type { Study } from '../types/study'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

// Database types for Supabase
export interface Database {
  public: {
    Tables: {
      EvidentIQ: {
        Row: Study & {
          id: string
        }
        Insert: Omit<Study, 'id'>
        Update: Partial<Omit<Study, 'id'>>
      }
    }
  }
}

// Helper function to convert Supabase row to Study
export const convertSupabaseRowToStudy = (row: Database['public']['Tables']['EvidentIQ']['Row']): Study => {
  const { id, ...studyData } = row
  return studyData as Study
}

// Helper function to convert Study to Supabase insert format
export const convertStudyToSupabaseInsert = (study: Study): Database['public']['Tables']['EvidentIQ']['Insert'] => {
  return study
}
