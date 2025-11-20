import type { Study, StudyStatusCounts } from '../types/study';

/**
 * Calculates status counts from studies array, excluding deleted studies from total count.
 * This function ensures consistent counting logic across all components (KPI cards, dashboard, charts).
 * 
 * @param studies - Array of all studies (including deleted ones)
 * @returns StudyStatusCounts object with total (active studies only) and individual status counts
 */
export const calculateStatusCounts = (studies: Study[]): StudyStatusCounts => {
  const counts: StudyStatusCounts = { total: 0 };
  
  // Filter out deleted studies from the total count
  // (Deleted studies should not count towards total, but can still be counted separately)
  const activeStudies = studies.filter(study => study.CONTRACT_STATUS !== 'Deleted');
  
  // Count only active studies for total
  activeStudies.forEach(study => {
    const status = study.CONTRACT_STATUS || 'Unknown';
    counts.total++;
    counts[status] = (counts[status] || 0) + 1;
  });
  
  // Also count deleted studies separately (for display purposes)
  const deletedStudies = studies.filter(study => study.CONTRACT_STATUS === 'Deleted');
  if (deletedStudies.length > 0) {
    counts['Deleted'] = deletedStudies.length;
  }
  
  return counts;
};

