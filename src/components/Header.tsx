import { useRef, ChangeEvent } from "react";
import { BarChart3, Upload } from "lucide-react";
import { useAppContext } from "../AppContext";
import { parseCSV } from "../lib/data";

export default function Header() {
  const { setRawDataset, setActiveSchema, schemaBadge, setSchemaBadge, setFilename, addToast, setFilters } = useAppContext();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      try {
        const data = await parseCSV(file);
        if (data.length > 0) {
          const firstRow = data[0];
          let valid = false;

          if (firstRow.ADMI_NM !== undefined || firstRow.CTY_NM !== undefined || firstRow.ADMI_CD !== undefined) {
            setActiveSchema("flowpop");
            setSchemaBadge("실제 수원 데이터 로드됨");
            valid = true;
          } else if (firstRow.PURPOSE !== undefined || firstRow.D_CTY_NM !== undefined || firstRow.DOW !== undefined) {
            setActiveSchema("inflow");
            setSchemaBadge("규격서 타입B 데이터 로드됨");
            valid = true;
          }

          if (valid) {
            setRawDataset(data);
            setFilename(file.name);
            setFilters({
              gu: "ALL",
              dong: "ALL",
              dow: "ALL",
              forn: "ALL",
              timeStart: 0,
              timeEnd: 23,
            });
            addToast("분석 적합성 완료", `${data.length.toLocaleString()}개 레코드를 고속 분석하였습니다.`, "success");
          } else {
            addToast("인식 불가 포맷", "지원하지 않는 CSV 포맷 구조입니다.", "error");
          }
        }
      } catch (err) {
        addToast("오류 발생", "파일을 읽는 중에 에러가 생겼습니다.", "error");
      }
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-sm">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
              경기도 스마트 인구 분석 대시보드
              <span className="text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 px-3 py-1 rounded-full ml-2">
                {schemaBadge}
              </span>
            </h1>
            <p className="text-sm text-slate-500 hidden sm:block mt-0.5">
              Gyeonggido Big Data Population Analytics
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-6">
          <span className="text-sm text-slate-500 hidden md:block font-medium">기준: 2026년 03월 데이터 분석</span>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-full text-sm font-bold transition duration-150 shadow-sm"
          >
            <Upload className="w-4 h-4" />
            <span>새로운 CSV 데이터 로드</span>
          </button>
          <input
            type="file"
            accept=".csv"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileSelect}
          />
        </div>
      </div>
    </header>
  );
}
