import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Bot,
  Send,
  Sparkles,
  Image as ImageIcon,
  User,
  RefreshCw,
  FileText,
  Check,
  Loader2,
  Download,
  AlertCircle,
  HelpCircle,
  Settings,
  Flame,
  Zap,
  Gauge
} from "lucide-react";

interface Message {
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

export default function AsistenSec() {
  // Toggle between Chatbot or Image Generator tabs
  const [activeTab, setActiveTab] = useState<"chatbot" | "image">("chatbot");

  // Chat state
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      text: "Selamat datang! Saya adalah Asisten AI LemburKu. Saya bisa membantu Anda mengajukan lembur, membuat uraian tugas dinas kepegawaian standar aparatur Kemenkes, memformulasikan justifikasi, atau memahami regulasi terbaru. Pilih peran saya di pengaturan bawah untuk respon yang spesifik!",
      timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [selectedModel, setSelectedModel] = useState<string>("gemini-3.5-flash");
  const [selectedRole, setSelectedRole] = useState<string>("analis_sdm");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Role mappings & System Instructions
  const rolesInfoConfig: Record<string, { title: string; desc: string; prompt: string }> = {
    analis_sdm: {
      title: "Pakar Analis SDM Aparatur",
      desc: "Membantu membuat deskripsi tugas dinas yang formal dan terstruktur.",
      prompt: "Anda adalah analis SDM Aparatur Kementerian Kesehatan RI. Tugas Anda adalah membantu PNS/PPPK memformulasikan deskripsi atau uraian tugas lembur yang logis, kredibel, dan sesuai standar birokrasi, menghindari penolakan dari Kepala Bagian atau Ketua Tim. Berikan contoh yang formal, padat, dan akurat."
    },
    konsultan_regulasi: {
      title: "Konsultan Aturan & Kebijakan",
      desc: "Menjawab pertanyaan seputar batas lembur, SPTJM, dan hak lembur birokrasi.",
      prompt: "Anda adalah Konsultan Hukum & Kebijakan Biro Kepegawaian Kemenkes RI. Berikan jawaban komprehensif berdasarkan peraturan PMK/MenpanRB tentang batas jam lembur (maksimal 40 jam sebulan), kelengkapan nota dinas pendukung, SPTJM, perhitungan uang lembur, dan kewajiban pelaporan administrasi."
    },
    nota_dinas_creator: {
      title: "Teknis Nota Dinas & SPTJM",
      desc: "Membantu menyusun draft naskah dinas penugasan resmi.",
      prompt: "Anda adalah asisten administrasi sekretariat birokrasi. Bantu pengguna mendraf naskah resmi, nota dinas usulan, justifikasi tertulis, atau surat pernyataan tanggung jawab mutlak (SPTJM) dengan gaya bahasa baku kedinasan Republik Indonesia."
    }
  };

  // Image Generation State
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageSize, setImageSize] = useState<"1K" | "2K" | "4K">("1K");
  const [generatedImg, setGeneratedImg] = useState<string>("");
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [imageError, setImageError] = useState("");

  // Scroll to bottom of chat
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsgText = chatInput;
    setChatInput("");

