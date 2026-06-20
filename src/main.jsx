import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Global fetch interceptor to automatically attach authorization Bearer tokens
const originalFetch = window.fetch;
window.fetch = async function (url, options) {
  const token = localStorage.getItem('token');
  const expiration = localStorage.getItem('tokenExpiration');

  // Check if token is expired before sending the request
  if (token && expiration) {
    const isExpired = new Date() > new Date(expiration);
    if (isExpired) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('tokenExpiration');
      localStorage.removeItem('userId');
      localStorage.removeItem('email');
      window.location.href = '/login';
      return new Response(JSON.stringify({ message: 'Session expired' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  options = options || {};
  options.headers = options.headers || {};

  const urlStr = typeof url === 'string' ? url : (url && url.url ? url.url : '');
  const isOurApi = urlStr.includes('azurewebsites.net') || urlStr.includes('azurecontainerapps.io');

  if (token && isOurApi) {
    if (options.headers instanceof Headers) {
      if (!options.headers.has('Authorization')) {
        options.headers.set('Authorization', `Bearer ${token}`);
      }
    } else if (Array.isArray(options.headers)) {
      const hasAuth = options.headers.some(([key]) => key.toLowerCase() === 'authorization');
      if (!hasAuth) {
        options.headers.push(['Authorization', `Bearer ${token}`]);
      }
    } else {
      if (!options.headers['Authorization'] && !options.headers['authorization']) {
        options.headers['Authorization'] = `Bearer ${token}`;
      }
    }
  }

  try {
    const response = await originalFetch(url, options);
    // If response is 401 and not the login request itself, force sign out
    if (response.status === 401 && !urlStr.includes('/api/Auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('tokenExpiration');
      localStorage.removeItem('userId');
      localStorage.removeItem('email');
      window.location.href = '/login';
    }
    return response;
  } catch (error) {
    throw error;
  }
};

ReactDOM.createRoot(document.getElementById('root')).render(<App />)

