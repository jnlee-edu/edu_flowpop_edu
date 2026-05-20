import { useMemo } from "react";
import { useAppContext } from "../../AppContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Milestone } from "lucide-react";

export default function SpatiotemporalTab() {
  const { filteredDataset, activeSchema } = useAppContext();

  const chartData = useMemo(() => {
    if (activeSchema !== "flowpop") return [];

    const hourlyLabels = Array.from({ length: 24 }, (_, i) => ({ time: `${i}시`, hour: i }));
    const dongAggregate: Record<string, number> = {};
    const ages = ["10", "15", "20", "25", "30", "35", "40", "45", "50", "55", "60", "65", "70"];

    filteredDataset.forEach((row) => {
      const dong = row.ADMI_NM;
      if (!dongAggregate[dong]) dongAggregate[dong] = 0;
      ages.forEach((age) => {
        dongAggregate[dong] += (Number(row[`M_${age}_CNT`]) || 0) + (Number(row[`F_${age}_CNT`]) || 0);
      });
    });

    const topDongs = Object.entries(dongAggregate)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map((d) => d[0]);

    return hourlyLabels.map(({ time, hour }) => {
      const dataPoint: any = { time };
      topDongs.forEach((dong) => { dataPoint[dong] = 0; });

      filteredDataset.filter((r) => r.TIME_CD === hour && topDongs.includes(r.ADMI_NM)).forEach((row) => {
        let sum = 0;
        ages.forEach((age) => { sum += (Number(row[`M_${age}_CNT`]) || 0) + (Number(row[`F_${age}_CNT`]) || 0); });
        dataPoint[row.ADMI_NM] += sum;
      });

      return dataPoint;
    });
  }, [filteredDataset, activeSchema]);

  const COLORS = ["#4f46e5", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];
  const dongs = chartData.length > 0 ? Object.keys(chartData[0]).filter(k => k !== "time") : [];

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-6">
      <div>
        <h3 className="font-bold text-slate-800 text-lg mb-2">시간대별-지역별 종합 매트릭스</h3>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-96 w-full">
          {activeSchema === "flowpop" ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                {dongs.map((dong, idx) => (
                  <Line key={dong} type="monotone" dataKey={dong} stroke={COLORS[idx]} strokeWidth={2} dot={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">
              이 스키마에서는 지원되지 않는 차트입니다.
            </div>
          )}
        </div>
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-sm text-slate-700 mb-3 flex items-center gap-1.5">
              <Milestone className="w-4 h-4 text-indigo-500" /> 행정구역 혼잡 스케줄러
            </h4>
            <div className="space-y-3">
              <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-wide">혼잡 경보</span>
                <p className="text-xs text-slate-700 mt-1">출퇴근 시간대 특정 집중 현상이 확인됩니다.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
