import { createContext, useContext, useState, useMemo, useEffect, ReactNode } from "react";
import { Filters } from "./types";
import { generateMockFlowpopData } from "./lib/data";

interface ToastMsg {
  id: number;
  title: string;
  text: string;
  type: "success" | "error" | "info";
}

interface AppContextType {
  rawDataset: any[];
  setRawDataset: (data: any[]) => void;
  filteredDataset: any[];
  activeSchema: "flowpop" | "inflow";
  setActiveSchema: (schema: "flowpop" | "inflow") => void;
  schemaBadge: string;
  setSchemaBadge: (val: string) => void;
  filename: string;
  setFilename: (val: string) => void;
  filters: Filters;
  setFilters: (filters: Filters | ((prev: Filters) => Filters)) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  toasts: ToastMsg[];
  addToast: (title: string, text: string, type: "success" | "error" | "info") => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [rawDataset, setRawDataset] = useState<any[]>([]);
  const [activeSchema, setActiveSchema] = useState<"flowpop" | "inflow">("flowpop");
  const [schemaBadge, setSchemaBadge] = useState("샘플 데이터 활성");
  const [filename, setFilename] = useState("수원시 유동인구 샘플 데이터.csv");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  
  const [filters, setFilters] = useState<Filters>({
    gu: "ALL",
    dong: "ALL",
    dow: "ALL",
    forn: "ALL",
    timeStart: 0,
    timeEnd: 23,
  });

  useEffect(() => {
    const defaultData = generateMockFlowpopData();
    setRawDataset(defaultData);
    addToast("웰컴 가이드", "수원시 유동인구 샘플 데이터 대시보드가 성공적으로 준비되었습니다.", "success");
  }, []);

  const addToast = (title: string, text: string, type: "success" | "error" | "info") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, title, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const filteredDataset = useMemo(() => {
    return rawDataset.filter((row) => {
      const time = activeSchema === "flowpop" ? row.TIME_CD : row.D_TIME_CD;
      if (time < filters.timeStart || time > filters.timeEnd) return false;

      if (filters.forn !== "ALL") {
        if (activeSchema === "flowpop") {
          if (row.FORN_GB !== filters.forn) return false;
        }
      }

      if (activeSchema === "flowpop") {
        if (filters.gu !== "ALL" && row.CTY_NM !== filters.gu) return false;
        if (filters.dong !== "ALL" && row.ADMI_NM !== filters.dong) return false;
      } else {
        if (filters.dow !== "ALL" && row.DOW !== filters.dow) return false;
      }

      return true;
    });
  }, [rawDataset, filters, activeSchema]);

  return (
    <AppContext.Provider
      value={{
        rawDataset,
        setRawDataset,
        filteredDataset,
        activeSchema,
        setActiveSchema,
        schemaBadge,
        setSchemaBadge,
        filename,
        setFilename,
        filters,
        setFilters,
        activeTab,
        setActiveTab,
        toasts,
        addToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
}
