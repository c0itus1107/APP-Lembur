/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Employee {
  idPegawai: string;
  nama: string;
  nip: string;
  timKerja: string;
  jabatan: "PNS" | "PPPK";
  golongan: string;
  role: "Pegawai" | "Ketua Tim Kerja" | "Super Admin";
  email: string;
  noHp: string;
  statusAktif: "Aktif" | "Tidak Aktif";
}

export interface OvertimeProposal {
  idLembur: string;
  nip: string;
  namaPegawai: string;
  timKerja: string;
  timKerjaApproval?: string; // Cross-team approval target
  tanggalLembur: string; // ISO date string (YYYY-MM-DD)
  keteranganHari: "Hari Kerja" | "Hari Libur";
  lokasi: "Kantor" | "Luar Kantor";
  waktuMulai: string; // HH:MM
  waktuSelesai: string; // HH:MM
  jumlahJam: number;
  adjustedJam?: number; // Adjustment by Ketua Tim
  linkDokumenDukung: string;
  alasan: string;
  statusKetuaTim: "Menunggu Approval" | "Disetujui" | "Ditolak";
  statusAkhir: "Menunggu Approval Ketua Tim" | "Final Disetujui" | "Ditolak";
  catatanApproval?: string;
  timestamp: string;
}

export interface DocumentChecklist {
  idKelengkapan: string;
  bulan: string;
  tahun: number;
  timKerja: string;
  linkNotaDinas?: string;
  linkSptjm?: string;
  linkDokumenLainnya?: string;
  catatan?: string;
  statusVerifikasi: "Menunggu Verifikasi" | "Disetujui" | "Perbaikan";
  catatanVerifikator?: string;
}

export const PRESET_TIM_KERJA = [
  "Tim Tata Operasional & Rumah Tangga",
  "Tim Hukum, Hubungan Masyarakat & Kerja Sama",
  "Tim Kinerja, Disiplin & Penghargaan SDM",
  "Tim Sertifikasi, Standardisasi & Mutu Kepegawaian",
  "Tim Tata Kelola Jabatan Fungsional"
];

export const INDONESIAN_MONTHS = [
  { value: "1", name: "Januari" },
  { value: "2", name: "Februari" },
  { value: "3", name: "Maret" },
  { value: "4", name: "April" },
  { value: "5", name: "Mei" },
  { value: "6", name: "Juni" },
  { value: "7", name: "Juli" },
  { value: "8", name: "Agustus" },
  { value: "9", name: "September" },
  { value: "10", name: "Oktober" },
  { value: "11", name: "November" },
  { value: "12", name: "Desember" }
];

export const PRESET_EMPLOYEES: Employee[] = [
  {
    idPegawai: "peg-1",
    nama: "Budi Santoso",
    nip: "199408122020121005",
    timKerja: "Tim Tata Operasional & Rumah Tangga",
    jabatan: "PNS",
    golongan: "III",
    role: "Pegawai",
    email: "budi.santoso@kemkes.go.id",
    noHp: "081234567890",
    statusAktif: "Aktif"
  },
  {
    idPegawai: "peg-2",
    nama: "Yulia Citra",
    nip: "199611032021022011",
    timKerja: "Tim Kinerja, Disiplin & Penghargaan SDM",
    jabatan: "PPPK",
    golongan: "IX",
    role: "Pegawai",
    email: "yulia.citra@kemkes.go.id",
    noHp: "082345678901",
    statusAktif: "Aktif"
  },
  {
    idPegawai: "peg-3",
    nama: "Dian Wahyudi",
    nip: "198810232014031002",
    timKerja: "Tim Tata Operasional & Rumah Tangga",
    jabatan: "PNS",
    golongan: "IV",
    role: "Ketua Tim Kerja",
    email: "dian.wahyudi@kemkes.go.id",
    noHp: "081398765432",
    statusAktif: "Aktif"
  },
  {
    idPegawai: "peg-4",
    nama: "Dr. Siti Rahmawati",
    nip: "198504152011012001",
    timKerja: "Tim Kinerja, Disiplin & Penghargaan SDM",
    jabatan: "PNS",
    golongan: "IV",
    role: "Ketua Tim Kerja",
    email: "siti.rahma@kemkes.go.id",
    noHp: "081122334455",
    statusAktif: "Aktif"
  },
  {
    idPegawai: "peg-5",
    nama: "Aditya Kurniawan",
    nip: "198109012005011003",
    timKerja: "Tim Hukum, Hubungan Masyarakat & Kerja Sama",
    jabatan: "PNS",
    golongan: "IV",
    role: "Super Admin",
    email: "aditya.k@kemkes.go.id",
    noHp: "081299887766",
    statusAktif: "Aktif"
  }
];

export const INITIAL_OVERTIME_DATA: OvertimeProposal[] = [
  {
    idLembur: "LMB-101",
    nip: "199408122020121005",
    namaPegawai: "Budi Santoso",
    timKerja: "Tim Tata Operasional & Rumah Tangga",
    tanggalLembur: "2026-06-10",
    keteranganHari: "Hari Kerja",
    lokasi: "Kantor",
    waktuMulai: "17:30",
    waktuSelesai: "21:00",
    jumlahJam: 3.5,
    linkDokumenDukung: "https://drive.google.com/file/d/sample_undangan",
    alasan: "Menyelesaikan rekonsiliasi berkas inventarisasi aset operasional dan persiapan rapat koordinasi eselon.",
    statusKetuaTim: "Disetujui",
    statusAkhir: "Final Disetujui",
    catatanApproval: "Dokumen undangan rapat lengkap dan verifikasi absen tap keluar valid.",
    timestamp: "2026-06-10T21:15:00Z"
  },
  {
    idLembur: "LMB-102",
    nip: "199611032021022011",
    namaPegawai: "Yulia Citra",
    timKerja: "Tim Kinerja, Disiplin & Penghargaan SDM",
    tanggalLembur: "2026-06-11",
    keteranganHari: "Hari Kerja",
    lokasi: "Kantor",
    waktuMulai: "18:00",
    waktuSelesai: "20:30",
    jumlahJam: 2.5,
    linkDokumenDukung: "https://drive.google.com/file/d/sample_sk",
    alasan: "Melakukan verifikasi data kedisiplinan log kehadiran bulanan pegawai Kemenkes RI.",
    statusKetuaTim: "Disetujui",
    statusAkhir: "Final Disetujui",
    catatanApproval: "Sudah dikroscek dengan absensi biometrik.",
    timestamp: "2026-06-11T20:45:00Z"
  },
  {
    idLembur: "LMB-103",
    nip: "199408122020121005",
    namaPegawai: "Budi Santoso",
    timKerja: "Tim Tata Operasional & Rumah Tangga",
    tanggalLembur: "2026-06-13",
    keteranganHari: "Hari Libur",
    lokasi: "Luar Kantor",
    waktuMulai: "09:00",
    waktuSelesai: "15:00",
    jumlahJam: 6.0,
    linkDokumenDukung: "https://drive.google.com/file/d/sample_spt",
    alasan: "Melakukan gladi resik dan pendampingan logistik acara sosialisasi regulasi baru di Hotel Mercure.",
    statusKetuaTim: "Menunggu Approval",
    statusAkhir: "Menunggu Approval Ketua Tim",
    timestamp: "2026-06-13T15:30:00Z"
  }
];
