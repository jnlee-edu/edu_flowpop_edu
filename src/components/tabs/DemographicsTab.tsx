import { useMemo } from "react";
import { useAppContext } from "../../AppContext";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Compass } from "lucide-react";

export default function DemographicsTab() {
  const { filteredDataset, activeSchema } = useAppContext();

  const data = useMemo(() => {
    if (activeSchema !== "flowpop") return [];
    
    const ages = ["10", "15", "20", "25", "30", "35", "40", "45", "50", "55", "60", "65", "70"];
    const labels = ["10대", "15-19세", "20-24세", "25-29세", "30-34세", "35-39세", "40-44세", "45-49세", "50-54세", "55-59세", "60-64세", "65-69세", "70세 이상"];
    
    const chartData = labels.map((label) => ({ age: label, male: 0, female: 0, displayMale: 0 }));

    filteredDataset.forEach((row) => {
      ages.forEach((age, idx) => {
        const m = Number(row[`M_${age}_CNT`]) || 0;
        const f = Number(row[`F_${age}_CNT`]) || 0;
        chartData[idx].male += m;
        chartData[idx].displayMale -= m; // negative for pyramid
        chartData[idx].female += f;
      });
    });

    return chartData;
  }, [filteredDataset, activeSchema]);

  const formatTooltip = (val: number) => Math.abs(val).toLocaleString() + "명";

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-6">
      <div>
        <h3 className="font-bold text-slate-800 text-lg mb-2">상세 연령 및 성별 인구 구조 (피라미드 분석)</h3>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-96 w-full">
          {activeSchema === "flowpop" ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" stackOffset="sign" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickFormatter={(val) => Math.abs(val).toLocaleString()} />
                <YAxis dataKey="age" type="category" />
                <Tooltip formatter={formatTooltip} />
                <Legend />
                <Bar dataKey="displayMale" name="남성" fill="#3b82f6" stackId="stack" />
                <Bar dataKey="female" name="여성" fill="#ec4899" stackId="stack" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400">지원되지 않음</div>
          )}
        </div>
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-sm text-slate-700 mb-3 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-rose-500" /> 타겟 인구군 분석
            </h4>
            <div className="space-y-4">
               <div className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wide">주력 연령 관측</span>
                <p className="text-xs text-slate-700 mt-1">20-30대 젊은 층이 전체 유동인구의 우세한 점유율을 보입니다.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
