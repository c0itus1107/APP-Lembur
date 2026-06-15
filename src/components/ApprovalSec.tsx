import { useState } from "react";
import { Employee, OvertimeProposal } from "../types";
import {
  Clock,
  User,
  CheckCircle,
  XCircle,
  FileText,
  MapPin,
  Calendar,
  AlertCircle,
  Eye,
  Check,
  Edit2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ApprovalSecProps {
  currentUser: Employee;
  allProposals: OvertimeProposal[];
  onApproveProposal: (idLembur: string, approved: boolean, adjustedHour?: number, notes?: string) => void;
}

export default function ApprovalSec({
  currentUser,
  allProposals,
  onApproveProposal
}: ApprovalSecProps) {
  // Config filter tabs: pending review vs processed log
  const [activeTab, setActiveTab] = useState<"pending" | "processed">("pending");

  // Determine reviewer scope
  const isSuper = currentUser.role === "Super Admin";

  // Filter relevant proposals for review
  const eligibleProposals = allProposals.filter((p) => {
    // Super admins can oversee everything
    if (isSuper) return true;

    // Managers oversee their own team members or cross-team assignments where they are target reviewers
    const isOwnerTeam = p.timKerja === currentUser.timKerja;
    const isAssignedToThisTeam = p.timKerjaApproval === currentUser.timKerja;

    return isOwnerTeam || isAssignedToThisTeam;
  });

  // Filter based on tab
  const pendingReviews = eligibleProposals.filter((p) => p.statusKetuaTim === "Menunggu Approval");
  const processedReviews = eligibleProposals.filter((p) => p.statusKetuaTim !== "Menunggu Approval");

  const [activeReviewId, setActiveReviewId] = useState<string | null>(null);
  const [adjustHour, setAdjustHour] = useState<number>(0);
  const [catatan, setCatatan] = useState("");

  const startReviewFlow = (p: OvertimeProposal) => {
    setActiveReviewId(p.idLembur);
    setAdjustHour(p.jumlahJam);
    setCatatan("");
  };

  const handleApproveAction = (idLembur: string, approved: boolean) => {
    onApproveProposal(idLembur, approved, Number(adjustHour), catatan);
    setActiveReviewId(null);
  };

  return (
    <div className="space-y-4 max-h-[calc(100vh-210px)] md:max-h-[640px] overflow-y-auto pr-1">
      {/* Tab select pending vs processed */}
      <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
        <button
          onClick={() => setActiveTab("pending")}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === "pending"
              ? "bg-indigo-600 text-white shadow-xs"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Butuh Review ({pendingReviews.length})
        </button>
        <button
          onClick={() => setActiveTab("processed")}
          className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
            activeTab === "processed"
              ? "bg-indigo-600 text-white shadow-xs"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          Sudah Diproses ({processedReviews.length})
        </button>
      </div>

      {activeTab === "pending" ? (
        <div className="space-y-3">
          {pendingReviews.map((p) => {
            const isEditingThis = activeReviewId === p.idLembur;
            const isCrossTeam = p.timKerjaApproval === currentUser.timKerja;

            return (
              <div
                key={p.idLembur}
                className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-3"
              >
                {/* Header info */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-black tracking-wider uppercase text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                      {p.idLembur} {isCrossTeam ? "• Cross-Team" : ""}
                    </span>
                    <h5 className="font-bold text-slate-800 text-xs mt-1">{p.namaPegawai}</h5>
                    <p className="text-[10px] text-slate-400 font-mono">{p.nip}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-slate-800">{p.jumlahJam} Jam</span>
                    <p className="text-[9px] text-slate-400 mt-0.5">Pengajuan awal</p>
                  </div>
                </div>

                {/* Overtime Details */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2 text-[11px] text-slate-600 leading-relaxed">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                    <Calendar size={12} />
                    <span>{p.tanggalLembur}</span>
                    <span>•</span>
                    <Clock size={12} />
                    <span>
                      {p.waktuMulai} - {p.waktuSelesai}
                    </span>
                    <span>•</span>
                    <MapPin size={12} />
                    <span>{p.lokasi}</span>
                  </div>
                  <p>
                    <b>Alasan Lembur:</b> {p.alasan}
                  </p>
                  <p>
                    <b>Unit Asal:</b> <span className="font-semibold">{p.timKerja}</span>
                  </p>
                  {p.linkDokumenDukung && (
                    <a
                       href={p.linkDokumenDukung}
                       target="_blank"
                       rel="noopener noreferrer"
                       className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 mt-1"
                    >
                      <FileText size={11} />
                      Lihat Berkas Pendukung (Undangan / Surat Tugas)
                    </a>
                  )}
                </div>

                {/* Inline Review Panel */}
                <AnimatePresence>
                  {isEditingThis ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="pt-2 border-t border-slate-100 space-y-3 overflow-hidden"
                    >
                      {/* Hour Adjustment */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          PENYESUAIAN JAM DISETUJUI (ADJUSTMENT)
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min={0}
                            max={p.jumlahJam}
                            step={0.5}
                            value={adjustHour}
                            onChange={(e) => setAdjustHour(Number(e.target.value))}
                            className="flex-1 accent-indigo-600"
                          />
                          <span className="text-sm font-black text-slate-800 bg-slate-100 px-2.5 py-1 rounded-md shrink-0">
                            {adjustHour} Jam
                          </span>
                        </div>
                      </div>

                      {/* Reviewer Note */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-1">
                          CATATAN KETUA TIM
                        </label>
                        <input
                          type="text"
                          value={catatan}
                          onChange={(e) => setCatatan(e.target.value)}
                          placeholder="Contoh: Pekerjaan terverifikasi valid sesuai laporan absensi..."
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-indigo-500 text-slate-800"
                        />
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApproveAction(p.idLembur, true)}
                          className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-xs transition-all flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle size={14} />
                          Setujui Usulan
                        </button>
                        <button
                          onClick={() => handleApproveAction(p.idLembur, false)}
                          className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shadow-xs transition-all flex items-center justify-center gap-1.5"
                        >
                          <XCircle size={14} />
                          Tolak Usulan
                        </button>
                        <button
                          onClick={() => setActiveReviewId(null)}
                          className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-lg transition-all"
                        >
                          Batal
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <button
                      onClick={() => startReviewFlow(p)}
                      className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white font-bold text-xs rounded-lg shadow-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <Eye size={13} />
                      Evaluasi & Tentukan Status
                    </button>
                  )}
                </AnimatePresence>
              </div>
            );
          })}

          {pendingReviews.length === 0 && (
            <div className="text-center py-8 bg-white rounded-xl border border-dashed border-slate-300">
              <CheckCircle size={32} className="text-indigo-500 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-600">Semua Terproses!</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Tidak ada usulan lembur menunggu review dari tim asprov Anda saat ini.
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {processedReviews.map((p) => {
            const isApproved = p.statusKetuaTim === "Disetujui";

            return (
              <div
                key={p.idLembur}
                className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-2 opacity-90"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-black font-mono text-slate-400">
                      {p.idLembur}
                    </span>
                    <h5 className="font-bold text-slate-700 text-xs mt-0.5">{p.namaPegawai}</h5>
                    <p className="text-[10px] text-slate-400 font-mono">{p.nip}</p>
                  </div>
                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 border rounded-full ${
                      isApproved
                        ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    {p.statusKetuaTim}
                  </span>
                </div>

                <div className="text-[10px] text-slate-500 bg-slate-50 p-2 rounded border border-slate-100">
                  <p>Tanggal: {p.tanggalLembur}</p>
                  <p>Jam Disetujui: {p.adjustedJam ?? p.jumlahJam} Jam</p>
                  {p.catatanApproval && (
                    <p className="italic text-slate-600 mt-1">
                      🗣️ Catatan: &ldquo;{p.catatanApproval}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {processedReviews.length === 0 && (
            <div className="text-center py-8 text-slate-400 text-xs italic">
              Belum ada usulan yang telah Anda evaluasi.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
