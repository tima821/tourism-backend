import React, { createContext, useState, useContext, useMemo, useEffect } from 'react';
import { ThemeProvider } from '@mui/material';
import getTheme from '../Theme/theme';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [mode, setMode] = useState(() => {
    const saved = localStorage.getItem('themeMode');
    return (saved === 'light' || saved === 'dark') ? saved : 'dark';
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const toggleTheme = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  useEffect(() => {
    localStorage.setItem('themeMode', mode);
  }, [mode]);

  // ✅ التأكد من أن theme هو كائن
  const theme = useMemo(() => {
    const t = getTheme(mode);
    console.log('[AppContext] theme type:', typeof t, 'is object?', typeof t === 'object');
    return t;
  }, [mode]);

  return (
    <AppContext.Provider value={{ mode, toggleTheme, sidebarOpen, toggleSidebar }}>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);