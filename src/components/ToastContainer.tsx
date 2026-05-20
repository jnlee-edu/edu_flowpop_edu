import { useAppContext } from "../AppContext";
import { CheckCircle, AlertCircle, Info } from "lucide-react";
import { cn } from "../lib/utils";

export default function ToastContainer() {
  const { toasts } = useAppContext();

  return (
    <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "p-4 rounded-xl shadow-lg border text-xs max-w-sm pointer-events-auto transition-all duration-300 flex items-start gap-3 bg-white",
            t.type === "success" && "border-emerald-100 text-emerald-800",
            t.type === "error" && "border-rose-100 text-rose-800",
            t.type === "info" && "border-blue-100 text-blue-800"
          )}
        >
          <div className="flex-shrink-0">
            {t.type === "success" && <CheckCircle className="w-5 h-5 text-emerald-500" />}
            {t.type === "error" && <AlertCircle className="w-5 h-5 text-rose-500" />}
            {t.type === "info" && <Info className="w-5 h-5 text-blue-500" />}
          </div>
          <div>
            <h5 className="font-bold text-slate-800">{t.title}</h5>
            <p className="text-slate-500 mt-0.5">{t.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
