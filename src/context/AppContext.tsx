import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Location {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}

interface AppContextType {
  location: Location | null;
  setLocation: (location: Location | null) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  isLocationModalOpen: boolean;
  setIsLocationModalOpen: (open: boolean) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCATION_KEY = 'ramadan_location';
const THEME_KEY = 'ramadan_theme';

export function AppProvider({ children }: { children: ReactNode }) {
  const [location, setLocationState] = useState<Location | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Load saved preferences on mount
  useEffect(() => {
    const savedLocation = localStorage.getItem(LOCATION_KEY);
    const savedTheme = localStorage.getItem(THEME_KEY);

    if (savedLocation) {
      try {
        setLocationState(JSON.parse(savedLocation));
      } catch (e) {
        console.error('Failed to parse saved location');
      }
    } else {
      // First visit - show location modal
      setIsLocationModalOpen(true);
    }

    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }

    setIsLoading(false);
  }, []);

  const setLocation = (newLocation: Location | null) => {
    setLocationState(newLocation);
    if (newLocation) {
      localStorage.setItem(LOCATION_KEY, JSON.stringify(newLocation));
    } else {
      localStorage.removeItem(LOCATION_KEY);
    }
  };

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const newValue = !prev;
      if (newValue) {
        document.documentElement.classList.add('dark');
        localStorage.setItem(THEME_KEY, 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem(THEME_KEY, 'light');
      }
      return newValue;
    });
  };

  return (
    <AppContext.Provider
      value={{
        location,
        setLocation,
        isDarkMode,
        toggleDarkMode,
        isLocationModalOpen,
        setIsLocationModalOpen,
        isLoading,
        setIsLoading,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
