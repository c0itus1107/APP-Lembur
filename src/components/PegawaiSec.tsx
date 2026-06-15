import React, { useState } from "react";
import { Employee, PRESET_TIM_KERJA } from "../types";
import {
  Users,
  Plus,
  Edit2,
  Trash2,
  UserCheck,
  Briefcase,
  Sliders,
  CheckCircle,
  Mail,
  Phone,
  ShieldAlert
} from "lucide-react";

interface PegawaiSecProps {
  currentUser: Employee;
  employees: Employee[];
  onAddEmployee: (employee: Employee) => void;
  onUpdateEmployee: (id: string, updated: Partial<Employee>) => void;
  onDeleteEmployee: (id: string) => void;
}

export default function PegawaiSec({
  currentUser,
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onDeleteEmployee
}: PegawaiSecProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [nama, setNama] = useState("");
  const [nip, setNip] = useState("");
  const [tim, setTim] = useState(PRESET_TIM_KERJA[0]);
  const [jabatan, setJabatan] = useState<"PNS" | "PPPK">("PNS");
  const [golongan, setGolongan] = useState("III");
  const [role, setRole] = useState<"Pegawai" | "Ketua Tim Kerja" | "Super Admin">("Pegawai");
  const [email, setEmail] = useState("");
  const [noHp, setNoHp] = useState("");

  const handleOpenAdd = () => {
    setIsFormOpen(true);
    setEditingId(null);
    setNama("");
    setNip("");
    setTim(currentUser.role === "Ketua Tim Kerja" ? currentUser.timKerja : PRESET_TIM_KERJA[0]);
    setJabatan("PNS");
    setGolongan("III");
    setRole("Pegawai");
    setEmail("");
    setNoHp("");
  };

  const handleOpenEdit = (emp: Employee) => {
    setIsFormOpen(true);
    setEditingId(emp.idPegawai);
    setNama(emp.nama);
    setNip(emp.nip);
    setTim(emp.timKerja);
    setJabatan(emp.jabatan);
    setGolongan(emp.golongan);
    setRole(emp.role);
    setEmail(emp.email);
    setNoHp(emp.noHp);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingId) {
      onUpdateEmployee(editingId, {
        nama,
        nip,
        timKerja: tim,
        jabatan,
        golongan,
        role,
        email,
        noHp
      });
    } else {
      onAddEmployee({
        idPegawai: `peg-${Date.now()}`,
        nama,
        nip,
        timKerja: tim,
        jabatan,
        golongan,
        role,
        email,
        noHp,
        statusAktif: "Aktif"
      });
    }

    setIsFormOpen(false);
  };

  const getRoleStyle = (userRole: string) => {
    switch (userRole) {
      case "Super Admin":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Ketua Tim Kerja":
        return "bg-amber-100 text-amber-800 border-amber-200";
      default:
        return "bg-indigo-50 text-indigo-750 border-indigo-200";
    }
  };

  return (
    <div className="space-y-4 max-h-[calc(100vh-210px)] md:max-h-[640px] overflow-y-auto pr-1">
      {/* Action Header Card */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex justify-between items-center">
        <div>
          <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1">
            <Users size={14} className="text-slate-400" />
            Registry Kepegawaian Unit
          </h4>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Total terdaftar: <b>{employees.length} aparatur</b>
          </p>
        </div>

        {currentUser.role !== "Pegawai" && (
          <button
            onClick={handleOpenAdd}
            className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-all flex items-center gap-1"
          >
            <Plus size={14} />
            Tambah
          </button>
        )}
      </div>

      {/* Editor Overlay Form */}
      {isFormOpen && (
        <div className="bg-white p-4 rounded-xl border border-indigo-200 shadow-sm space-y-3">
          <h5 className="text-xs font-black text-slate-700 uppercase pb-2 border-b border-rose-100">
            {editingId ? "✏️ Reformulasi Profil Pegawai" : "➕ Daftarkan Pegawai Baru"}
          </h5>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[9px] font-bold text-slate-500 mb-0.5">NAMA LENGKAP</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Farhan Alamsyah"
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none text-slate-800"
                required
              />
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-500 mb-0.5">NIP (18 DIGIT)</label>
              <input
                type="text"
                value={nip}
                onChange={(e) => setNip(e.target.value)}
                placeholder="Contoh: 199308122019121004"
                maxLength={18}
                className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none text-slate-800 font-mono"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 mb-0.5">STATUS PEGAWAI</label>
                <select
                  value={jabatan}
                  onChange={(e) => {
                    const status = e.target.value as "PNS" | "PPPK";
                    setJabatan(status);
                    setGolongan(status === "PNS" ? "III" : "IX");
                  }}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                >
                  <option value="PNS">PNS</option>
                  <option value="PPPK">PPPK</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-500 mb-0.5">GOLONGAN</label>
                <select
                  value={golongan}
                  onChange={(e) => setGolongan(e.target.value)}
                  className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                >
                  {jabatan === "PNS" ? (
                    <>
                      <option value="II">II (Pengatur/Muda)</option>
                      <option value="III">III (Penata/Madya)</option>
                      <option value="IV">IV (Pembina/Utama)</option>
                    </>
                  ) : (
                    <>
                      <option value="V">V (Level Terampil)</option>
                      <option value="VII">VII (Level Mahir)</option>
                      <option value="IX">IX (Level Ahli Pertama)</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-500 mb-0.5">TIM KERJA BIDANG</label>
              <select
                value={tim}
                onChange={(e) => setTim(e.target.value)}
                disabled={currentUser.role === "Ketua Tim Kerja"}
                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none disabled:bg-slate-100 disabled:text-slate-500"
              >
                {PRESET_TIM_KERJA.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[9px] font-bold text-slate-500 mb-0.5">HAK PERAN (ROLE)</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                disabled={currentUser.role === "Ketua Tim Kerja"}
                className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none disabled:bg-slate-100 disabled:text-slate-500"
              >
                <option value="Pegawai">Pegawai Biasa</option>
                <option value="Ketua Tim Kerja">Ketua Tim Kerja (Approver)</option>
                {currentUser.role === "Super Admin" && <option value="Super Admin">Super Admin</option>}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] font-bold text-slate-500 mb-0.5">EMAIL RESMI</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@kemkes.go.id"
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-500 mb-0.5">TELEPON/WHATSAPP</label>
                <input
                  type="tel"
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  placeholder="081xxxxx"
                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none text-slate-800"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="submit"
                className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all"
              >
                {editingId ? "Terapkan Perubahan" : "Daftarkan Data"}
              </button>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-lg transition-all"
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Staff directory roster list */}
      <div className="space-y-3">
        {employees.map((emp) => {
          const isMe = emp.nip === currentUser.nip;

          return (
            <div
              key={emp.idPegawai}
              className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-2.5 relative overflow-hidden"
            >
              {isMe && (
                <div className="absolute right-0 top-0 bg-indigo-50 text-indigo-750 font-black text-[8px] px-2.5 py-0.5 rounded-bl uppercase border-l border-b border-indigo-200">
                  Saya
                </div>
              )}

              <div className="flex justify-between items-start">
                <div>
                  <h5 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    {emp.nama}
                  </h5>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">NIP: {emp.nip}</p>
                </div>
                <span
                  className={`text-[8px] font-black uppercase tracking-wider px-2 py-0.5 border rounded-md ${getRoleStyle(
                    emp.role
                  )}`}
                >
                  {emp.role}
                </span>
              </div>

              {/* Status and administrative info block */}
              <div className="p-2.5 bg-slate-50 rounded-lg text-[11px] text-slate-600 space-y-1">
                <p>
                  <b>Tim Kerja Unit:</b> {emp.timKerja}
                </p>
                <p>
                  <b>Bagian Status:</b> {emp.jabatan} • Golongan {emp.golongan}
                </p>

                {/* Additional contacts if set */}
                {(emp.email || emp.noHp) && (
                  <div className="mt-1.5 pt-1.5 border-t border-slate-200/50 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-slate-400">
                    {emp.email && (
                      <span className="flex items-center gap-0.5">
                        <Mail size={11} /> {emp.email}
                      </span>
                    )}
                    {emp.noHp && (
                      <span className="flex items-center gap-0.5">
                        <Phone size={11} /> {emp.noHp}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Action buttons (only for supervisor if not modifying self) */}
              {currentUser.role !== "Pegawai" && !isMe && (
                <div className="flex justify-end gap-1.5 pt-1 border-t border-slate-100">
                  <button
                    onClick={() => handleOpenEdit(emp)}
                    className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-[10px] rounded border border-slate-200 flex items-center gap-0.5 transition-all"
                  >
                    <Edit2 size={10} />
                    Edit
                  </button>
                  {currentUser.role === "Super Admin" && (
                    <button
                      onClick={() => onDeleteEmployee(emp.idPegawai)}
                      className="p-1 px-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[10px] rounded border border-red-200 flex items-center gap-0.5 transition-all"
                    >
                      <Trash2 size={10} />
                      Hapus
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
