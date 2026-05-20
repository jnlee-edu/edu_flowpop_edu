import { useRef, useState, useMemo, DragEvent } from "react";
import { FileSpreadsheet, SlidersHorizontal, RotateCcw, CheckCircle2, Info } from "lucide-react";
import { useAppContext } from "../AppContext";
import { parseCSV } from "../lib/data";
import { cn } from "../lib/utils";

export default function Sidebar() {
  const {
    rawDataset,
    activeSchema,
    setActiveSchema,
    setSchemaBadge,
    filename,
    setFilename,
    setRawDataset,
    filters,
    setFilters,
    addToast,
  } = useAppContext();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const gus = useMemo(() => {
    if (activeSchema !== "flowpop") return [];
    return Array.from(new Set(rawDataset.map((r) => r.CTY_NM).filter(Boolean))).sort() as string[];
  }, [rawDataset, activeSchema]);

  const dongs = useMemo(() => {
    if (activeSchema !== "flowpop") return [];
    let filtered = rawDataset;
    if (filters.gu !== "ALL") {
      filtered = filtered.filter((r) => r.CTY_NM === filters.gu);
    }
    return Array.from(new Set(filtered.map((r) => r.ADMI_NM).filter(Boolean))).sort() as string[];
  }, [rawDataset, activeSchema, filters.gu]);

  const handleFile = async (file: File) => {
    try {
      const data = await parseCSV(file);
      if (data.length > 0) {
        const firstRow = data[0];
        let valid = false;

        if (firstRow.ADMI_NM !== undefined || firstRow.CTY_NM !== undefined || firstRow.ADMI_CD !== undefined) {
          setActiveSchema("flowpop");
          setSchemaBadge("수원 지역 데이터");
          valid = true;
        } else if (firstRow.PURPOSE !== undefined || firstRow.D_CTY_NM !== undefined || firstRow.DOW !== undefined) {
          setActiveSchema("inflow");
          setSchemaBadge("타입 B 데이터");
          valid = true;
        }

        if (valid) {
          setRawDataset(data);
          setFilename(file.name);
          setFilters({ gu: "ALL", dong: "ALL", dow: "ALL", forn: "ALL", timeStart: 0, timeEnd: 23 });
          addToast("분석 적합성 완료", `${data.length.toLocaleString()}개 레코드를 고속 분석하였습니다.`, "success");
        } else {
          addToast("인식 불가 포맷", "지원하지 않는 CSV 포맷 구조입니다.", "error");
        }
      }
    } catch (err) {
      addToast("오류 발생", "파일을 읽는 중에 에러가 생겼습니다.", "error");
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <aside className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-6">
      {/* Drop Zone */}
      <div
        className={cn(
          "bg-white rounded-3xl border border-slate-200 p-6 text-center transition",
          isDragOver ? "border-indigo-500 bg-indigo-50" : "hover:border-indigo-400"
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full mb-3">
            <FileSpreadsheet className="w-8 h-8" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800">CSV 데이터 가져오기</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-[200px] mx-auto leading-relaxed">
            수원 유동인구 CSV 파일 또는 목적별 유입인구 파일을 끌어서 놓으세요.
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-3 text-xs text-indigo-600 font-semibold hover:text-indigo-800 underline"
          >
            컴퓨터에서 파일 찾기
          </button>
          <input
            type="file"
            accept=".csv"
            className="hidden"
            ref={fileInputRef}
            onChange={(e) => e.target.files && handleFile(e.target.files[0])}
          />
        </div>
        
        {rawDataset.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-100 text-left">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span className="text-xs font-semibold text-slate-700 truncate block max-w-[180px]">
                {filename}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              {rawDataset.length.toLocaleString()}개 행 로드됨
            </span>
          </div>
        )}
      </div>

      {/* Filters Base */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col gap-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm sm:text-base">
            <SlidersHorizontal className="w-4 h-4 text-indigo-500" />
            분석 데이터 필터
          </h3>
          <button
            onClick={() => {
              setFilters({ gu: "ALL", dong: "ALL", dow: "ALL", forn: "ALL", timeStart: 0, timeEnd: 23 });
              addToast("필터 최적화", "모든 검색 필터가 기본값으로 복원되었습니다.", "info");
            }}
            className="text-xs text-slate-400 hover:text-indigo-600 transition flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> 초기화
          </button>
        </div>

        {activeSchema === "flowpop" && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                구 단위 선택
              </label>
              <select
                value={filters.gu}
                onChange={(e) => setFilters({ ...filters, gu: e.target.value, dong: "ALL" })}
                className="w-full bg-slate-100 border-none text-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">전체 구</option>
                {gus.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                동 단위 선택
              </label>
              <select
                value={filters.dong}
                onChange={(e) => setFilters({ ...filters, dong: e.target.value })}
                className="w-full bg-slate-100 border-none text-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="ALL">전체 동</option>
                {dongs.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </>
        )}

        {activeSchema === "inflow" && (
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              요일 선택
            </label>
            <select
              value={filters.dow}
              onChange={(e) => setFilters({ ...filters, dow: e.target.value })}
              className="w-full bg-slate-100 border-none text-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">전체 요일</option>
              {["월", "화", "수", "목", "금", "토", "일"].map((d) => (
                <option key={d} value={d}>{d}요일</option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            내/외국인 구분
          </label>
          <div className="grid grid-cols-3 gap-2">
            {["ALL", "N", "F"].map((val) => (
              <button
                key={val}
                onClick={() => setFilters({ ...filters, forn: val })}
                className={cn(
                  "px-4 py-2 text-xs font-bold rounded-xl border transition-colors",
                  filters.forn === val
                    ? "bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm"
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                )}
              >
                {val === "ALL" ? "전체" : val === "N" ? "내국인" : "외국인"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              시간대 필터
            </label>
            <span className="text-xs font-bold text-indigo-600">
              {String(filters.timeStart).padStart(2, "0")}시 ~ {String(filters.timeEnd).padStart(2, "0")}시
            </span>
          </div>
          <div className="flex items-center space-x-2 mt-1">
            <input
              type="range"
              min="0"
              max="23"
              value={filters.timeStart}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setFilters({ ...filters, timeStart: Math.min(val, filters.timeEnd) });
              }}
              className="w-full accent-indigo-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-xs text-slate-400">~</span>
            <input
              type="range"
              min="0"
              max="23"
              value={filters.timeEnd}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                setFilters({ ...filters, timeEnd: Math.max(val, filters.timeStart) });
              }}
              className="w-full accent-indigo-600 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        <div className="text-[11px] text-slate-400 bg-slate-50 p-3 rounded-lg border border-slate-100">
          <div className="font-semibold text-slate-500 mb-1 flex items-center gap-1">
            <Info className="w-3.5 h-3.5" /> 데이터 스키마 알림
          </div>
          <span>
            {activeSchema === "flowpop"
              ? "현재 수원시 행정동별 유동인구 규격이 활성화되어 있습니다."
              : "현재 목적별 유입인구(타입 B) 규격이 활성화되어 있습니다."}
          </span>
        </div>
      </div>
    </aside>
  );
}
