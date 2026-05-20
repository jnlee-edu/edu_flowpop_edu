import { useMemo } from "react";
import { useAppContext } from "../../AppContext";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

export default function DashboardTab() {
  const { filteredDataset, activeSchema } = useAppContext();

  const data = useMemo(() => {
    const hourlyLabels = Array.from({ length: 24 }, (_, i) => `${i}시`);
    const hourlyData = hourlyLabels.map((t, i) => ({ time: t, male: 0, female: 0, total: 0 }));
    let totalMale = 0;
    let totalFemale = 0;
    const dongAggregate: Record<string, number> = {};
    const ages = ["10", "15", "20", "25", "30", "35", "40", "45", "50", "55", "60", "65", "70"];
    const ageGroupLabels = ["10대", "15-19세", "20-24세", "25-29세", "30-34세", "35-39세", "40-44세", "45-49세", "50-54세", "55-59세", "60-64세", "65-69세", "70세 이상"];
    const ageData = ageGroupLabels.map(g => ({ age: g, male: 0, female: 0 }));

    const purposeCounts: Record<string, number> = {};
    const areaCounts: Record<string, number> = {};
    const transCounts: Record<string, number> = {};

    filteredDataset.forEach((row) => {
      if (activeSchema === "flowpop") {
        const hour = row.TIME_CD;
        const dong = row.ADMI_NM || "알수없음";
        dongAggregate[dong] = dongAggregate[dong] || 0;

        ages.forEach((age, idx) => {
          const mVal = Number(row[`M_${age}_CNT`]) || 0;
          const fVal = Number(row[`F_${age}_CNT`]) || 0;
          hourlyData[hour].male += mVal;
          hourlyData[hour].female += fVal;
          dongAggregate[dong] += mVal + fVal;
          totalMale += mVal;
          totalFemale += fVal;
          ageData[idx].male += mVal;
          ageData[idx].female += fVal;
        });
      } else {
        const count = Number(row.CNT) || 0;
        const hour = Number(row.D_TIME_CD) || 0;
        hourlyData[hour].total += count;

        const purposeCode = row.PURPOSE || "기타";
        purposeCounts[purposeCode] = (purposeCounts[purposeCode] || 0) + count;
        const transCode = row.TRANS_GB || "기타";
        transCounts[transCode] = (transCounts[transCode] || 0) + count;
        const destArea = row.D_CTY_NM || "알수없음";
        areaCounts[destArea] = (areaCounts[destArea] || 0) + count;
      }
    });

    let regionalData = [];
    if (activeSchema === "flowpop") {
      regionalData = Object.entries(dongAggregate)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);
    } else {
      regionalData = Object.entries(areaCounts)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);
    }

    const pieData = activeSchema === "flowpop"
      ? [
          { name: "남성", value: totalMale },
          { name: "여성", value: totalFemale }
        ]
      : Object.entries(transCounts).map(([k, v]) => {
          const tMap: any = { 0:"개인차량", 1:"노선버스", 2:"지하철", 3:"도보", 4:"고속버스", 5:"기차", 6:"기타" };
          return { name: tMap[k] || `코드 ${k}`, value: v };
        });

    const purposeMap: any = { 1:"퇴근", 2:"출근", 3:"등교", 4:"쇼핑", 5:"여가", 6:"의료", 7:"기타" };
    const extraData = activeSchema === "flowpop" 
      ? ageData 
      : Object.entries(purposeCounts).map(([k, v]) => ({ name: purposeMap[k] || `코드${k}`, value: v }));

    return { hourlyData, regionalData, pieData, extraData };
  }, [filteredDataset, activeSchema]);

  const COLORS = ["#3b82f6", "#ec4899", "#f59e0b", "#10b981", "#6366f1", "#a855f7", "#64748b"];

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
          <div className="mb-4">
            <h3 className="font-bold text-slate-800 text-base">
              {activeSchema === "flowpop" ? "시간대별 유동인구 추이" : "시간별 유입인구 현황"}
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.hourlyData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey="time" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }} />
                <Legend />
                {activeSchema === "flowpop" ? (
                  <>
                    <Line type="monotone" dataKey="male" name="남성" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="female" name="여성" stroke="#ec4899" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                  </>
                ) : (
                  <Line type="monotone" dataKey="total" name="총 유입량" stroke="#8b5cf6" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
          <div className="mb-4 flex justify-between">
            <h3 className="font-bold text-slate-800 text-base">주요 구역 순위 (Top 10)</h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={data.regionalData} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip cursor={{ fill: "#f1f5f9" }} contentStyle={{ borderRadius: "8px", border: "none" }} />
                <Bar dataKey="value" name="인구 수" radius={[0, 4, 4, 0]}>
                  {data.regionalData.map((_, i) => <Cell key={i} fill={activeSchema === "flowpop" ? "#4f46e5" : "#10b981"} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
          <h3 className="font-bold text-slate-800 text-base mb-1">
            {activeSchema === "flowpop" ? "성별 구성비" : "주요 이동수단 비중"}
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {data.pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)" }} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col lg:col-span-2">
          <h3 className="font-bold text-slate-800 text-base mb-4">
            {activeSchema === "flowpop" ? "연령대별 인구 밀도" : "요일 및 목적별 종합 유입인구"}
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.extraData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis dataKey={activeSchema === "flowpop" ? "age" : "name"} tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip cursor={{ fill: "#f1f5f9" }} contentStyle={{ borderRadius: "8px", border: "none" }} />
                <Legend />
                {activeSchema === "flowpop" ? (
                  <>
                    <Bar dataKey="male" stackId="a" name="남성" fill="#60a5fa" />
                    <Bar dataKey="female" stackId="a" name="여성" fill="#f472b6" radius={[4, 4, 0, 0]} />
                  </>
                ) : (
                  <Bar dataKey="value" name="목적 수" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