    const newMessages: Message[] = [
      ...messages,
      {
        role: "user",
        text: userMsgText,
        timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      },
    ];
    setMessages(newMessages);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          model: selectedModel,
          systemInstruction: rolesInfoConfig[selectedRole].prompt,
        }),
      });

      if (!response.ok) {
        throw new Error("Gagal menerima balasan dari server.");
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.text,
          timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: `⚠️ Maaf, ada kendala koneksi AI: ${err.message}. Pastikan API Key Gemini sudah terkonfigurasi dengan benar di Secrets panel.`,
          timestamp: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleGenerateImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim() || isImageLoading) return;

    setIsImageLoading(true);
    setImageError("");
    setGeneratedImg("");

    try {
      const response = await fetch("/api/gemini/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: imagePrompt,
          size: imageSize,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal menghasilkan gambar dari server.");
      }

      setGeneratedImg(data.imageUrl);
    } catch (err: any) {
      setImageError(err.message || "Gagal menghasilkan sketsa bukti.");
    } finally {
      setIsImageLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-2xl overflow-hidden shadow-sm border border-indigo-100">
      {/* Tab Switcher Area */}
      <div className="flex border-b border-indigo-100 bg-white">
        <button
          onClick={() => setActiveTab("chatbot")}
          className={`flex-1 py-3.5 text-center font-semibold text-sm flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === "chatbot"
              ? "border-indigo-600 text-indigo-700 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Bot size={18} />
          Asisten Lembur AI
        </button>
        <button
          onClick={() => setActiveTab("image")}
          className={`flex-1 py-3.5 text-center font-semibold text-sm flex items-center justify-center gap-2 border-b-2 transition-all ${
            activeTab === "image"
              ? "border-indigo-600 text-indigo-700 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ImageIcon size={18} />
          Ilustrator Bukti AI
        </button>
      </div>

      {/* Main Feature Container */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {activeTab === "chatbot" ? (
            <motion.div
              key="chatbot"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col h-full h-[calc(100vh-270px)] md:h-[580px]"
            >
              {/* Top Configuration Bar */}
              <div className="p-3 bg-white border-b border-indigo-100 flex flex-wrap gap-2 items-center justify-between shadow-xs">
                {/* Brand & Model */}
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 p-1 bg-indigo-50 border border-indigo-200 rounded-lg text-xs font-semibold text-indigo-800">
                    <Sparkles size={13} className="text-indigo-600 animate-pulse" />
                    <span>Mode:</span>
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="bg-transparent font-semibold cursor-pointer outline-none text-indigo-900 border-none p-0 pr-1"
                    >
                      <option value="gemini-3.1-flash-lite">Analis Cepat (Flash-Lite)</option>
                      <option value="gemini-3.5-flash">Analis Kemenkes (3.5-Flash)</option>
                      <option value="gemini-3.1-pro-preview">Analis Ahli (3.1-Pro)</option>
                    </select>
                  </div>

                  {/* Role selection dropdown */}
                  <div className="flex items-center gap-1.5 p-1 bg-amber-50 border border-amber-200 rounded-lg text-xs font-semibold text-amber-800">
                    <Settings size={13} className="text-amber-600" />
                    <span>Peran:</span>
                    <select
                      value={selectedRole}
                      onChange={(e) => setSelectedRole(e.target.value)}
                      className="bg-transparent font-semibold cursor-pointer outline-none text-amber-900 border-none p-0 pr-1"
                    >
                      <option value="analis_sdm">SDM Aparatur</option>
                      <option value="konsultan_regulasi">Tim Aturan Kerja</option>
                      <option value="nota_dinas_creator">Konseptor Naskah</option>
                    </select>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 font-mono hidden sm:block">
                  {selectedModel === "gemini-3.1-pro-preview" ? "⚠️ Paid Pro Key" : "API Auto-Guided"}
                </div>
              </div>

              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
                {messages.map((m, idx) => {
                  const isAssistant = m.role === "assistant";
                  return (
                    <div
                      key={idx}
                      className={`flex ${isAssistant ? "justify-start" : "justify-end"} items-end gap-2`}
                    >
                      {isAssistant && (
                        <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-sm border border-indigo-500">
                          <Bot size={15} />
                        </div>
                      )}
                      <div className="flex flex-col max-w-[85%]">
                        <div
                          className={`p-3 rounded-2xl text-sm leading-relaxed shadow-xs ${
                            isAssistant
                              ? "bg-white text-slate-800 rounded-bl-none border border-slate-100"
                              : "bg-indigo-600 text-white rounded-br-none"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{m.text}</p>
                        </div>
                        <span className={`text-[10px] text-slate-400 mt-1 ${!isAssistant ? "text-right" : ""}`}>
                          {m.timestamp}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {isChatLoading && (
                  <div className="flex justify-start items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0 animate-bounce">
                      <Bot size={15} />
                    </div>
                    <div className="bg-white p-3 rounded-2xl rounded-bl-none border border-slate-100 shadow-xs flex items-center gap-2">
                      <Loader2 size={16} className="text-indigo-600 animate-spin" />
                      <span className="text-xs text-slate-400 font-mono">Sedang merumuskan jawaban...</span>
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleSendChat} className="p-3 bg-white border-t border-indigo-100 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Tanyakan pada ${rolesInfoConfig[selectedRole].title}...`}
                  className="flex-1 px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:bg-white text-slate-800 transition-all"
                  disabled={isChatLoading}
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatLoading}
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl font-semibold text-sm shadow-sm transition-all shrink-0 flex items-center justify-center"
                >
                  <Send size={16} />
                </button>
              </form>

              {/* Guided Suggestions / Quick Draft Prompts */}
              <div className="bg-white px-3 pb-3 pt-1 border-t border-slate-100 overflow-x-auto whitespace-nowrap flex gap-1.5 scrollbar-thin">
                <button
                  type="button"
                  onClick={() => setChatInput("Tuliskan deskripsi lengkap pekerjaan lembur rekap absensi dinas")}
                  className="px-2.5 py-1.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-slate-600 hover:text-emerald-700 transition-all rounded-lg text-xs"
                >
                  ✍️ Deskripsi Absensi
                </button>
                <button
                  type="button"
                  onClick={() => setChatInput("Berapa batas jam kerja lembur bagai PPPK di Kemenkes RI?")}
                  className="px-2.5 py-1.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-slate-600 hover:text-emerald-700 transition-all rounded-lg text-xs"
                >
                  📖 Aturan Batasan Lembur
                </button>
                <button
                  type="button"
                  onClick={() => setChatInput("Buatkan draft nota dinas pengajuan lembur tim kerja akhir bulan")}
                  className="px-2.5 py-1.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 text-slate-600 hover:text-emerald-700 transition-all rounded-lg text-xs"
                >
                  📄 Draft Nota Dinas
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="image"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="p-4 space-y-4 overflow-y-auto h-[calc(100vh-270px)] md:h-[580px]"
            >
              <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/60 text-amber-900 text-xs flex gap-2">
                <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={16} />
                <div>
                  <p className="font-semibold">Format Bukti Sampingan / Sketsa Foto</p>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    Gunakan fitur ini untuk membuat sketsa pendukung dokumentasi lembur Anda (seperti ilustrasi diagram pelaporan, bagan alur kerja, cetak biru, atau pelindung cover laporan dinas) dengan resolusi resmi.
                  </p>
                </div>
              </div>

              {/* Form Input Generator */}
              <form onSubmit={handleGenerateImage} className="space-y-3.5 bg-white p-4 rounded-xl border border-indigo-100 shadow-xs">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Deskripsikan Gambar / Foto Bukti Yang Ingin Digambar
                  </label>
                  <textarea
                    value={imagePrompt}
                    onChange={(e) => setImagePrompt(e.target.value)}
                    placeholder="Contoh: Sketsa blueprint arsitektur jaringan komputer Kemenkes RI, bersih, gaya blueprint teoretikal..."
                    rows={3}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-800 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:bg-white resize-none transition-all"
                    required
                  />
                </div>

                {/* Affordance Size Selector */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Ukuran Resolusi Gambar
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-lg">
                      {(["1K", "2K", "4K"] as const).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setImageSize(sz)}
                          className={`py-1 text-center font-bold text-xs rounded-md transition-all ${
                            imageSize === sz
                              ? "bg-white text-indigo-700 shadow-xs"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="submit"
                      disabled={isImageLoading || !imagePrompt.trim()}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg font-bold text-sm shadow-xs transition-all flex items-center justify-center gap-2"
                    >
                      {isImageLoading ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Membuat Sketsa...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          <span>Hasilkan Bukti</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

              {/* Error messages feedback */}
              {imageError && (
                <div className="p-3 bg-red-50/50 border border-red-200 rounded-xl text-red-800 text-xs flex gap-2 items-center">
                  <AlertCircle size={16} className="text-red-600 shrink-0" />
                  <span>{imageError}</span>
                </div>
              )}

              {/* Result Area */}
              <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-xs flex flex-col items-center justify-center min-h-[220px]">
                {isImageLoading ? (
                  <div className="text-center space-y-2">
                    <Loader2 size={36} className="text-indigo-600 animate-spin mx-auto" />
                    <p className="text-xs text-slate-400 font-mono animate-pulse">Menghubungi gemini-3-pro-image-preview...</p>
                    <p className="text-[10px] text-slate-400 max-w-xs leading-relaxed">
                      Proses render resolusi tinggi ({imageSize}) memerlukan waktu sebentar... mohon tunggu.
                    </p>
                  </div>
                ) : generatedImg ? (
                  <div className="w-full space-y-3">
                    <div className="relative group overflow-hidden rounded-lg border border-slate-200 shadow-inner">
                      <img
                        src={generatedImg}
                        alt="Bukti Lampiran Lembur AI"
                        className="w-full h-auto object-cover max-h-[380px]"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                        <a
                          href={generatedImg}
                          download={`bukti_lembur_ai_${imageSize}_${Date.now()}.png`}
                          className="p-2.5 bg-white/95 rounded-full hover:scale-110 shadow-md text-indigo-800 hover:text-indigo-900 transition-all"
                          title="Unduh Gambar Resmi"
                        >
                          <Download size={18} />
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-full">
                          Kualitas {imageSize}
                        </span>
                        <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] truncate" title={imagePrompt}>
                          Promp: {imagePrompt}
                        </p>
                      </div>
                      <a
                        href={generatedImg}
                        download={`bukti_lembur_ai_${imageSize}.png`}
                        className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                      >
                        <Download size={13} />
                        Unduh Bukti Gambar
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-6 bg-slate-50 rounded-lg border border-dashed border-slate-300 w-full">
                    <HelpCircle size={32} className="text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-600">Belum Ada Gambar Bukti</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Gunakan formulir di atas untuk mender rincian lampiran lembur Anda secara instan.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
