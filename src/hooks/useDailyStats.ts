import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface DailyStat {
  date: string;
  live_projects_count: number;
  configuration_projects_count: number;
  closed_projects_count: number;
  total_projects_count: number;
}

export interface MonthlyAverageStat {
  monthKey: string;
  monthLabel: string;
  liveAverage: number;
  configAverage: number;
  closedAverage: number;
}

export interface SixMonthStats {
  dailyStats: DailyStat[];
  monthlyAverages: MonthlyAverageStat[];
  livePercentageChange: number;
  configPercentageChange: number;
  closedPercentageChange: number;
  liveSixMonthAverage: number;
  configSixMonthAverage: number;
  closedSixMonthAverage: number;
  isLoading: boolean;
  error: string | null;
}

export const useDailyStats = (referenceDate?: string | null) => {
  const [sixMonthStats, setSixMonthStats] = useState<SixMonthStats>({
    dailyStats: [],
    monthlyAverages: [],
    livePercentageChange: 0,
    configPercentageChange: 0,
    closedPercentageChange: 0,
    liveSixMonthAverage: 0,
    configSixMonthAverage: 0,
    closedSixMonthAverage: 0,
    isLoading: true,
    error: null
  });

  useEffect(() => {
    const fetchSixMonthStats = async () => {
      try {
        setSixMonthStats(prev => ({ ...prev, isLoading: true, error: null }));

        // Use referenceDate if provided (snapshot date), otherwise use today
        const reference = referenceDate 
          ? new Date(referenceDate)
          : new Date();
        reference.setHours(0, 0, 0, 0);

        const currentPeriodStart = new Date(reference);
        currentPeriodStart.setMonth(currentPeriodStart.getMonth() - 6);

        const previousPeriodStart = new Date(currentPeriodStart);
        previousPeriodStart.setMonth(previousPeriodStart.getMonth() - 6);

        const toISODate = (date: Date) => date.toISOString().split('T')[0];

        const { data, error: fetchError } = await supabase
          .from('daily_project_stats')
          .select('*')
          .gte('date', toISODate(previousPeriodStart))
          .lte('date', toISODate(reference))
          .order('date', { ascending: true });

        if (fetchError) {
          throw new Error(`Failed to fetch daily stats: ${fetchError.message}`);
        }

        const allStats = ((data || []) as DailyStat[]).map((stat) => ({
          ...stat,
          date: stat.date
        }));

        const currentPeriodStats = allStats.filter((stat) => {
          const statDate = new Date(stat.date);
          return statDate >= currentPeriodStart;
        });

        const previousPeriodStats = allStats.filter((stat) => {
          const statDate = new Date(stat.date);
          return statDate >= previousPeriodStart && statDate < currentPeriodStart;
        });

        const averageForKey = <K extends Exclude<keyof DailyStat, 'date'>>(stats: DailyStat[], key: K): number => {
          if (stats.length === 0) {
            return 0;
          }
          const sum = stats.reduce((acc, stat) => acc + (Number(stat[key]) || 0), 0);
          return sum / stats.length;
        };

        const roundToOneDecimal = (value: number): number => {
          return Math.round(value * 10) / 10;
        };

        const currentLiveAverage = averageForKey(currentPeriodStats, 'live_projects_count');
        const currentConfigAverage = averageForKey(currentPeriodStats, 'configuration_projects_count');
        const currentClosedAverage = averageForKey(currentPeriodStats, 'closed_projects_count');

        const previousLiveAverage = averageForKey(previousPeriodStats, 'live_projects_count');
        const previousConfigAverage = averageForKey(previousPeriodStats, 'configuration_projects_count');
        const previousClosedAverage = averageForKey(previousPeriodStats, 'closed_projects_count');

        const hasPreviousPeriod = previousPeriodStats.length > 0;

        const monthlyAccumulator = new Map<string, {
          date: Date;
          liveSum: number;
          configSum: number;
          closedSum: number;
          count: number;
        }>();

        currentPeriodStats.forEach((stat) => {
          const statDate = new Date(stat.date);
          const monthKey = `${statDate.getFullYear()}-${statDate.getMonth()}`;
          if (!monthlyAccumulator.has(monthKey)) {
            monthlyAccumulator.set(monthKey, {
              date: new Date(statDate.getFullYear(), statDate.getMonth(), 1),
              liveSum: 0,
              configSum: 0,
              closedSum: 0,
              count: 0
            });
          }
          const bucket = monthlyAccumulator.get(monthKey)!;
          bucket.liveSum += Number(stat.live_projects_count) || 0;
          bucket.configSum += Number(stat.configuration_projects_count) || 0;
          bucket.closedSum += Number(stat.closed_projects_count) || 0;
          bucket.count += 1;
        });

        const monthlyAverages: MonthlyAverageStat[] = Array.from({ length: 6 }).map((_, indexFromStart) => {
          const monthsAgo = 5 - indexFromStart;
          const monthDate = new Date(reference.getFullYear(), reference.getMonth() - monthsAgo, 1);
          const monthKey = `${monthDate.getFullYear()}-${monthDate.getMonth()}`;
          const bucket = monthlyAccumulator.get(monthKey);
          const count = bucket?.count ?? 0;
          const liveAverage = count > 0 ? bucket!.liveSum / count : 0;
          const configAverage = count > 0 ? bucket!.configSum / count : 0;
          const closedAverage = count > 0 ? bucket!.closedSum / count : 0;

          return {
            monthKey,
            monthLabel: monthDate.toLocaleDateString('en-GB', {
              month: 'short',
              year: 'numeric'
            }),
            liveAverage: roundToOneDecimal(liveAverage),
            configAverage: roundToOneDecimal(configAverage),
            closedAverage: roundToOneDecimal(closedAverage)
          };
        });

        const calculatePercentageChange = (currentAverage: number, previousAverage: number): number => {
          if (!hasPreviousPeriod) {
            return 0;
          }

          if (previousAverage === 0) {
            return currentAverage > 0 ? 100 : 0;
          }

          return ((currentAverage - previousAverage) / previousAverage) * 100;
        };

        const livePercentageChange = calculatePercentageChange(currentLiveAverage, previousLiveAverage);
        const configPercentageChange = calculatePercentageChange(currentConfigAverage, previousConfigAverage);
        const closedPercentageChange = calculatePercentageChange(currentClosedAverage, previousClosedAverage);

        setSixMonthStats({
          dailyStats: currentPeriodStats,
          monthlyAverages,
          livePercentageChange,
          configPercentageChange,
          closedPercentageChange,
          liveSixMonthAverage: roundToOneDecimal(currentLiveAverage),
          configSixMonthAverage: roundToOneDecimal(currentConfigAverage),
          closedSixMonthAverage: roundToOneDecimal(currentClosedAverage),
          isLoading: false,
          error: null
        });
      } catch (err) {
        console.error('Error fetching six-month stats:', err);
        setSixMonthStats(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: err instanceof Error ? err.message : 'Failed to fetch six-month stats' 
        }));
      }
    };

    fetchSixMonthStats();
  }, [referenceDate]);

  return sixMonthStats;
};
