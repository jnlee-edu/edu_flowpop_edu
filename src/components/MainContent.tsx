import { useMemo } from "react";
import { LayoutDashboard, MapPin, Users, TableProperties, Sparkles } from "lucide-react";
import { useAppContext } from "../AppContext";
import { cn } from "../lib/utils";
import KpiSummary from "./KpiSummary";
import DashboardTab from "./tabs/DashboardTab";
import SpatiotemporalTab from "./tabs/SpatiotemporalTab";
import DemographicsTab from "./tabs/DemographicsTab";
import ExplorerTab from "./tabs/ExplorerTab";
import AiReportTab from "./tabs/AiReportTab";

const tabs = [
  { id: "dashboard", label: "종합 대시보드", icon: LayoutDashboard },
  { id: "geography", label: "시공간 흐름 분석", icon: MapPin },
  { id: "demographics", label: "인구 특성 분석", icon: Users },
  { id: "explorer", label: "데이터 탐색기", icon: TableProperties },
];

export default function MainContent() {
  const { activeTab, setActiveTab } = useAppContext();

  return (
    <section className="flex-grow flex flex-col gap-6 overflow-hidden">
      <div className="bg-white rounded-3xl p-2 shadow-sm border border-slate-100 flex overflow-x-auto scrollbar-thin">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-1 py-3 px-4 rounded-2xl text-sm font-bold transition duration-150 flex items-center justify-center space-x-2 min-w-[130px]",
                isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => setActiveTab("ai-report")}
          className={cn(
            "flex-1 py-3 px-4 rounded-2xl text-sm font-bold transition duration-150 flex items-center justify-center min-w-[130px] border border-dashed",
            activeTab === "ai-report"
              ? "bg-violet-50 text-violet-700 border-violet-300"
              : "text-slate-500 hover:text-slate-800 border-transparent hover:border-violet-200 hover:bg-slate-50"
          )}
        >
          <span className="relative flex h-2 w-2 mr-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-500"></span>
          </span>
          <Sparkles className={cn("w-4 h-4 mr-1", activeTab === "ai-report" ? "text-violet-600" : "text-violet-400")} />
          <span className={cn(activeTab === "ai-report" ? "text-violet-700" : "text-slate-500")}>
            AI 분석 리포트
          </span>
        </button>
      </div>

      <KpiSummary />

      <div className="flex-grow flex flex-col gap-6">
        {activeTab === "dashboard" && <DashboardTab />}
        {activeTab === "geography" && <SpatiotemporalTab />}
        {activeTab === "demographics" && <DemographicsTab />}
        {activeTab === "explorer" && <ExplorerTab />}
        {activeTab === "ai-report" && <AiReportTab />}
      </div>
    </section>
  );
}
