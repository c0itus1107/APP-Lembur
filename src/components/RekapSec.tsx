import { useState } from "react";
import { Employee, OvertimeProposal, INDONESIAN_MONTHS, PRESET_TIM_KERJA } from "../types";
import {
  Search,
  Filter,
  FileSpreadsheet,
  Download,
  Calendar,
  Clock,
  Printer,
  FileText,
  BadgeAlert
} from "lucide-react";

interface RekapSecProps {
  currentUser: Employee;
  allProposals: OvertimeProposal[];
}

export default function RekapSec({ currentUser, allProposals }: RekapSecProps) {
  const currentYear = new Date().getFullYear();

  // Filter criteria states
  const [filterBulan, setFilterBulan] = useState("");
  const [filterTahun, setFilterTahun] = useState(String(currentYear));
  const [filterTim, setFilterTim] = useState(
    currentUser.role === "Ketua Tim Kerja" ? currentUser.timKerja : ""
  );
  const [filterStatus, setFilterStatus] = useState("");
  const [searchNama, setSearchNama] = useState("");

  // Check if current user is simple staff
  const isPegawai = currentUser.role === "Pegawai";

  // Filter logic
  const filteredList = allProposals.filter((p) => {
    // If the user is a normal staff member, restrict them to ONLY see their own logs
    if (isPegawai && p.nip !== currentUser.nip) {
      return false;
    }

    // Apply month filter
    if (filterBulan) {
      const pMonth = new Date(p.tanggalLembur).getMonth() + 1;
      if (String(pMonth) !== filterBulan) return false;
    }

    // Apply year filter
    if (filterTahun) {
      const pYear = new Date(p.tanggalLembur).getFullYear();
      if (String(pYear) !== filterTahun) return false;
    }

    // Apply tim kerja filter (for supervisor/admins)
    if (!isPegawai && filterTim) {
      if (currentUser.role === "Ketua Tim Kerja" && currentUser.timKerja !== p.timKerja) {
        // Enforce coordinator locked to their own team unless they review a cross-team assignment matching them
        const matchesApprovalTarget = p.timKerjaApproval === currentUser.timKerja;
        const matchesAsal = p.timKerja === currentUser.timKerja;
        if (!matchesApprovalTarget && !matchesAsal) return false;
      } else if (currentUser.role === "Super Admin" && p.timKerja !== filterTim) {
        return false;
      }
    }

    // Apply search query for name
    if (!isPegawai && searchNama) {
      if (!p.namaPegawai.toLowerCase().includes(searchNama.toLowerCase()) && !p.nip.includes(searchNama)) {
        return false;
      }
    }

    // Apply Status filter
    if (filterStatus) {
      if (p.statusAkhir !== filterStatus) return false;
    }

    return true;
  });

  // Calculate aggregated hours in filtered results
  const totalHours = filteredList
    .filter((p) => p.statusAkhir === "Final Disetujui")
    .reduce((sum, p) => sum + (p.adjustedJam ?? p.jumlahJam), 0);

  // Exporter to CSV
  const handleExportCSV = () => {
    if (filteredList.length === 0) {
      alert("⚠️ Tidak ada data untuk diekspor.");
      return;
    }

    const headers = [
      "ID Lembur",
      "NIP",
      "Nama Pegawai",
      "Tim Kerja",
      "Tanggal Lembur",
      "Hari",
      "Lokasi",
      "Mulai",
      "Selesai",
      "Jam Pengajuan",
      "Jam Disetujui",
      "Uraian Tugas",
      "Status Akhir",
      "Catatan Approval"
    ];

    const csvContent = [
      "\ufeff" + headers.join(","), // UTF-8 byte order mark for local platforms
      ...filteredList.map((p) =>
        [
          p.idLembur,
          p.nip,
          `"${p.namaPegawai.replace(/"/g, '""')}"`,
          `"${p.timKerja.replace(/"/g, '""')}"`,
          p.tanggalLembur,
          p.keteranganHari,
          p.lokasi,
          p.waktuMulai,
          p.waktuSelesai,
          p.jumlahJam,
          p.adjustedJam ?? p.jumlahJam,
          `"${p.alasan.replace(/"/g, '""')}"`,
          p.statusAkhir,
          `"${(p.catatanApproval || "").replace(/"/g, '""')}"`
        ].join(",")
      )
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Rekap_Lembur_Kemenkes_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Final Disetujui":
        return "text-indigo-700 bg-indigo-50 border-indigo-200";
      case "Ditolak":
        return "text-rose-700 bg-rose-50 border-rose-200";
      default:
        return "text-amber-700 bg-amber-50 border-amber-200";
    }
  };

  return (
    <div className="space-y-4 max-h-[calc(100vh-210px)] md:max-h-[640px] overflow-y-auto pr-1">
      {/* Search and Filters card */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
            <Filter size={13} />
            Filter & Cari Rekapitulasi
          </span>
          <button
            onClick={() => {
              setFilterBulan("");
              setFilterTahun(String(currentYear));
              setFilterTim(currentUser.role === "Ketua Tim Kerja" ? currentUser.timKerja : "");
              setFilterStatus("");
              setSearchNama("");
            }}
            className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 hover:underline"
          >
            Reset Filter
          </button>
        </div>

        {/* Filters configuration */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[9px] font-bold text-slate-500 mb-1">BULAN</label>
            <select
              value={filterBulan}
              onChange={(e) => setFilterBulan(e.target.value)}
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-505 cursor-pointer"
            >
              <option value="">Semua Bulan</option>
              {INDONESIAN_MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[9px] font-bold text-slate-500 mb-1">TAHUN</label>
            <input
              type="number"
              value={filterTahun}
              onChange={(e) => setFilterTahun(e.target.value)}
              placeholder="2026"
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-505"
            />
          </div>

          {!isPegawai && (
            <div className="col-span-2">
              <label className="block text-[9px] font-bold text-slate-500 mb-1">TIM KERJA UNIT</label>
              <select
                value={filterTim}
                onChange={(e) => setFilterTim(e.target.value)}
                disabled={currentUser.role === "Ketua Tim Kerja"}
                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-505 cursor-pointer disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="">Semua Tim Kerja</option>
                {PRESET_TIM_KERJA.map((tim) => (
                  <option key={tim} value={tim}>
                    {tim}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!isPegawai && (
            <div className="col-span-2">
              <label className="block text-[9px] font-bold text-slate-500 mb-1">CARI NAMA / NIP</label>
              <div className="relative">
                <Search className="absolute left-2.5 top-2 text-slate-400" size={13} />
                <input
                  type="text"
                  value={searchNama}
                  onChange={(e) => setSearchNama(e.target.value)}
                  placeholder="Masukkan nama pegawai atau NIP..."
                  className="w-full pl-8 pr-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-505"
                />
              </div>
            </div>
          )}

          <div className="col-span-2">
            <label className="block text-[9px] font-bold text-slate-500 mb-1">STATUS AKHIR</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none focus:border-indigo-505 cursor-pointer"
            >
              <option value="">Semua Status</option>
              <option value="Menunggu Approval Ketua Tim">Menunggu Approval</option>
              <option value="Final Disetujui">Final Disetujui</option>
              <option value="Ditolak">Ditolak</option>
            </select>
          </div>
        </div>

        {/* Export action triggers */}
        <div className="pt-2 border-t border-slate-100 flex gap-2">
          <button
            onClick={handleExportCSV}
            className="flex-1 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-xs rounded-lg border border-indigo-200 transition-all flex items-center justify-center gap-1"
          >
            <FileSpreadsheet size={13} />
            Download Excel/CSV
          </button>
          <button
            onClick={() => window.print()}
            className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition-all flex items-center justify-center gap-1"
          >
            <Printer size={13} />
            Cetak PDF
          </button>
        </div>
      </div>

      {/* Overview Analytics of filtered results */}
      <div className="bg-slate-900 text-white p-3.5 rounded-xl shadow-xs flex justify-between items-center">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Total Selesai Lembur (Disetujui)
          </span>
          <h4 className="text-sm font-bold text-slate-200 mt-0.5">Filter Periode Terpilih</h4>
        </div>
        <div className="text-right">
          <span className="text-indigo-400 text-xl font-black">{totalHours}</span>
          <span className="text-xs text-slate-400"> Jam Kerja</span>
        </div>
      </div>

      {/* Roster Listing */}
      <div className="space-y-3">
        {filteredList.map((item) => (
          <div
            key={item.idLembur}
            className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2.5"
          >
            {/* Header */}
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-black text-slate-400 font-mono">
                  {item.idLembur}
                </span>
                {isPegawai ? (
                  <p className="text-xs font-bold text-slate-800">
                    {new Date(item.tanggalLembur).toLocaleDateString("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    })}
                  </p>
                ) : (
                  <div>
                    <h5 className="font-bold text-slate-800 text-xs mt-0.5">{item.namaPegawai}</h5>
                    <p className="text-[9px] text-slate-400 font-mono">
                      Tim: {item.timKerja.split(" ")[1]} • {item.nip}
                    </p>
                  </div>
                )}
              </div>
              <span
                className={`text-[9px] font-bold px-2 py-0.5 border rounded-full ${getStatusStyle(
                  item.statusAkhir
                )}`}
              >
                {item.statusAkhir}
              </span>
            </div>

            {/* Content text */}
            <div className="p-2.5 bg-slate-50 rounded-lg text-[11px] text-slate-600 border border-slate-100">
              {!isPegawai && (
                <p className="text-[10px] text-slate-400 font-mono mb-1">
                  Tanggal: {item.tanggalLembur}
                </p>
              )}
              <p>
                <b>Tugas:</b> &ldquo;{item.alasan}&rdquo;
              </p>
              {item.catatanApproval && (
                <p className="text-[10px] text-amber-800 italic mt-1.5 border-t border-slate-200/60 pt-1">
                  🗣️ Catatan Verifikator: {item.catatanApproval}
                </p>
              )}
            </div>

            {/* Bottom details */}
            <div className="flex justify-between items-center text-[10px] text-slate-400">
              <span className="flex items-center gap-0.5">
                <Clock size={11} />
                {item.waktuMulai} - {item.waktuSelesai}
              </span>
              <span className="font-black text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                Jam Kerja: {item.adjustedJam ?? item.jumlahJam} Jam
              </span>
            </div>
          </div>
        ))}

        {filteredList.length === 0 && (
          <div className="text-center py-10 bg-white rounded-xl border border-dashed border-slate-300">
            <BadgeAlert size={28} className="text-slate-300 mx-auto mb-2" />
            <p className="text-slate-600 text-sm font-bold">Data Tidak Ditemukan</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Coba sesuaikan bulan, tahun, atau nama pencarian Anda.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
