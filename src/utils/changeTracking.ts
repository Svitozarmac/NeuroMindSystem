import type { Study } from '../types/study';

export const isRecentlyChanged = (
  modifiedFields: Record<string, string> | undefined,
  fieldName: string,
  hoursThreshold: number = 24
): boolean => {
  if (!modifiedFields || !modifiedFields[fieldName]) {
    return false;
  }

  const lastModified = new Date(modifiedFields[fieldName]);
  const now = new Date();
  const hoursDiff = (now.getTime() - lastModified.getTime()) / (1000 * 60 * 60);

  return hoursDiff <= hoursThreshold;
};

export const getPreviousValue = (
  previousValues: Record<string, any> | undefined,
  fieldName: string
): any => {
  return previousValues?.[fieldName] || null;
};

export const getChangeInfo = (
  study: Study,
  fieldName: string
): { isChanged: boolean; previousValue: any; changeAge: number } => {
  const isChanged = isRecentlyChanged(study.modified_fields, fieldName);
  const previousValue = getPreviousValue(study.previous_values, fieldName);
  const changeAge = isChanged ? 
    (new Date().getTime() - new Date(study.modified_fields![fieldName]).getTime()) / (1000 * 60 * 60) : 
    Infinity;

  return { isChanged, previousValue, changeAge };
};

export const formatChangeAge = (changeAge: number): string => {
  if (changeAge < 1) {
    return `${Math.round(changeAge * 60)}m ago`;
  } else if (changeAge < 24) {
    return `${Math.round(changeAge)}h ago`;
  } else {
    return `${Math.round(changeAge / 24)}d ago`;
  }
};
