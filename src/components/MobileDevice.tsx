import { ReactNode, useState, useEffect } from "react";
import {
  Wifi,
  Battery,
  Maximize2,
  Minimize2,
  Smartphone,
  Info
} from "lucide-react";
import { motion } from "motion/react";

interface MobileDeviceProps {
  children: ReactNode;
}

export default function MobileDevice({ children }: MobileDeviceProps) {
  const [useSimulator, setUseSimulator] = useState<boolean>(true);
  const [time, setTime] = useState<string>("");

  // Update clock inside simulator
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit"
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000 * 60);
    return () => clearInterval(interval);
  }, []);

  if (!useSimulator) {
    return (
      <div className="w-full min-h-screen bg-slate-100 flex flex-col">
        {/* Full-view toggler header */}
        <div className="bg-slate-950 text-white p-2.5 px-4 flex items-center justify-between shadow-sm border-b border-white/5 select-none print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
            <span className="text-xs font-black tracking-widest uppercase font-mono text-indigo-400">
              LemburKu Web-PWA Active
            </span>
          </div>
          <button
            onClick={() => setUseSimulator(true)}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 font-bold text-[10px] rounded flex items-center gap-1 transition-all"
          >
            <Smartphone size={12} />
            Aktifkan Simulator Mobile
          </button>
        </div>

        {/* Complete window body */}
        <div className="flex-1 p-4 md:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 bg-gradient-to-br from-indigo-50/70 via-slate-100/60 to-violet-50/70 flex flex-col items-center justify-center p-4">
      {/* 1. Toggle bar above phone */}
      <div className="mb-4 text-center max-w-sm w-full space-y-2 select-none print:hidden">
        <div className="flex items-center justify-between bg-white/70 backdrop-blur-md p-2.5 rounded-2xl border border-white/80 shadow-xs">
          <span className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
            <Smartphone size={14} className="text-indigo-600" />
            LemburKu Mobile Simulator
          </span>
          <button
            onClick={() => setUseSimulator(false)}
            className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] rounded-lg shadow-sm transition-all flex items-center gap-1"
          >
            <Maximize2 size={10} />
            Mode Layar Penuh
          </button>
        </div>
      </div>

      {/* 2. Interactive Premium Phone Shell Wrapper */}
      <div className="relative mx-auto bg-slate-950 rounded-[44px] p-3 shadow-2xl shadow-indigo-200/50 border-4 border-slate-900/90 w-full max-w-[364px] min-h-[760px] flex flex-col">
        {/* Dynamic Notch / Island */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-950 rounded-full z-30 flex items-center justify-between px-3 select-none">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-900" />
          <div className="w-4 h-1 bg-slate-900 rounded-full" />
        </div>

        {/* Screen Bezel */}
        <div className="relative bg-white flex-1 rounded-[34px] overflow-hidden flex flex-col border border-slate-900/10 shadow-inner">
          {/* Virtual Top Status Bar */}
          <div className="bg-white px-5 pt-3 pb-1 flex justify-between items-center text-[11px] font-bold text-slate-800 select-none z-20">
            <span>{time}</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] tracking-tight font-black uppercase text-indigo-750 bg-indigo-50 px-1 rounded">5G</span>
              <Wifi size={12} className="text-slate-800" />
              <Battery size={14} className="text-slate-850" />
            </div>
          </div>

          {/* Core Embedded Mobile App Content */}
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {children}
          </div>

          {/* Virtual iOS Bottom Indicator */}
          <div className="bg-white py-2 flex items-center justify-center select-none">
            <div className="w-28 h-1 bg-slate-300 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
