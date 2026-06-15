import { Employee, OvertimeProposal } from "../types";
import {
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  Users,
  Briefcase,
  ChevronRight,
  TrendingUp,
  UserCheck,
  Building,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";

interface BerandaSecProps {
  currentUser: Employee;
  employees: Employee[];
  allProposals: OvertimeProposal[];
  onSelectUser: (user: Employee) => void;
}

export default function BerandaSec({
  currentUser,
  employees,
  allProposals,
  onSelectUser
}: BerandaSecProps) {
  // Compute monthly statistics based on current user or team (if manager)
  const isManager = currentUser.role === "Ketua Tim Kerja" || currentUser.role === "Super Admin";

  // Filter proposals related to current user
  const myProposals = allProposals.filter((p) => p.nip === currentUser.nip);

  // Stats calculation
  const totalMyProposals = myProposals.length;
  const approvedMyProposals = myProposals.filter((p) => p.statusAkhir === "Final Disetujui").length;
  const pendingMyProposals = myProposals.filter(
    (p) => p.statusAkhir === "Menunggu Approval Ketua Tim"
  ).length;

  const totalMyHours = myProposals
    .filter((p) => p.statusAkhir === "Final Disetujui")
    .reduce((sum, p) => sum + (p.adjustedJam ?? p.jumlahJam), 0);

  // Maximum monthly government overtime budget is 40 hours standard
  const MAX_MONTHLY_HOURS = 40;
  const hoursUsagePercentage = Math.min(100, Math.round((totalMyHours / MAX_MONTHLY_HOURS) * 100));

  // Team Statistics if manager
  const teamProposals = allProposals.filter(
    (p) =>
      p.timKerja === currentUser.timKerja ||
      p.timKerjaApproval === currentUser.timKerja
  );
  const pendingTeamCount = teamProposals.filter(
    (p) => p.statusKetuaTim === "Menunggu Approval"
  ).length;

  // Recent 3 items
  const recentActivities = [...allProposals]
    .sort((a, b) => new Date(b.tanggalLembur).getTime() - new Date(a.tanggalLembur).getTime())
    .slice(0, 3);

  // Badge helper
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Final Disetujui":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "Ditolak":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="space-y-4 max-h-[calc(100vh-210px)] md:max-h-[640px] overflow-y-auto pr-1">
      {/* 1. Quick Profile Card & Switcher */}
      <div className="bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-[24px] p-5 shadow-xl shadow-indigo-200/45 relative overflow-hidden">
        {/* Decorative backdrop blobs */}
        <div className="absolute -right-12 -top-12 w-32 h-32 bg-white/10 rounded-full blur-xl" />
        <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-indigo-500/20 rounded-full blur-lg" />

        <div className="relative">
          <div className="flex justify-between items-start">
            <span className="text-[9px] uppercase tracking-widest font-extrabold px-2.5 py-0.5 bg-white/25 border border-white/35 rounded-full">
              Kemenkes RI • SDM BIRO ORGANISASI
            </span>
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-250 animate-pulse" />
          </div>

          <div className="mt-3.5 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/35 flex items-center justify-center font-bold text-lg select-none">
              {currentUser.nama.charAt(0)}
            </div>
            <div>
              <h4 className="font-bold text-base leading-tight tracking-tight">{currentUser.nama}</h4>
              <p className="text-[11px] text-indigo-150 font-mono mt-0.5">{currentUser.nip}</p>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-white/15 flex justify-between items-center text-xs text-indigo-100">
            <div className="flex items-center gap-1">
              <Building size={13} />
              <span className="font-semibold max-w-[140px] truncate" title={currentUser.timKerja}>
                {currentUser.timKerja}
              </span>
            </div>
            <span className="px-2 py-0.5 bg-white/20 font-black uppercase tracking-wider rounded-md text-[9px] text-white">
              {currentUser.role}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Quick Dev Switcher */}
      <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
            <Users size={14} className="text-slate-400" />
            Simulasikan Akun / Peran
          </span>
          <span className="text-[10px] font-bold text-slate-400 font-mono">Dev Sandbox</span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none whitespace-nowrap">
          {employees.map((emp) => (
            <button
              key={emp.idPegawai}
              onClick={() => onSelectUser(emp)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 border-2 transition-all ${
                currentUser.idPegawai === emp.idPegawai
                  ? "bg-indigo-50 border-indigo-500 text-indigo-700 scale-102 font-bold"
                  : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  emp.role === "Super Admin"
                    ? "bg-purple-500"
                    : emp.role === "Ketua Tim Kerja"
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
              />
              {emp.nama.split(" ")[0]} ({emp.role.split(" ")[0]})
            </button>
          ))}
        </div>
      </div>

      {/* 2. Monthly Budget Progress Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="flex justify-between items-center mb-1.5">
          <div>
            <h5 className="text-xs font-bold text-slate-800">
              Akumulasi Waktu Lembur Akhir Bulan
            </h5>
            <p className="text-[10px] text-slate-400">Batas usulan maksimal bulanan</p>
          </div>
          <div className="text-right">
            <span className="text-indigo-600 font-extrabold text-sm">{totalMyHours}</span>
            <span className="text-slate-400 text-xs font-bold"> / {MAX_MONTHLY_HOURS} Jam</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${hoursUsagePercentage}%` }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className={`h-full rounded-full ${
              hoursUsagePercentage > 85
                ? "bg-rose-500"
                : hoursUsagePercentage > 60
                ? "bg-amber-500"
                : "bg-indigo-600"
            }`}
          />
        </div>

        <div className="mt-2.5 flex justify-between text-[10px] text-slate-400">
          <span>{hoursUsagePercentage}% Terpakai</span>
          <span>Sisa: {Math.max(0, MAX_MONTHLY_HOURS - totalMyHours)} Jam</span>
        </div>
      </div>

      {/* 3. Stats Grid Rows */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white p-3 rounded-xl border border-slate-200 border-b-3 border-b-indigo-500 shadow-xs text-center">
          <div className="w-7 h-7 rounded-full bg-indigo-50 mx-auto flex items-center justify-center text-indigo-600 mb-1.5">
            <CheckCircle size={15} />
          </div>
          <h4 className="text-base font-black text-slate-800 leading-tight">
            {approvedMyProposals}
          </h4>
          <p className="text-[10px] font-semibold text-slate-400 mt-0.5">Disetujui</p>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200 border-b-3 border-b-amber-500 shadow-xs text-center">
          <div className="w-7 h-7 rounded-full bg-amber-50 mx-auto flex items-center justify-center text-amber-500 mb-1.5">
            <Clock size={15} />
          </div>
          <h4 className="text-base font-black text-slate-800 leading-tight">{pendingMyProposals}</h4>
          <p className="text-[10px] font-semibold text-slate-400 mt-0.5">Menunggu</p>
        </div>

        <div className="bg-white p-3 rounded-xl border border-slate-200 border-b-3 border-b-violet-500 shadow-xs text-center relative overflow-hidden">
          <div className="w-7 h-7 rounded-full bg-violet-100 mx-auto flex items-center justify-center text-violet-600 mb-1.5">
            <TrendingUp size={15} />
          </div>
          <h4 className="text-base font-black text-slate-800 leading-tight">
            {totalMyProposals}
          </h4>
          <p className="text-[10px] font-semibold text-slate-400 mt-0.5">Total Usul</p>
        </div>
      </div>

      {/* 4. Manager Action Box */}
      {isManager && pendingTeamCount > 0 && (
        <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200/70 shadow-xs flex items-center justify-between">
          <div className="flex gap-2.5 items-center">
            <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center text-white shrink-0 shadow-sm animate-pulse">
              <UserCheck size={18} />
            </div>
            <div>
              <h5 className="text-xs font-bold text-amber-900">Perhatian Ketua Tim</h5>
              <p className="text-[10px] text-amber-700 mt-0.5">
                Ada <b>{pendingTeamCount} usulan</b> lembur anggota tim kerja Anda menunggu persetujuan.
              </p>
            </div>
          </div>
          <Sparkles size={18} className="text-amber-500" />
        </div>
      )}

      {/* 5. Activities Feed */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="flex justify-between items-center mb-3">
          <h5 className="text-xs font-bold text-slate-750 uppercase tracking-wider">
            Aktivitas Lembur Terbaru
          </h5>
          <span className="text-[9px] font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-120/40">
            Realtime feed
          </span>
        </div>

        <div className="space-y-3">
          {recentActivities.map((act) => (
            <div
              key={act.idLembur}
              className="flex gap-3 pb-3 border-b border-slate-100 last:border-none last:pb-0"
            >
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs shrink-0 uppercase select-none">
                {act.namaPegawai.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <h6 className="text-xs font-bold text-slate-800 truncate pr-2">
                    {act.namaPegawai}
                  </h6>
                  <span className="text-[9px] text-slate-400 shrink-0 font-mono">
                    {act.timestamp ? new Date(act.timestamp).toLocaleDateString("id-ID") : ""}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                  {act.alasan || "Melakukan lembur kedinasan."}
                </p>
                <div className="mt-1.5 flex items-center justify-between">
                  {/* Hours duration badge */}
                  <span className="text-[9px] font-bold text-slate-400 flex items-center gap-0.5">
                    <Clock size={10} />
                    {act.jumlahJam} Jam
                  </span>
                  <span
                    className={`text-[9px] px-2 py-0.5 font-bold rounded-full border ${getStatusBadge(
                      act.statusAkhir
                    )}`}
                  >
                    {act.statusAkhir}
                  </span>
                </div>
              </div>
            </div>
          ))}

          {recentActivities.length === 0 && (
            <div className="text-center p-3 text-slate-400 text-xs italic">
              Belum ada riwayat aktivitas lembur bulan ini.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
