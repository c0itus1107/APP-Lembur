import React, { useState } from "react";
import { Employee, OvertimeProposal, PRESET_TIM_KERJA } from "../types";
import {
  FileText,
  Calendar,
  Clock,
  MapPin,
  Link as LinkIcon,
  UploadCloud,
  CheckCircle,
  AlertCircle,
  Trash2,
  Paperclip,
  Share2
} from "lucide-react";
import { motion } from "motion/react";

interface UsulanSecProps {
  currentUser: Employee;
  allProposals: OvertimeProposal[];
  onSubmitProposal: (newProposal: Omit<OvertimeProposal, "idLembur" | "timestamp" | "statusKetuaTim" | "statusAkhir">) => void;
  onDeleteProposal: (idLembur: string) => void;
}

export default function UsulanSec({
  currentUser,
  allProposals,
  onSubmitProposal,
  onDeleteProposal
}: UsulanSecProps) {
  // Filter personal proposals
  const myProposals = allProposals
    .filter((p) => p.nip === currentUser.nip)
    .sort((a, b) => new Date(b.tanggalLembur).getTime() - new Date(a.tanggalLembur).getTime());

  // Form states
  const [tanggal, setTanggal] = useState("");
  const [timPenugasan, setTimPenugasan] = useState("");
  const [lokasi, setLokasi] = useState<"Kantor" | "Luar Kantor">("Kantor");
  const [mulai, setMulai] = useState("17:30");
  const [selesai, setSelesai] = useState("20:00");
  const [alasan, setAlasan] = useState("");
  const [linkDoc, setLinkDoc] = useState("");
  const [fileName, setFileName] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileName(file.name);
      // Mock generated download link for physical look
      setLinkDoc(`https://s.id/kemkes-upload-${Date.now()}`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const startMinutes = timeToMinutes(mulai);
    const endMinutes = timeToMinutes(selesai);

    let durationHours = (endMinutes - startMinutes) / 60;
    if (durationHours <= 0) {
      alert("⚠️ Waktu selesai harus setelah waktu mulai lembur.");
      return;
    }

    // Determine weekend vs regular day
    const dayOfWeek = new Date(tanggal).getDay();
    const isWeekend = [0, 6].includes(dayOfWeek);
    const keteranganHari = isWeekend ? "Hari Libur" : "Hari Kerja";

    onSubmitProposal({
      nip: currentUser.nip,
      namaPegawai: currentUser.nama,
      timKerja: currentUser.timKerja,
      timKerjaApproval: timPenugasan || undefined,
      tanggalLembur: tanggal,
      keteranganHari,
      lokasi,
      waktuMulai: mulai,
      waktuSelesai: selesai,
      jumlahJam: Number(durationHours.toFixed(1)),
      linkDokumenDukung: linkDoc || "https://drive.google.com/drive/folders/kemkes",
      alasan
    });

    // Reset Form
    setTanggal("");
    setTimPenugasan("");
    setLokasi("Kantor");
    setMulai("17:30");
    setSelesai("20:00");
    setAlasan("");
    setLinkDoc("");
    setFileName("");
  };

  const timeToMinutes = (timeStr: string): number => {
    const [h, m] = timeStr.split(":").map(Number);
    return h * 60 + m;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Final Disetujui":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "Ditolak":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-amber-50 text-amber-500 border-amber-200";
    }
  };

  return (
    <div className="space-y-4 max-h-[calc(100vh-210px)] md:max-h-[640px] overflow-y-auto pr-1">
      {/* Usulan Form card */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
          Formulir Usulan Lembur Baru
        </h4>

        <form onSubmit={handleFormSubmit} className="space-y-3">
          {/* Tanggal Lembur & Jenis Hari */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                TANGGAL LEMBUR
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                LOKASI KERJA
              </label>
              <select
                value={lokasi}
                onChange={(e) => setLokasi(e.target.value as "Kantor" | "Luar Kantor")}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all cursor-pointer"
              >
                <option value="Kantor">🏠 Di Dalam Kantor</option>
                <option value="Luar Kantor">📍 Luar Kantor (Dinas)</option>
              </select>
            </div>
          </div>

          {/* Waktu Mulai & Selesai */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                JAM MULAI
              </label>
              <input
                type="time"
                value={mulai}
                onChange={(e) => setMulai(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1">
                JAM SELESAI
              </label>
              <input
                type="time"
                value={selesai}
                onChange={(e) => setSelesai(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                required
              />
            </div>
          </div>

          {/* Cross-tim penugasan */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1">
              PENUGASAN LINTAS TIM KERJA (OPSIONAL)
            </label>
            <select
              value={timPenugasan}
              onChange={(e) => setTimPenugasan(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all cursor-pointer"
            >
              <option value="">-- Sesuai Tim Kerja Sendiri --</option>
              {PRESET_TIM_KERJA.filter((t) => t !== currentUser.timKerja).map((tim) => (
                <option key={tim} value={tim}>
                  🔄 {tim}
                </option>
              ))}
            </select>
            <p className="text-[9px] text-slate-400 mt-0.5">
              Pilih jika Anda ditugaskan menyelesaikan pekerjaan lintas tim lain.
            </p>
          </div>

          {/* Alasan / Uraian Tugas */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-1">
              URAIAN TUGAS / ALASAN LEMBUR
            </label>
            <textarea
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              placeholder="Contoh: Merapikan draf Keputusan Menteri Kesehatan tentang Standardisasi SDM..."
              rows={3}
              maxLength={400}
              className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white resize-none transition-all"
              required
            />
          </div>

          {/* Document Upload / Link Area */}
          <div className="p-3.5 bg-slate-50 border border-dashed border-slate-200 rounded-lg">
            <label className="block text-[10px] font-bold text-slate-500 mb-1.5">
              DOKUMEN DUKUNG (UNDANGAN / SPT)
            </label>
            <div className="flex flex-col gap-2">
              <input
                type="text"
                value={linkDoc}
                onChange={(e) => setLinkDoc(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-500 transition-all"
              />
              <div className="flex items-center gap-2">
                <label className="flex-1 py-1.5 px-3 bg-white border border-slate-200 rounded-lg text-slate-500 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-100 transition-all">
                  <UploadCloud size={14} className="text-indigo-600" />
                  <span>{fileName || "Ambil/Upload Berkas"}</span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    accept="application/pdf,image/*"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center justify-center gap-1.5"
          >
            <FileText size={14} />
            AJUKAN LEMBUR SEKARANG
          </button>
        </form>
      </div>

      {/* Riwayat list card */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
          Layanan Riwayat Usulan Anda
        </h4>

        <div className="space-y-4">
          {myProposals.map((item) => (
            <div
              key={item.idLembur}
              className="bg-slate-50/70 p-3 rounded-xl border border-slate-100 space-y-2"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black text-slate-400 font-mono">
                    {item.idLembur}
                  </span>
                  <p className="text-xs font-bold text-slate-800">
                    {new Date(item.tanggalLembur).toLocaleDateString("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <span
                    className={`text-[9px] px-2 py-0.5 rounded-full font-bold border ${getStatusBadge(
                      item.statusAkhir
                    )}`}
                  >
                    {item.statusAkhir}
                  </span>
                  {item.statusAkhir === "Menunggu Approval Ketua Tim" && (
                    <button
                      onClick={() => onDeleteProposal(item.idLembur)}
                      className="p-1 text-slate-400 hover:text-red-500 transition-all rounded"
                      title="Batalkan Usulan"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>

              {/* Work Details info */}
              <div className="text-[11px] text-slate-500 leading-relaxed bg-white p-2 rounded-lg border border-slate-200/50">
                <b>Uraian:</b> {item.alasan}
                {item.catatanApproval && (
                  <div className="mt-1.5 pt-1.5 border-t border-slate-100 text-amber-800 italic">
                    <b>Catatan Pembetulan:</b> {item.catatanApproval}
                  </div>
                )}
              </div>

              {/* Metadata Details */}
              <div className="flex justify-between items-center text-[10px] text-slate-400">
                <span className="flex items-center gap-0.5">
                  <Clock size={11} />
                  {item.waktuMulai} - {item.waktuSelesai} ({item.adjustedJam ?? item.jumlahJam} Jam)
                </span>
                <span className="flex items-center gap-0.5 font-bold">
                  <MapPin size={11} />
                  {item.lokasi}
                </span>
                <span className="text-indigo-700 font-bold">
                  {item.keteranganHari}
                </span>
              </div>
            </div>
          ))}

          {myProposals.length === 0 && (
            <div className="text-center py-6 text-slate-400 text-xs italic">
              Belum ada usulan penugasan lembur yang dikirimkan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
