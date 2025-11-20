/**
 * API Client - Frontend service for backend API communication
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface ApiError {
  error: string;
  message: string;
}

/**
 * Make API request to backend
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({
      error: 'Network Error',
      message: `Failed to fetch ${endpoint}: ${response.statusText}`
    }));
    
    throw new Error(error.message || `API request failed: ${response.statusText}`);
  }
  
  return response.json();
}

/**
 * POST request to backend API
 */
export async function apiPost<T>(endpoint: string, data: any): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * GET request to backend API
 */
export async function apiGet<T>(endpoint: string): Promise<T> {
  return apiRequest<T>(endpoint, {
    method: 'GET',
  });
}

/**
 * Check if backend API is available
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    await apiGet<{ status: string }>('/health');
    return true;
  } catch {
    return false;
  }
}

