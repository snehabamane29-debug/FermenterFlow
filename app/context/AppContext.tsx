"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";

type AppContextType = {
  active: string;
  setActive: (value: string) => void;
};

const AppContext = createContext<AppContextType | undefined>(
  undefined
);

export function AppProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState("Dashboard");

  return (
    <AppContext.Provider value={{ active, setActive }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppContext must be used inside AppProvider");
  }

  return context;
}