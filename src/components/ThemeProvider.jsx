import React, { useEffect } from 'react';

/**
 * ThemeProvider - Manages theme persistence and initialization
 */
const ThemeProvider = ({ children }) => {
    useEffect(() => {
        // Load theme from localStorage on mount
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }, []);

    return <>{children}</>;
};

export default ThemeProvider;
