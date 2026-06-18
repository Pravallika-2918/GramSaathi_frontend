import React from 'react';
import { Navigate } from 'react-router-dom';
import Loader from '../common/Loader';

const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  const admin = localStorage.getItem('admin');
  if (!token || !admin) return <Navigate to="/admin/login" replace />;
  return children;
};

export default AdminRoute;