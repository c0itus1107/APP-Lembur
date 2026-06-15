import React, { useState } from "react";
import { Employee, DocumentChecklist, INDONESIAN_MONTHS } from "../types";
import {
  FolderOpen,
  UploadCloud,
  CheckCircle,
  FileText,
  AlertTriangle,
  FileCheck,
  Send,
  Plus
} from "lucide-react";

interface KelengkapanSecProps {
  currentUser: Employee;
  allKelengkapan: DocumentChecklist[];
  onSubmitKelengkapan: (newDoc: Omit<DocumentChecklist, "idKelengkapan" | "statusVerifikasi">) => void;
  onVerifyKelengkapan?: (idKelengkapan: string, status: "Disetujui" | "Perbaikan", feedback?: string) => void;
}

export default function KelengkapanSec({
  currentUser,
  allKelengkapan,
  onSubmitKelengkapan,
  onVerifyKelengkapan
}: KelengkapanSecProps) {
  const currentYear = new Date().getFullYear();

  // Form states
  const [selectedBulan, setSelectedBulan] = useState("6"); // default Juni
  const [selectedTahun, setSelectedTahun] = useState(currentYear);
  const [catatan, setCatatan] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // File mocks
  const [ndName, setNdName] = useState("");
  const [sptjmName, setSptjmName] = useState("");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const bulanName = INDONESIAN_MONTHS.find((m) => m.value === selectedBulan)?.name || "Juni";

    onSubmitKelengkapan({
      bulan: bulanName,
      tahun: Number(selectedTahun),
      timKerja: currentUser.timKerja,
      linkNotaDinas: ndName ? `https://drive.google.com/nd-${Date.now()}` : undefined,
      linkSptjm: sptjmName ? `https://drive.google.com/sptjm-${Date.now()}` : undefined,
      catatan
    });

    setCatatan("");
    setNdName("");
    setSptjmName("");
    setIsFormOpen(false);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Disetujui":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "Perbaikan":
        return "bg-rose-50 text-rose-700 border-rose-200 font-bold animate-pulse";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="space-y-4 max-h-[calc(100vh-210px)] md:max-h-[640px] overflow-y-auto pr-1">
      {/* Upload Toggle Button for Employees */}
      {currentUser.role !== "Pegawai" && (
        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1"
        >
          <Plus size={14} />
          {isFormOpen ? "Tutup Form Dokumen" : "Kirim Berkas Bulanan Bagian"}
        </button>
      )}

      {/* Form Card if open */}
      {isFormOpen && (
        <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-3">
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Kompilasi Kelengkapan Lembar Kerja
          </h4>

          <form onSubmit={handleFormSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 mb-1">BULAN LAPOR</label>
                <select
                  value={selectedBulan}
                  onChange={(e) => setSelectedBulan(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                >
                  {INDONESIAN_MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-500 mb-1">TAHUN LAPOR</label>
                <input
                  type="number"
                  value={selectedTahun}
                  onChange={(e) => setSelectedTahun(Number(e.target.value))}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                  required
                />
              </div>
            </div>

            {/* File Upload Mocks */}
            <div className="space-y-2">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 mb-1">
                  1. NOTA DINAS PERNYATAAN SELESAI LEMBUR TIM
                </label>
                <label className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-100 transition-all">
                  <UploadCloud size={14} className="text-indigo-600" />
                  <span className="truncate">{ndName || "Unggah Nota Dinas Resmi"}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && setNdName(e.target.files[0].name)}
                  />
                </label>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-500 mb-1">
                  2. SPTJM KEPALA BAGIAN / KETUA TIM
                </label>
                <label className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-100 transition-all">
                  <UploadCloud size={14} className="text-indigo-600" />
                  <span className="truncate">{sptjmName || "Unggah Berkas SPTJM Ter-tanda tangan"}</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && setSptjmName(e.target.files[0].name)}
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-500 mb-0.5">CATATAN TAMBAHAN</label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Rincian berkas pendukung..."
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none text-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1"
            >
              <Send size={13} />
              KIRIM BERKAS KELENGKAPAN TIM
            </button>
          </form>
        </div>
      )}

      {/* Checklist Dossiers list */}
      <div className="space-y-3">
        {allKelengkapan.map((doc) => {
          const isPending = doc.statusVerifikasi === "Menunggu Verifikasi";

          return (
            <div
              key={doc.idKelengkapan}
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">
                    Kelengkapan {doc.bulan} {doc.tahun}
                  </h5>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{doc.idKelengkapan}</p>
                </div>
                <span
                  className={`text-[9px] font-black px-2.5 py-0.5 border rounded-full ${getStatusBadge(
                    doc.statusVerifikasi
                  )}`}
                >
                  {doc.statusVerifikasi}
                </span>
              </div>

              {/* Dossier details card */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-600 space-y-2">
                <p>
                  <b>Tim Kerja Pengirim:</b> {doc.timKerja}
                </p>
                {doc.catatan && (
                  <p>
                    <b>Catatan:</b> &ldquo;{doc.catatan}&ldquo;
                  </p>
                )}

                <div className="flex flex-col gap-1.5 pt-1.5 border-t border-slate-200/50">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1">
                      <FileText size={12} className="text-slate-400" />
                      Nota Dinas Selesai Lembur
                    </span>
                    {doc.linkNotaDinas ? (
                      <a
                        href={doc.linkNotaDinas}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-700 font-bold hover:underline"
                      >
                        Lihat Nota Dinas ↗
                      </a>
                    ) : (
                      <span className="text-red-500 italic">Belum Ada</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-[10px]">
                    <span className="flex items-center gap-1">
                      <FileCheck size={12} className="text-slate-400" />
                      SPTJM Kabag / Ketua Tim
                    </span>
                    {doc.linkSptjm ? (
                      <a
                        href={doc.linkSptjm}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-700 font-bold hover:underline"
                      >
                        Lihat SPTJM ↗
                      </a>
                    ) : (
                      <span className="text-red-500 italic">Belum Ada</span>
                    )}
                  </div>
                </div>

                {doc.catatanVerifikator && (
                  <div className="mt-2 pt-2 border-t border-slate-200 text-red-800 text-[10px] flex gap-1 items-start bg-red-50/70 p-1.5 rounded">
                    <AlertTriangle size={13} className="text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <b>Komentar Koreksi:</b> {doc.catatanVerifikator}
                    </div>
                  </div>
                )}
              </div>

              {/* Verifikator Super Admin quick actions */}
              {currentUser.role === "Super Admin" && isPending && onVerifyKelengkapan && (
                <div className="pt-1.5 border-t border-slate-100 flex gap-2">
                  <button
                    onClick={() => onVerifyKelengkapan(doc.idKelengkapan, "Disetujui", "Disetujui dan diverifikasi")}
                    className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-xs transition-all flex items-center justify-center gap-1"
                  >
                    Setujui Berkas
                  </button>
                  <button
                    onClick={() => {
                      const fb = prompt("Masukkan alasan koreksi perbaikan berkas:");
                      if (fb !== null) {
                        onVerifyKelengkapan(doc.idKelengkapan, "Perbaikan", fb || "Berkas kurang lengkap");
                      }
                    }}
                    className="py-1.5 px-3 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs rounded-lg border border-red-200 transition-all flex items-center justify-center gap-1"
                  >
                    Perlu Perbaikan
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {allKelengkapan.length === 0 && (
          <div className="text-center py-10 bg-white rounded-xl border border-dashed border-slate-300">
            <FolderOpen size={32} className="text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-600">Belum Ada Kompilasi</p>
            <p className="text-xs text-slate-400 mt-0.5 animate-pulse">
              Belum ada berkas dossier bulanan diunggah untuk bagian ini.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
