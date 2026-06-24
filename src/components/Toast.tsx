import React from "react";
import { useApp } from "../context/AppContext.tsx";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export const Toast: React.FC = () => {
  const { toast } = useApp();

  if (!toast) return null;

  const bgMap = {
    success: "bg-emerald-50 border-emerald-200 text-emerald-800",
    error: "bg-rose-50 border-rose-200 text-rose-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
  };

  const iconMap = {
    success: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
    error: <AlertCircle className="h-5 w-5 text-rose-500" />,
    info: <Info className="h-5 w-5 text-blue-500" />,
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm w-full glass-panel p-4 flex items-start space-x-3 transition-all duration-300 transform translate-y-0 animate-slide-up shadow-xl">
      <div className="flex-shrink-0 mt-0.5">
        {iconMap[toast.type]}
      </div>
      <div className="flex-1">
        <h5 className="font-semibold text-sm capitalize text-gray-950">{toast.type}</h5>
        <p className="text-xs text-gray-600 mt-0.5 font-medium">{toast.message}</p>
      </div>
    </div>
  );
};
