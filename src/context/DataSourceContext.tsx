import { createContext, useContext, useState, type ReactNode } from 'react'

export type DataSource = 'database' | 'csv'

interface DataSourceContextType {
  dataSource: DataSource
  setDataSource: (source: DataSource) => void
  isDatabaseMode: boolean
  isCSVMode: boolean
  isReadOnly: boolean
}

const DataSourceContext = createContext<DataSourceContextType | undefined>(undefined)

interface DataSourceProviderProps {
  children: ReactNode
}

export const DataSourceProvider = ({ children }: DataSourceProviderProps) => {
  const [dataSource, setDataSource] = useState<DataSource>('database') // Default to database mode

  const isDatabaseMode = dataSource === 'database'
  const isCSVMode = dataSource === 'csv'
  const isReadOnly = isDatabaseMode // Database mode is read-only

  const value: DataSourceContextType = {
    dataSource,
    setDataSource,
    isDatabaseMode,
    isCSVMode,
    isReadOnly
  }

  return (
    <DataSourceContext.Provider value={value}>
      {children}
    </DataSourceContext.Provider>
  )
}

export const useDataSource = () => {
  const context = useContext(DataSourceContext)
  if (!context) {
    throw new Error('useDataSource must be used within DataSourceProvider')
  }
  return context
}
