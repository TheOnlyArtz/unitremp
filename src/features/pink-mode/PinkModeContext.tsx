import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type PinkModeContextType = {
  isPinkMode: boolean;
  togglePinkMode: () => void;
};

const PinkModeContext = createContext<PinkModeContextType | undefined>(
  undefined,
);

export function PinkModeProvider({ children }: { children: ReactNode }) {
  const [isPinkMode, setIsPinkMode] = useState(() => {
    const stored = localStorage.getItem("pinkMode");
    return stored === "true";
  });

  useEffect(() => {
    localStorage.setItem("pinkMode", String(isPinkMode));
    if (isPinkMode) {
      document.documentElement.classList.add("pink-theme");
    } else {
      document.documentElement.classList.remove("pink-theme");
    }
  }, [isPinkMode]);

  const togglePinkMode = () => {
    setIsPinkMode((prev) => !prev);
  };

  return (
    <PinkModeContext.Provider value={{ isPinkMode, togglePinkMode }}>
      {children}
    </PinkModeContext.Provider>
  );
}

export function usePinkMode() {
  const context = useContext(PinkModeContext);
  if (context === undefined) {
    throw new Error("usePinkMode must be used within a PinkModeProvider");
  }
  return context;
}
