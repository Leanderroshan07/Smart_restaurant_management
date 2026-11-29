export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper function for API calls
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Get auth token from localStorage
  const token = localStorage.getItem('authToken');
  
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (options.headers) {
      Object.assign(headers, options.headers as Record<string, string>);
    }
    
    // Add Authorization header if token exists
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    const response = await fetch(url, {
      headers,
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

// Tables API
export const tablesAPI = {
  getAll: () => apiCall('/tables'),
  getById: (id: string) => apiCall(`/tables/${id}`),
  getAvailable: () => apiCall('/tables/available'),
};

// Orders API
export const ordersAPI = {
  getAll: () => apiCall('/orders'),
  getMyOrders: () => apiCall('/orders/user/my-orders'),
  getById: (id: string) => apiCall(`/orders/${id}`),
  create: (data: any) =>
    apiCall('/orders', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    apiCall(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiCall(`/orders/${id}`, { method: 'DELETE' }),
};

// Categories API
export const categoriesAPI = {
  getAll: () => apiCall('/categories'),
  getById: (id: string) => apiCall(`/categories/${id}`),
  create: (data: any) =>
    apiCall('/categories', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) =>
    apiCall(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) =>
    apiCall(`/categories/${id}`, { method: 'DELETE' }),
};

// Metrics API
export const metricsAPI = {
  getDailyMetrics: () => apiCall('/metrics/daily'),
  getTodayMetrics: () => apiCall('/metrics/daily/today'),
  updateDailyMetrics: (id: string, data: any) =>
    apiCall(`/metrics/daily/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  getWeeklyRevenue: () => apiCall('/metrics/weekly'),
  getThisWeekRevenue: () => apiCall('/metrics/weekly/this-week'),
  getThisWeekStats: () => apiCall('/metrics/weekly/this-week/stats'),
  updateWeeklyRevenue: (id: string, data: any) =>
    apiCall(`/metrics/weekly/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// Activity API
export const activityAPI = {
  getAll: () => apiCall('/activity'),
  getByOrderId: (orderId: string) =>
    apiCall(`/activity/order/${orderId}`),
  create: (data: any) =>
    apiCall('/activity', { method: 'POST', body: JSON.stringify(data) }),
};

export default {
  ordersAPI,
  tablesAPI,
  categoriesAPI,
  metricsAPI,
  activityAPI,
};
