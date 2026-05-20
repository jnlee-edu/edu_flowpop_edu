import { useMemo } from "react";
import { UserCheck, MapPin, Clock, UsersIcon, TrendingUp } from "lucide-react";
import { useAppContext } from "../AppContext";

export default function KpiSummary() {
  const { filteredDataset, activeSchema } = useAppContext();

  const metrics = useMemo(() => {
    let grandSum = 0;
    let peakAreaVal = 0, peakAreaName = "데이터 없음";
    let peakTimeVal = 0, peakTimeName = "-";
    let demographicVal = 0, demographicName = "데이터 없음";

    if (filteredDataset.length === 0) {
      return { total: 0, peakAreaName, peakAreaVal, peakTimeName, peakTimeVal, demographicName, demographicVal, pct: 0 };
    }

    if (activeSchema === "flowpop") {
      const dongSums: Record<string, number> = {};
      const hourSums: number[] = Array(24).fill(0);
      const ageSum = { Youth: 0, YoungAdult: 0, MiddleAge: 0, Senior: 0 };

      filteredDataset.forEach((row) => {
        let sum = 0;
        Object.keys(row).forEach((k) => {
          if (k.endsWith("_CNT")) {
            const val = Number(row[k]) || 0;
            sum += val;
            const ageVal = parseInt(k.split("_")[1]);
            if (ageVal <= 19) ageSum.Youth += val;
            else if (ageVal <= 39) ageSum.YoungAdult += val;
            else if (ageVal <= 59) ageSum.MiddleAge += val;
            else ageSum.Senior += val;
          }
        });
        grandSum += sum;
        const dong = row.ADMI_NM || "알수없음";
        dongSums[dong] = (dongSums[dong] || 0) + sum;
        hourSums[row.TIME_CD] += sum;
      });

      Object.entries(dongSums).forEach(([d, val]) => {
        if (val > peakAreaVal) { peakAreaVal = val; peakAreaName = d; }
      });
      hourSums.forEach((val, i) => {
        if (val > peakTimeVal) { peakTimeVal = val; peakTimeName = `${i}시 ~ ${i + 1}시`; }
      });
      
      const labels = { Youth: "청소년/10대", YoungAdult: "청년층(20-30대)", MiddleAge: "중장년층(40-50대)", Senior: "고령층(60대 이상)" };
      Object.entries(ageSum).forEach(([key, val]) => {
        if (val > demographicVal) { demographicVal = val; demographicName = labels[key as keyof typeof labels]; }
      });

    } else {
      const purposeSums: Record<string, number> = {};
      const areaSums: Record<string, number> = {};
      const hourSums: number[] = Array(24).fill(0);

      filteredDataset.forEach((row) => {
        const val = Number(row.CNT) || 0;
        grandSum += val;
        const purp = row.PURPOSE || "기타";
        purposeSums[purp] = (purposeSums[purp] || 0) + val;
        const area = row.D_CTY_NM || "알수없음";
        areaSums[area] = (areaSums[area] || 0) + val;
        hourSums[Number(row.D_TIME_CD) || 0] += val;
      });

      Object.entries(areaSums).forEach(([d, val]) => {
        if (val > peakAreaVal) { peakAreaVal = val; peakAreaName = d; }
      });
      hourSums.forEach((val, i) => {
        if (val > peakTimeVal) { peakTimeVal = val; peakTimeName = `${i}시 ~ ${i + 1}시`; }
      });

      const purpLabels: Record<string, string> = { 1: "출퇴근/업무", 2: "등교", 3: "쇼핑", 4: "관광/여가", 5: "의료/병원", 6: "기타 활동", "귀가": "귀가" };
      Object.entries(purposeSums).forEach(([p, val]) => {
        if (val > demographicVal) { demographicVal = val; demographicName = purpLabels[p] || `코드 ${p}`; }
      });
    }

    const pct = grandSum > 0 ? ((demographicVal / grandSum) * 100).toFixed(1) : "0";

    return { total: grandSum, peakAreaName, peakAreaVal, peakTimeName, peakTimeVal, demographicName, demographicVal, pct };
  }, [filteredDataset, activeSchema]);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <h3 className="text-slate-500 text-sm font-medium">총 유동인구</h3>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-3xl font-bold text-slate-800">
            {Math.round(metrics.total).toLocaleString()} 명
          </p>
          <p className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-2">
            <TrendingUp className="w-3 h-3" /> <span>필터링 누적합</span>
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <h3 className="text-slate-500 text-sm font-medium">최대 활성 지역</h3>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
            <MapPin className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-3xl font-bold text-slate-800 truncate">
            {metrics.peakAreaName}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {activeSchema === "flowpop" ? "누적인구: " : "유입인구: "}
            {Math.round(metrics.peakAreaVal).toLocaleString()}명
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <h3 className="text-slate-500 text-sm font-medium">피크 시간대</h3>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-3xl font-bold text-slate-800">{metrics.peakTimeName}</p>
          <p className="text-xs text-slate-500 mt-2">밀집 수치: {Math.round(metrics.peakTimeVal).toLocaleString()}명</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <h3 className="text-slate-500 text-sm font-medium">인구 구성 비율</h3>
          <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
            <UsersIcon className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-xl font-bold text-slate-800 truncate leading-tight whitespace-normal max-h-16">{metrics.demographicName}</p>
          <p className="text-xs text-slate-500 mt-2">
            {activeSchema === "flowpop" ? "군 점유율" : "목적 점유율"}: {metrics.pct}%
          </p>
        </div>
      </div>
    </div>
  );
}
