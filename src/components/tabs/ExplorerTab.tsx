import { useState, useMemo } from "react";
import { Search, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { useAppContext } from "../../AppContext";
import Papa from "papaparse";

export default function ExplorerTab() {
  const { filteredDataset, activeSchema } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [tablePage, setTablePage] = useState(1);
  const rowsPerPage = 10;

  const searchedData = useMemo(() => {
    if (!searchQuery.trim()) return filteredDataset;
    const term = searchQuery.toLowerCase();
    return filteredDataset.filter((row) => {
      if (activeSchema === "flowpop") {
        return (
          (row.CTY_NM || "").toLowerCase().includes(term) ||
          (row.ADMI_NM || "").toLowerCase().includes(term) ||
          String(row.TIME_CD).includes(term)
        );
      } else {
        return (
          (row.D_CTY_NM || "").toLowerCase().includes(term) ||
          (row.DOW || "").toLowerCase().includes(term) ||
          String(row.D_TIME_CD).includes(term)
        );
      }
    });
  }, [filteredDataset, activeSchema, searchQuery]);

  const totalRows = searchedData.length;
  const maxPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const safePage = Math.min(tablePage, maxPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const endIdx = Math.min(startIdx + rowsPerPage, totalRows);
  const pageData = searchedData.slice(startIdx, endIdx);

  const handleExport = () => {
    if (filteredDataset.length === 0) return;
    const csv = Papa.unparse(filteredDataset);
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Suwon_Population_Export_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 flex flex-col">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="font-bold text-slate-800 text-lg">데이터 탐색기 및 내보내기</h3>
        </div>
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <div className="relative flex-grow sm:flex-grow-0">
            <input
              type="text"
              placeholder="지역, 시간 등 검색..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setTablePage(1);
              }}
              className="w-full sm:w-64 bg-slate-100 border-none text-slate-700 rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
          <button
            onClick={handleExport}
            className="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-sm font-semibold transition"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">엑셀/CSV 추출</span>
          </button>
        </div>
      </div>

      <div className="flex-grow overflow-x-auto border border-slate-200 rounded-xl scrollbar-thin">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              {activeSchema === "flowpop" ? (
                <>
                  <th className="p-3">수집일자</th>
                  <th className="p-3">관할구역</th>
                  <th className="p-3">행정동</th>
                  <th className="p-3">시간대</th>
                  <th className="p-3">내/외 구분</th>
                  <th className="p-3 text-right">총합(명)</th>
                </>
              ) : (
                <>
                  <th className="p-3">기준연월</th>
                  <th className="p-3">요일구분</th>
                  <th className="p-3">도착지 시군구</th>
                  <th className="p-3">도착시간대</th>
                  <th className="p-3">이동목적</th>
                  <th className="p-3 text-right">유입 인구(명)</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">데이터가 없습니다.</td>
              </tr>
            ) : (
              pageData.map((row, i) => {
                if (activeSchema === "flowpop") {
                  let sum = 0;
                  Object.keys(row).forEach((k) => {
                    if (k.endsWith("_CNT")) sum += Number(row[k]) || 0;
                  });
                  return (
                    <tr key={i} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-medium text-slate-500">{row.ETL_YMD || "-"}</td>
                      <td className="p-3 font-semibold text-slate-800">{row.CTY_NM || "-"}</td>
                      <td className="p-3 font-medium text-slate-700">{row.ADMI_NM || "-"}</td>
                      <td className="p-3">{row.TIME_CD || 0}시</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${row.FORN_GB === "F" ? "bg-amber-100 text-amber-800" : "bg-blue-100 text-blue-800"}`}>
                          {row.FORN_GB === "F" ? "외국인" : "내국인"}
                        </span>
                      </td>
                      <td className="p-3 text-right font-bold text-slate-900">{Math.round(sum).toLocaleString()} 명</td>
                    </tr>
                  );
                } else {
                  return (
                    <tr key={i} className="hover:bg-slate-50 transition">
                      <td className="p-3 font-medium text-slate-500">{row.ETLYM || "-"}</td>
                      <td className="p-3 font-semibold text-slate-800">{row.DOW || "-"}요일</td>
                      <td className="p-3 font-medium text-slate-700">{row.D_CTY_NM || "-"}</td>
                      <td className="p-3">{row.D_TIME_CD || 0}시</td>
                      <td className="p-3"><span className="px-2 py-0.5 text-[11px] font-semibold bg-violet-100 text-violet-800 rounded-full">코드 {row.PURPOSE}</span></td>
                      <td className="p-3 text-right font-bold text-slate-900">{Math.round(row.CNT || 0).toLocaleString()} 명</td>
                    </tr>
                  );
                }
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
        <span className="text-xs text-slate-400">
          총 {totalRows.toLocaleString()}개 중 {startIdx + 1} - {endIdx} 표시
        </span>
        <div className="flex space-x-1">
          <button onClick={() => setTablePage((p) => Math.max(1, p - 1))} disabled={safePage === 1} className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3.5 py-1.5 text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 rounded-lg">
            {safePage} / {maxPages}
          </span>
          <button onClick={() => setTablePage((p) => Math.min(maxPages, p + 1))} disabled={safePage === maxPages} className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
