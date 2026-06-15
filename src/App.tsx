import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  FilePlus2,
  Sparkles,
  BookOpen,
  Menu as MenuIcon,
  CheckSquare,
  Users,
  FolderLock,
  User,
  LogOut,
  Settings,
  Bell,
  CheckCircle,
  Building
} from "lucide-react";

import MobileDevice from "./components/MobileDevice";
import BerandaSec from "./components/BerandaSec";
import UsulanSec from "./components/UsulanSec";
import ApprovalSec from "./components/ApprovalSec";
import AsistenSec from "./components/AsistenSec";
import RekapSec from "./components/RekapSec";
import KelengkapanSec from "./components/KelengkapanSec";
import PegawaiSec from "./components/PegawaiSec";

import {
  Employee,
  OvertimeProposal,
  DocumentChecklist,
  PRESET_EMPLOYEES,
  INITIAL_OVERTIME_DATA
} from "./types";

export default function App() {
  // Shared States initialized with LocalStorage fallbacks or preloads
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem("lk_employees");
    return saved ? JSON.parse(saved) : PRESET_EMPLOYEES;
  });

  const [currentUser, setCurrentUser] = useState<Employee>(() => {
    const saved = localStorage.getItem("lk_current_user");
    return saved ? JSON.parse(saved) : PRESET_EMPLOYEES[0]; // Budi Santoso
  });

  const [allProposals, setAllProposals] = useState<OvertimeProposal[]>(() => {
    const saved = localStorage.getItem("lk_proposals");
    return saved ? JSON.parse(saved) : INITIAL_OVERTIME_DATA;
  });

  const [allKelengkapan, setAllKelengkapan] = useState<DocumentChecklist[]>(() => {
    const saved = localStorage.getItem("lk_kelengkapan");
    return saved ? JSON.parse(saved) : [
      {
        idKelengkapan: "KLK-201",
        bulan: "Mei",
        tahun: 2026,
        timKerja: "Tim Tata Operasional & Rumah Tangga",
        linkNotaDinas: "https://drive.google.com/sample_nd",
        linkSptjm: "https://drive.google.com/sample_sptjm",
        statusVerifikasi: "Disetujui"
      }
    ];
  });

  // Active Bottom Tab: "beranda" | "ajukan" | "asisten" | "rekap" | "menu"
  const [activeTab, setActiveTab] = useState<"beranda" | "ajukan" | "asisten" | "rekap" | "menu">("beranda");

  // Secondary sub-views inside "Menu"
  const [menuSubView, setMenuSubView] = useState<"none" | "approval" | "kelengkapan" | "pegawai">("none");

  // Write variables to LocalStorage on modifications
  useEffect(() => {
    localStorage.setItem("lk_employees", JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem("lk_current_user", JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("lk_proposals", JSON.stringify(allProposals));
  }, [allProposals]);

  useEffect(() => {
    localStorage.setItem("lk_kelengkapan", JSON.stringify(allKelengkapan));
  }, [allKelengkapan]);

  // Handle switching active simulator user
  const handleSelectUser = (emp: Employee) => {
    setCurrentUser(emp);
    // Reset view bounds to avoid permission gaps
    setActiveTab("beranda");
    setMenuSubView("none");
  };

  // Submit Overtime (Usulan)
  const handleSubmitProposal = (proposalData: Omit<OvertimeProposal, "idLembur" | "timestamp" | "statusKetuaTim" | "statusAkhir">) => {
    const newProposal: OvertimeProposal = {
      ...proposalData,
      idLembur: `LMB-${100 + allProposals.length + 1}`,
      timestamp: new Date().toISOString(),
      statusKetuaTim: "Menunggu Approval",
      statusAkhir: "Menunggu Approval Ketua Tim"
    };

    setAllProposals((prev) => [newProposal, ...prev]);
  };

  // Cancel/Delete Proposal
  const handleDeleteProposal = (idLembur: string) => {
    if (confirm("Apakah Anda yakin ingin membatalkan usulan lembur ini?")) {
      setAllProposals((prev) => prev.filter((p) => p.idLembur !== idLembur));
    }
  };

  // Approve/Disapprove Overtime Proposal (evaluation by coordinator)
  const handleApproveProposal = (
    idLembur: string,
    approved: boolean,
    adjustedHour?: number,
    notes?: string
  ) => {
    setAllProposals((prev) =>
      prev.map((p) => {
        if (p.idLembur === idLembur) {
          const statusKetua = approved ? "Disetujui" : "Ditolak";
          const statusAkhirVal = approved ? "Final Disetujui" : "Ditolak";
          return {
            ...p,
            statusKetuaTim: statusKetua,
            statusAkhir: statusAkhirVal,
            adjustedJam: adjustedHour,
            catatanApproval: notes || undefined
          };
        }
        return p;
      })
    );
  };

  // Submit Folder Dossiers
  const handleSubmitKelengkapan = (
    newDoc: Omit<DocumentChecklist, "idKelengkapan" | "statusVerifikasi">
  ) => {
    const freshDoc: DocumentChecklist = {
      ...newDoc,
      idKelengkapan: `KLK-${200 + allKelengkapan.length + 1}`,
      statusVerifikasi: "Menunggu Verifikasi"
    };
    setAllKelengkapan((prev) => [freshDoc, ...prev]);
  };

  // Verify Folder Dossiers
  const handleVerifyKelengkapan = (
    idKelengkapan: string,
    status: "Disetujui" | "Perbaikan",
    feedback?: string
  ) => {
    setAllKelengkapan((prev) =>
      prev.map((d) => {
        if (docMatchId(d.idKelengkapan, idKelengkapan)) {
          return {
            ...d,
            statusVerifikasi: status,
            catatanVerifikator: feedback
          };
        }
        return d;
      })
    );
  };

  // Safe helper key lookup
  const docMatchId = (aid: string, bid: string) => {
    return aid.trim().toLowerCase() === bid.trim().toLowerCase();
  };

  // Personnel sandboxing handlers
  const handleAddEmployee = (emp: Employee) => {
    setEmployees((prev) => [...prev, emp]);
  };

  const handleUpdateEmployee = (id: string, updated: Partial<Employee>) => {
    setEmployees((prev) =>
      prev.map((e) => (e.idPegawai === id ? { ...e, ...updated } : e))
    );
  };

  const handleDeleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.idPegawai !== id));
  };

  // Check coordinator permission level
  const isSuper = currentUser.role === "Super Admin";
  const isManager = currentUser.role === "Ketua Tim Kerja" || isSuper;

  // Active section renderer
  const renderCoreScreen = () => {
    // If inside a menu subview, show it first
    if (activeTab === "menu" && menuSubView !== "none") {
      switch (menuSubView) {
        case "approval":
          return (
            <ApprovalSec
              currentUser={currentUser}
              allProposals={allProposals}
              onApproveProposal={handleApproveProposal}
            />
          );
        case "kelengkapan":
          return (
            <KelengkapanSec
              currentUser={currentUser}
              allKelengkapan={allKelengkapan}
              onSubmitKelengkapan={handleSubmitKelengkapan}
              onVerifyKelengkapan={isSuper ? handleVerifyKelengkapan : undefined}
            />
          );
        case "pegawai":
          return (
            <PegawaiSec
              currentUser={currentUser}
              employees={employees}
              onAddEmployee={handleAddEmployee}
              onUpdateEmployee={handleUpdateEmployee}
              onDeleteEmployee={handleDeleteEmployee}
            />
          );
        default:
          break;
      }
    }

    switch (activeTab) {
      case "beranda":
        return (
          <BerandaSec
            currentUser={currentUser}
            employees={employees}
            allProposals={allProposals}
            onSelectUser={handleSelectUser}
          />
        );
      case "ajukan":
        return (
          <UsulanSec
            currentUser={currentUser}
            allProposals={allProposals}
            onSubmitProposal={handleSubmitProposal}
            onDeleteProposal={handleDeleteProposal}
          />
        );
      case "asisten":
        return <AsistenSec />;
      case "rekap":
        return <RekapSec currentUser={currentUser} allProposals={allProposals} />;
      case "menu":
        return renderMainMenuOptions();
      default:
        return <div className="p-4 text-center">Screen not configured</div>;
    }
  };

  // Custom menu screen aggregator
  const renderMainMenuOptions = () => (
    <div className="space-y-4 max-h-[calc(100vh-210px)] md:max-h-[640px] overflow-y-auto pr-1">
      {/* Settings Info Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
          <User size={18} />
        </div>
        <div>
          <h5 className="font-bold text-slate-800 text-xs">Aparatur Logged In</h5>
          <p className="text-[10px] text-slate-400 font-mono mt-0.5">{currentUser.idPegawai}</p>
          <div className="flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 mt-1.5 font-bold w-fit">
            <Building size={11} />
            <span>{currentUser.role}</span>
          </div>
        </div>
      </div>

      {/* Grid of actions depending on roles */}
      <h6 className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">
        Akses Fungsional Peran
      </h6>

      <div className="grid grid-cols-2 gap-2.5">
        {/* Disposisi Approval (Coordinator tab) */}
        {isManager && (
          <button
            onClick={() => setMenuSubView("approval")}
            className="bg-white hover:bg-slate-50 border border-slate-200 p-3.5 rounded-xl shrink-0 text-left flex flex-col items-start gap-1.5 transition-all shadow-xs"
          >
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 border border-amber-100">
              <CheckSquare size={16} />
            </div>
            <h5 className="font-bold text-slate-800 text-xs mt-1">Disposisi Approval</h5>
            <p className="text-[9px] text-slate-400 leading-tight">Review pengajuan lembur tim</p>
          </button>
        )}

        {/* Berkas Dossiers */}
        <button
          onClick={() => setMenuSubView("kelengkapan")}
          className="bg-white hover:bg-slate-50 border border-slate-200 p-3.5 rounded-xl shrink-0 text-left flex flex-col items-start gap-1.5 transition-all shadow-xs"
        >
          <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 border border-purple-100">
            <FolderLock size={16} />
          </div>
          <h5 className="font-bold text-slate-800 text-xs mt-1">SPTJM & Berkas</h5>
          <p className="text-[9px] text-slate-400 leading-tight">Kompilasi dokumen kelengkapan bulanan</p>
        </button>

        {/* Pegawai listing (Coordinator/Admin option) */}
        {isManager && (
          <button
            onClick={() => setMenuSubView("pegawai")}
            className="bg-white hover:bg-slate-50 border border-slate-200 p-3.5 rounded-xl shrink-0 text-left flex flex-col items-start gap-1.5 transition-all shadow-xs"
          >
            <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600 border border-indigo-100">
              <Users size={16} />
            </div>
            <h5 className="font-bold text-slate-800 text-xs mt-1">Direktori Pegawai</h5>
            <p className="text-[9px] text-slate-400 leading-tight">Kelola aparatur & sandbox role</p>
          </button>
        )}
      </div>

      {/* Information block */}
      <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-slate-500 text-[10px] leading-relaxed">
        <p className="font-bold text-slate-700">📌 Panduan Uang Lembur Kemenkes RI:</p>
        <p className="mt-1">
          Berdasarkan Peraturan Direktur Jenderal maupun PMK Keuangan, pengusulan penugasan lembur harus diajukan secara resmi dan disetujui Ketua Tim Kerja sebagai KPA administratif terkait. Batas jam usulan bulanan adalah maksimal 40 jam per pegawai.
        </p>
      </div>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-slate-50">
      <MobileDevice>
        {/* Core application body wrapper */}
        <div className="flex-1 flex flex-col bg-slate-50 overflow-hidden">
          {/* Virtual Mobile Top Header with app logotype */}
          <div className="bg-white border-b border-indigo-100 px-4 py-2.5 flex items-center justify-between shadow-xs shrink-0 select-none">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm border border-indigo-500">
                <Sparkles size={14} className="animate-pulse" />
              </div>
              <div>
                <h2 className="text-xs font-black tracking-tight text-slate-800 flex items-center gap-1 leading-none">
                  LemburKu <span className="text-[8px] bg-indigo-600 text-white font-extrabold px-1 rounded-sm">V2</span>
                </h2>
                <span className="text-[9px] text-slate-400 font-mono tracking-tight block">SDM Biro Organisasi Kemenkes</span>
              </div>
            </div>

            {/* Quick alert notifications or state context */}
            <div className="flex items-center gap-1.5">
              {menuSubView !== "none" && (
                <button
                  onClick={() => setMenuSubView("none")}
                  className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-bold rounded"
                >
                  Kembali
                </button>
              )}
              <div className="w-6 h-6 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-400">
                <Bell size={13} />
              </div>
            </div>
          </div>

          {/* Active Feature Render Stage */}
          <div className="flex-1 p-3 overflow-hidden select-text">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${menuSubView}`}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="h-full"
              >
                {renderCoreScreen()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Bar Mobile navigation buttons */}
          <div className="bg-slate-50/90 backdrop-blur-md border-t border-slate-200/60 px-3 py-2.5 flex items-center justify-around shadow-inner select-none shrink-0 print:hidden">
            {/* home */}
            <button
              onClick={() => {
                setActiveTab("beranda");
                setMenuSubView("none");
              }}
              className={`flex flex-col items-center gap-0.5 transition-all outline-none ${
                activeTab === "beranda" ? "text-indigo-600 scale-102" : "text-slate-400 hover:text-slate-755"
              }`}
            >
              <Home size={18} className={activeTab === "beranda" ? "stroke-[2.5]" : "stroke-[1.8]"} />
              <span className="text-[9px] font-semibold tracking-tight">Beranda</span>
            </button>

            {/* Usul */}
            <button
              onClick={() => {
                setActiveTab("ajukan");
                setMenuSubView("none");
              }}
              className={`flex flex-col items-center gap-0.5 transition-all outline-none ${
                activeTab === "ajukan" ? "text-indigo-600 scale-102" : "text-slate-400 hover:text-slate-755"
              }`}
            >
              <FilePlus2 size={18} className={activeTab === "ajukan" ? "stroke-[2.5]" : "stroke-[1.8]"} />
              <span className="text-[9px] font-semibold tracking-tight">Ajukan</span>
            </button>

            {/* Gemini AI chatbot */}
            <button
              onClick={() => {
                setActiveTab("asisten");
                setMenuSubView("none");
              }}
              className={`flex flex-col items-center gap-0.5 relative transition-all outline-none ${
                activeTab === "asisten" ? "text-indigo-600 scale-102" : "text-slate-400 hover:text-slate-755"
              }`}
            >
              <div className="absolute -top-1 right-2 w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
              <Sparkles size={18} className={activeTab === "asisten" ? "stroke-[2.5]" : "stroke-[1.8]"} />
              <span className="text-[9px] font-semibold tracking-tight">Asisten AI</span>
            </button>

            {/* Rekap logs */}
            <button
              onClick={() => {
                setActiveTab("rekap");
                setMenuSubView("none");
              }}
              className={`flex flex-col items-center gap-0.5 transition-all outline-none ${
                activeTab === "rekap" ? "text-indigo-600 scale-102" : "text-slate-400 hover:text-slate-755"
              }`}
            >
              <BookOpen size={18} className={activeTab === "rekap" ? "stroke-[2.5]" : "stroke-[1.8]"} />
              <span className="text-[9px] font-semibold tracking-tight">Rekap</span>
            </button>

            {/* Menu */}
            <button
              onClick={() => {
                setActiveTab("menu");
                setMenuSubView("none");
              }}
              className={`flex flex-col items-center gap-0.5 transition-all outline-none ${
                activeTab === "menu" ? "text-indigo-600 scale-102" : "text-slate-400 hover:text-slate-755"
              }`}
            >
              <MenuIcon size={18} className={activeTab === "menu" ? "stroke-[2.5]" : "stroke-[1.8]"} />
              <span className="text-[9px] font-semibold tracking-tight">Menu</span>
            </button>
          </div>
        </div>
      </MobileDevice>
    </div>
  );
}
