import { TrendingUp, TrendingDown, Play, Settings, XCircle } from 'lucide-react';
import type { StudyStatusCounts } from '../../types/study';

interface KPICardsProps {
  statusCounts: StudyStatusCounts;
  onStatusClick?: (status: string) => void;
  // Optional percentage changes for database mode
  livePercentageChange?: number;
  configPercentageChange?: number;
  closedPercentageChange?: number;
  isDatabaseMode?: boolean;
}

const KPICards = ({ 
  statusCounts, 
  onStatusClick, 
  livePercentageChange = 0,
  configPercentageChange = 0,
  closedPercentageChange = 0,
  isDatabaseMode = false
}: KPICardsProps) => {
  // Define the three specific KPI cards we want to show
  const kpiConfigs: Record<string, {bgColor: string, textColor: string, label: string, icon: any}> = {
    'Live': { bgColor: 'bg-green-100', textColor: 'text-green-600', label: 'Live Studies', icon: Play },
    'Configuration': { bgColor: 'bg-yellow-100', textColor: 'text-yellow-600', label: 'Configuration Studies', icon: Settings },
    'Closed': { bgColor: 'bg-pink-100', textColor: 'text-pink-600', label: 'Closed Studies', icon: XCircle }
  };

  // Get counts for the three specific statuses
  const kpiStatuses = ['Live', 'Configuration', 'Closed'];
  
  const topStatuses = kpiStatuses.map(status => {
    let percentageChange = 0;
    if (isDatabaseMode) {
      switch (status) {
        case 'Live':
          percentageChange = livePercentageChange;
          break;
        case 'Configuration':
          percentageChange = configPercentageChange;
          break;
        case 'Closed':
          percentageChange = closedPercentageChange;
          break;
      }
    }

    return {
      key: status,
      label: kpiConfigs[status].label,
      count: statusCounts[status] || 0,
      bgColor: kpiConfigs[status].bgColor,
      textColor: kpiConfigs[status].textColor,
      icon: kpiConfigs[status].icon,
      percentageChange,
      showTrend: isDatabaseMode && percentageChange !== 0
    };
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {topStatuses.map((status) => {
        const IconComponent = status.icon;
        return (
          <div 
            key={status.key} 
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-all duration-200 cursor-pointer group"
            title={`View all ${status.key.toLowerCase()} studies`}
            onClick={() => onStatusClick?.(status.key)}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${status.textColor}`}>{status.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{status.count}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {statusCounts.total} total studies
                </p>
                {status.showTrend && (
                  <div className={`flex items-center mt-2 text-sm ${
                    status.percentageChange >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {status.percentageChange >= 0 ? (
                      <TrendingUp className="h-4 w-4 mr-1" />
                    ) : (
                      <TrendingDown className="h-4 w-4 mr-1" />
                    )}
                    {status.percentageChange >= 0 ? '↑' : '↓'}{Math.abs(status.percentageChange).toFixed(1)}% vs previous 6 months
                  </div>
                )}
              </div>
              <div className={`p-3 ${status.bgColor} rounded-full group-hover:scale-105 transition-transform duration-200`}>
                <IconComponent className={`h-6 w-6 ${status.textColor}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KPICards;