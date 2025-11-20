export const formatDate = (dateString: string): string => {
  if (!dateString || dateString.trim() === '') {
    return '—';
  }

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return '—';
    }
    
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch {
    return '—';
  }
};

export const parseDate = (dateString: string): Date | null => {
  if (!dateString || dateString.trim() === '') {
    return null;
  }

  try {
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date;
  } catch {
    return null;
  }
};
