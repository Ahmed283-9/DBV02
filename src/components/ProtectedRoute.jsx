import React from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  const expiration = localStorage.getItem('tokenExpiration');

  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If token is expired, clear auth and redirect to login
  if (expiration) {
    const isExpired = new Date() > new Date(expiration);
    if (isExpired) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('tokenExpiration');
      localStorage.removeItem('userId');
      localStorage.removeItem('email');
      return <Navigate to="/login" replace />;
    }
  }

  return children;
}
