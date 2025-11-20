import { supabase, convertSupabaseRowToStudy } from '../lib/supabase'
import type { Study } from '../types/study'

export interface DatabaseService {
  loadStudies: () => Promise<Study[]>
  subscribeToChanges: (callback: (studies: Study[]) => void) => () => void
  deleteStudy: (studyId: string) => Promise<void>
  getSnapshotByDate: (date: string) => Promise<Study[] | null>
  listAvailableSnapshotDates: () => Promise<string[]>
}

class SupabaseDatabaseService implements DatabaseService {
  async loadStudies(): Promise<Study[]> {
    try {
      // Load active studies
      const { data: activeData, error: activeError } = await supabase
        .from('EvidentIQ')
        .select('*')

      if (activeError) {
        console.error('Error loading active studies from database:', activeError)
        throw new Error(`Failed to load active studies: ${activeError.message}`)
      }

      // Load deleted studies
      const { data: deletedData, error: deletedError } = await supabase
        .from('EvidentIQ_Deleted')
        .select('*')

      if (deletedError) {
        console.error('Error loading deleted studies from database:', deletedError)
        throw new Error(`Failed to load deleted studies: ${deletedError.message}`)
      }

      // Convert active studies
      const activeStudies = (activeData || []).map(convertSupabaseRowToStudy)

      // Convert deleted studies and mark them as deleted
      const deletedStudies = (deletedData || []).map(row => ({
        ...convertSupabaseRowToStudy(row),
        CONTRACT_STATUS: 'Deleted' as const,
        isDeleted: true,
        deletedAt: row.deleted_at
      }))

      // Merge both arrays
      return [...activeStudies, ...deletedStudies]
    } catch (error) {
      console.error('Database service error:', error)
      throw error
    }
  }

  subscribeToChanges(callback: (studies: Study[]) => void): () => void {
    const activeChannel = supabase
      .channel('studies_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'EvidentIQ'
        },
        async () => {
          try {
            const studies = await this.loadStudies()
            callback(studies)
          } catch (error) {
            console.error('Error reloading studies after change:', error)
          }
        }
      )
      .subscribe()

    const deletedChannel = supabase
      .channel('deleted_studies_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'EvidentIQ_Deleted'
        },
        async () => {
          try {
            const studies = await this.loadStudies()
            callback(studies)
          } catch (error) {
            console.error('Error reloading studies after change:', error)
          }
        }
      )
      .subscribe()

    // Return unsubscribe function
    return () => {
      activeChannel.unsubscribe()
      deletedChannel.unsubscribe()
    }
  }

  async deleteStudy(studyId: string): Promise<void> {
    try {
      // Call the database function to move study to deleted table
      const { error } = await supabase.rpc('move_study_to_deleted', {
        study_id: studyId
      })

      if (error) {
        console.error('Error deleting study from database:', error)
        throw new Error(`Failed to delete study: ${error.message}`)
      }
    } catch (error) {
      console.error('Database service error:', error)
      throw error
    }
  }

  async getSnapshotByDate(date: string): Promise<Study[] | null> {
    try {
      // Use the database function to get snapshot
      const { data, error } = await supabase.rpc('get_snapshot_by_date', {
        target_date: date
      })

      if (error) {
        console.error('Error loading snapshot:', error)
        return null
      }

      if (!data || !Array.isArray(data)) {
        return null
      }

      // Convert JSONB array to Study array
      return data as Study[]
    } catch (error) {
      console.error('Database service error loading snapshot:', error)
      return null
    }
  }

  async listAvailableSnapshotDates(): Promise<string[]> {
    try {
      // Use the database function to list snapshot dates
      const { data, error } = await supabase.rpc('list_snapshot_dates')

      if (error) {
        console.error('Error listing snapshot dates:', error)
        return []
      }

      if (!data || !Array.isArray(data)) {
        return []
      }

      // Extract dates from the result
      return data.map((row: { snapshot_date: string }) => row.snapshot_date)
    } catch (error) {
      console.error('Database service error listing snapshots:', error)
      return []
    }
  }
}

export const databaseService = new SupabaseDatabaseService()





