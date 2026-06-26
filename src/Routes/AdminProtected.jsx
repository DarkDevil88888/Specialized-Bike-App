import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const AdminProtected = ({ children }) => {
    // Check if user is logged in
    const isAuth = useSelector((store) => store.authReducer?.isAuth) || localStorage.getItem('isAuth') === 'true';

    // Check if user has admin role - assuming role is stored in localStorage or Redux
    // For now, we'll check localStorage for a simpler implementation if Redux isn't fully set up for roles
    const userRole = localStorage.getItem('userRole');
    console.log('AdminProtected - isAuth:', isAuth, 'role:', userRole);

    if (!isAuth) {
        return <Navigate to="/login" />;
    }

    if (userRole !== 'admin') {
        return <Navigate to="/" />;
    }

    return children;
};

export default AdminProtected;
