import axios from 'axios';
import { getSession } from 'next-auth/react';

const axiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
    withCredentials: true, // Allow cookies for cross-origin requests
});

//Add a request interceptor
axiosInstance.interceptors.request.use(
    async (config) => {
        // Get the session before each request
        const session = await getSession();
        
        if (session?.user?.accessToken) {
            config.headers.Authorization = `Bearer ${session.user.accessToken}`;
            console.log('Token added to request:', session.user.accessToken.substring(0, 20) + '...');
        } else {
            console.warn('No access token found in session');
        }
        
        return config;
    },
    (error) => {
        console.error('Request interceptor error:', error);
        return Promise.reject(error);
    }
);

// Add a response interceptor to handle 401 errors
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            console.error('Unauthorized: Token may be expired or invalid');
            // Optionally redirect to login
            // window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;