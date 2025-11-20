import { PieChart, Pie, Cell, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import type { StudyStatusCounts, Study } from '../../types/study';

interface DonutChartProps {
  statusCounts: StudyStatusCounts;
  studies: Study[];
  onCustomerClick?: (customerName: string) => void;
}

const DonutChart = ({ statusCounts, studies, onCustomerClick }: DonutChartProps) => {
  // Define specific colors for main statuses
  const mainStatusColors: Record<string, string> = {
    'Live': '#AED581',        // Light green
    'Undefined': '#CE93D8',   // Lavender
    'Configuration': '#FFD54F', // Warm yellow
    'Archived': '#B0BEC5',    // Cool grey
    'Closed': '#F48FB1'       // Rose pink
  };

  // Main statuses that get their own colors
  const mainStatuses = ['Live', 'Undefined', 'Configuration', 'Archived', 'Closed'];
  
  // Miscellaneous color for all other statuses
  const miscellaneousColor = '#81D4FA'; // Sky blue

  // Process status counts and group miscellaneous statuses
  const processedData = Object.entries(statusCounts)
    .filter(([key]) => key !== 'total')
    .reduce((acc, [status, count]) => {
      if (mainStatuses.includes(status)) {
        // Main status - add directly
        acc.push({
          name: status,
          value: count,
          color: mainStatusColors[status]
        });
      } else {
        // Miscellaneous status - add to miscellaneous group
        const existingMisc = acc.find(item => item.name === 'Miscellaneous');
        if (existingMisc) {
          existingMisc.value += count;
        } else {
          acc.push({
            name: 'Miscellaneous',
            value: count,
            color: miscellaneousColor
          });
        }
      }
      return acc;
    }, [] as Array<{name: string, value: number, color: string}>);

  // Sort by value (lowest to highest)
  const data = processedData.sort((a, b) => a.value - b.value);

  // Use statusCounts.total directly to ensure consistency with KPI cards and dashboard
  // This ensures all components show the same total (active studies only, excluding deleted)
  const total = statusCounts.total;

  // Process customer data for horizontal bar chart
  // Filter out deleted studies before counting
  const activeStudies = studies.filter(study => study.CONTRACT_STATUS !== 'Deleted');
  
  const customerData = activeStudies.reduce((acc, study) => {
    const customerName = study.CUSTOMER_NAME;
    // Only include customers with actual names (exclude empty, null, undefined, or 'Unknown Customer')
    if (customerName && customerName.trim() !== '' && customerName !== 'Unknown Customer') {
      acc[customerName] = (acc[customerName] || 0) + 1;
    }
    return acc;
  }, {} as Record<string, number>);

  // Get top 5 customers by study count
  const topCustomers = Object.entries(customerData)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Debug: Log the customer data
  console.log('Customer data:', customerData);
  console.log('Top customers:', topCustomers);

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value }: any) => {
    // Don't show labels for slices with 0 values or very small percentages
    if (value === 0 || percent < 0.05) return null;
    
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-sm font-medium"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Study Status Distribution</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Donut Chart */}
        <div className="flex flex-col items-center justify-center">
          <div className="w-96 h-96">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  innerRadius={50}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Legend 
                  verticalAlign="bottom" 
                  height={Math.max(36, data.length * 20)} // Dynamic height based on number of statuses
                  wrapperStyle={{ paddingTop: '10px' }}
                  formatter={(value, entry: any) => {
                    const dataItem = data.find(item => item.name === value);
                    const count = dataItem?.value || 0;
                    return (
                      <span style={{ color: entry.color, fontSize: '12px' }}>
                        {value} ({count})
                      </span>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-6 text-center text-sm text-gray-500">
            Total: {total} studies
          </div>
        </div>

        {/* Top 5 Customers Bar Chart */}
        <div className="flex flex-col">
          <h4 className="text-md font-semibold text-gray-900 mb-4 text-center">Top 5 Customers by Studies</h4>
          <div className="h-96">
            {topCustomers.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topCustomers}
                  margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis 
                    type="number"
                    domain={[0, 'dataMax']}
                  />
                  <Tooltip 
                    formatter={(value: any) => [`${value} studies`, 'Count']}
                    labelFormatter={(label) => `Customer: ${label}`}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="#3B82F6"
                    radius={[4, 4, 0, 0]}
                    onClick={(data) => data.name && onCustomerClick?.(data.name)}
                    style={{ cursor: 'pointer' }}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <p>No customer data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonutChart;