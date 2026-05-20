import { useState } from "react";
import { Sparkles, Wand2, ShieldAlert } from "lucide-react";
import { useAppContext } from "../../AppContext";

export default function AiReportTab() {
  const { filteredDataset, activeSchema, filters, addToast } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [reportHtml, setReportHtml] = useState<string | null>(null);

  const metaSource = activeSchema === "flowpop" ? "수원시 행정동별 유동인구" : "이동목적별 시군구간 유입인구";
  let metaFilter = "";
  if (activeSchema === "flowpop") {
    metaFilter = `${filters.gu === "ALL" ? "전체 구" : filters.gu} / ${filters.dong === "ALL" ? "전체 동" : filters.dong} / ${filters.timeStart}시~${filters.timeEnd}시`;
  } else {
    metaFilter = `${filters.dow === "ALL" ? "전체 요일" : filters.dow + "요일"} / ${filters.timeStart}시~${filters.timeEnd}시`;
  }

  let totalPop = 0;
  if (activeSchema === "flowpop") {
    filteredDataset.forEach((r) => {
      Object.keys(r).forEach((k) => {
        if (k.endsWith("_CNT")) totalPop += Number(r[k]) || 0;
      });
    });
  } else {
    filteredDataset.forEach((r) => { totalPop += Number(r.CNT) || 0; });
  }

  const metaDominant = activeSchema === "flowpop"
    ? `${filters.gu !== "ALL" ? filters.gu : "수원시 관할구역"}`
    : "개인차량 및 통근 위주";


  const handleGenerate = async () => {
    setLoading(true);
    setReportHtml(null);

    let summaryString = "";
    if (activeSchema === "flowpop") {
      let mSum = 0, fSum = 0;
      let ageSum = { "10대": 0, "20-30대": 0, "40-50대": 0, "60대이상": 0 };

      filteredDataset.slice(0, 100).forEach((r) => {
        Object.keys(r).forEach((k) => {
          if (k.startsWith("M_")) {
            mSum += r[k];
            const age = parseInt(k.split("_")[1]);
            if (age <= 19) ageSum["10대"] += r[k];
            else if (age <= 39) ageSum["20-30대"] += r[k];
            else if (age <= 59) ageSum["40-50대"] += r[k];
            else ageSum["60대이상"] += r[k];
          }
          if (k.startsWith("F_")) {
            fSum += r[k];
            const age = parseInt(k.split("_")[1]);
            if (age <= 19) ageSum["10대"] += r[k];
            else if (age <= 39) ageSum["20-30대"] += r[k];
            else if (age <= 59) ageSum["40-50대"] += r[k];
            else ageSum["60대이상"] += r[k];
          }
        });
      });

      summaryString = `
[데이터 포맷]: 수원시 행정구역 유동인구 데이터
[남성 총인밀량]: ${mSum} 명
[여성 총인밀량]: ${fSum} 명
[연령대 분포]: 10대(${ageSum["10대"]}명), 20-30대(${ageSum["20-30대"]}명), 40-50대(${ageSum["40-50대"]}명), 60대이상(${ageSum["60대이상"]}명)
[지리학적 필터 범위]: ${filters.gu !== "ALL" ? filters.gu : "수원시 전체 관할"}
[시간 설정 범위]: ${filters.timeStart}시 ~ ${filters.timeEnd}시`;
    } else {
      let purposeBreakdown: any = {};
      filteredDataset.slice(0, 100).forEach((r) => {
        const p = r.PURPOSE || "기타";
        purposeBreakdown[p] = (purposeBreakdown[p] || 0) + (r.CNT || 0);
      });
      summaryString = `
[데이터 포맷]: 이동목적별 유입인구 데이터
[요일 현황]: ${filters.dow !== "ALL" ? filters.dow + "요일" : "주중/주말 통합"}
[시간 설정 범위]: ${filters.timeStart}시 ~ ${filters.timeEnd}시
[이동 목적 분포 요약]: ${JSON.stringify(purposeBreakdown)}`;
    }

    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary: summaryString }),
      });

      if (!res.ok) throw new Error("API 요청 실패");

      const data = await res.json();
      
      let html = data.text
        .replace(/### (.*)/g, '<h4 class="text-base font-bold text-violet-400 mt-5 mb-2">$1</h4>')
        .replace(/## (.*)/g, '<h3 class="text-lg font-bold text-white border-l-4 border-violet-500 pl-2.5 mt-6 mb-3">$1</h3>')
        .replace(/# (.*)/g, '<h2 class="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-300 border-b border-slate-800 pb-2 mt-8 mb-4">$1</h2>')
        .replace(/\*\*(.*?)\*\*/g, '<strong class="text-indigo-300">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em class="text-slate-400">$1</em>')
        .replace(/- (.*)/g, '<li class="ml-4 list-disc text-slate-300">$1</li>')
        .replace(/\n\n/g, '<p class="my-3 leading-relaxed text-slate-300"></p>');

      setReportHtml(html);
      addToast("AI 리포트 작성 성공", "데이터 정밀 컨설팅 보고서 작성이 완성되었습니다.", "success");
    } catch (error) {
      addToast("보고서 작성 실패", "AI 분석에 실패했습니다. API 키가 설정되어 있는지 확인하세요.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-5 border-b border-slate-100 mb-6 gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-lg">AI 스마트 인구 분석 리포터</h3>
            <p className="text-xs text-slate-400">Gemini 엔진을 사용하여 현재 인구 통계 데이터의 맥락을 진단하고 리포트를 생성합니다.</p>
          </div>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="flex items-center space-x-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-sm transition disabled:opacity-50"
        >
          <Wand2 className="w-4 h-4" />
          <span>{loading ? "분석 중..." : "AI 보고서 분석 실행"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[450px]">
        <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/60 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-sm text-slate-700 uppercase tracking-wider">AI 분석 메타데이터</h4>
            <div className="space-y-3">
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">데이터 소스</span>
                <p className="text-xs font-semibold text-slate-700 mt-0.5 truncate">{metaSource}</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">필터링 상태 범위</span>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">{metaFilter}</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">관찰 인구 규모</span>
                <p className="text-xs font-bold text-indigo-600 mt-0.5">{Math.round(totalPop).toLocaleString()}명</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">지배적 트래픽 특성</span>
                <p className="text-xs font-semibold text-slate-700 mt-0.5">{metaDominant}</p>
              </div>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-200 mt-5">
            <div className="flex items-center gap-1 text-slate-400 text-[10px] mb-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>데이터 프라이버시 안전</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              로컬 추출 요약 통계값만 AI에 전달되므로 원본 데이터 유출 없이 안전합니다.
            </p>
          </div>
        </div>

        <div className="lg:col-span-3 bg-slate-900 text-slate-100 rounded-xl p-6 overflow-y-auto max-h-[500px] border border-slate-800 shadow-inner flex flex-col scrollbar-thin">
          {!loading && !reportHtml && (
            <div className="flex flex-col items-center justify-center m-auto text-center py-12">
              <div className="p-4 bg-slate-800 text-indigo-400 rounded-full mb-4 animate-bounce">
                <Sparkles className="w-8 h-8" />
              </div>
              <h4 className="font-bold text-lg text-slate-200">데이터 정밀 진단 준비 완료</h4>
              <p className="text-sm text-slate-400 max-w-md mt-2 leading-relaxed">
                'AI 보고서 분석 실행' 버튼을 클릭하면, 현재 선택된 세부 필터 정보를 기반으로 전문 분석 리포트가 생성됩니다.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center m-auto py-12">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
              <h4 className="font-bold text-base text-slate-200">Gemini AI 보고서 작성 중...</h4>
              <p className="text-xs text-slate-400 mt-2">지표 대조, 시간 분석 및 공간 트래픽 컨설팅을 수행하고 있습니다.</p>
            </div>
          )}

          {reportHtml && !loading && (
            <div
              className="text-slate-300 leading-relaxed text-sm space-y-4"
              dangerouslySetInnerHTML={{ __html: reportHtml }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
