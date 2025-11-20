import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useDailyStats } from '../../hooks/useDailyStats';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';

interface SixMonthLiveProjectsChartProps {
  referenceDate?: string | null;
}

const SixMonthLiveProjectsChart = ({ referenceDate }: SixMonthLiveProjectsChartProps) => {
  const { monthlyAverages, isLoading, error, livePercentageChange, liveSixMonthAverage } = useDailyStats(referenceDate);

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-80 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="text-center py-12">
          <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Unable to load chart</h3>
          <p className="text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  if (monthlyAverages.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <div className="text-center py-12">
          <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No data available</h3>
          <p className="text-gray-500">No monthly statistics found for the last six months.</p>
        </div>
      </div>
    );
  }

  const isPositiveChange = livePercentageChange >= 0;
  const changeColor = isPositiveChange ? 'text-green-600' : 'text-red-600';
  const changeIcon = isPositiveChange ? TrendingUp : TrendingDown;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Live Projects Trend — Last 6 Months
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Daily count of live projects
          </p>
          <p className="text-xs text-gray-500 mt-2">
            6-month average: {liveSixMonthAverage.toFixed(1)} live projects
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          {React.createElement(changeIcon, { 
            className: `h-5 w-5 ${changeColor}` 
          })}
          <span className={`text-sm font-medium ${changeColor}`}>
            {isPositiveChange ? '+' : ''}{livePercentageChange.toFixed(1)}%
          </span>
          <span className="text-xs text-gray-500">vs previous 6 months</span>
        </div>
      </div>
      
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={monthlyAverages} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="monthLabel" 
              tickFormatter={(value) => value}
              stroke="#666"
              fontSize={12}
            />
            <YAxis 
              stroke="#666" 
              fontSize={12}
              domain={['dataMin - 1', 'dataMax + 1']}
            />
            <Tooltip 
              labelFormatter={(value) => value as string}
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '8px',
                color: 'white',
                fontSize: '14px'
              }}
              formatter={(value: number, name: string) => [
                Number(value).toFixed(1),
                name === 'liveAverage' ? 'Live Projects (avg)' : name
              ]}
            />
            <Line 
              type="monotone" 
              dataKey="liveAverage" 
              stroke="#10B981" 
              strokeWidth={3}
              name="Live Projects"
              dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#10B981', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Live Projects</span>
          </div>
        </div>
        <div className="text-xs">
          Data from daily project statistics
        </div>
      </div>
    </div>
  );
};

export default SixMonthLiveProjectsChart;
