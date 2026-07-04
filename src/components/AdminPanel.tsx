import { useState, useRef, useEffect, DragEvent, ChangeEvent, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  Download, 
  Copy, 
  Check, 
  Trash2, 
  Search, 
  Share2, 
  Users, 
  FileSpreadsheet, 
  FileText, 
  Plus, 
  X, 
  QrCode, 
  CheckSquare, 
  Sparkles,
  RefreshCw,
  Sliders,
  ChevronLeft,
  Music,
  Save,
  Play,
  Pause
} from "lucide-react";
import * as XLSX from "xlsx";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { MUSIC_PRESETS, convertToDirectPlayableUrl } from "./AudioPlayer";

interface Guest {
  id: string;
  name: string;
  link: string;
}

export default function AdminPanel() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [importProgress, setImportProgress] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [activeQrGuest, setActiveQrGuest] = useState<Guest | null>(null);
  
  // Passcode Login State
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Theme Customization Settings State
  const [enablePetals, setEnablePetals] = useState(true);
  const [enableBokeh, setEnableBokeh] = useState(true);
  const [themeSaveLoading, setThemeSaveLoading] = useState(false);
  const [themeSaveSuccess, setThemeSaveSuccess] = useState(false);

  // Load session state on mount
  useEffect(() => {
    if (sessionStorage.getItem("zcc_admin_session") === "unlocked") {
      setIsLoggedIn(true);
    }
  }, []);

  // Handle Login submission
  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password === "admin123" || password === "asririzki2026" || password === "asririzki") {
      setIsLoggedIn(true);
      sessionStorage.setItem("zcc_admin_session", "unlocked");
      setLoginError("");
    } else {
      setLoginError("Password salah. Silakan coba lagi.");
    }
  };

  // Load theme settings on mount
  useEffect(() => {
    async function loadThemeSettings() {
      // First check local storage for instant loading fallback
      const localPetals = localStorage.getItem("zcc_theme_petals");
      const localBokeh = localStorage.getItem("zcc_theme_bokeh");
      if (localPetals !== null) setEnablePetals(localPetals === "true");
      if (localBokeh !== null) setEnableBokeh(localBokeh === "true");

      try {
        const snap = await getDoc(doc(db, "settings", "theme"));
        if (snap.exists()) {
          const themeData = snap.data();
          if (themeData) {
            if (typeof themeData.enablePetals === "boolean") {
              setEnablePetals(themeData.enablePetals);
              localStorage.setItem("zcc_theme_petals", String(themeData.enablePetals));
            }
            if (typeof themeData.enableBokeh === "boolean") {
              setEnableBokeh(themeData.enableBokeh);
              localStorage.setItem("zcc_theme_bokeh", String(themeData.enableBokeh));
            }
          }
        }
      } catch (err) {
        console.error("Failed to load theme settings from Firestore:", err);
      }
    }
    loadThemeSettings();
  }, []);

  // Save theme settings to Firestore & LocalStorage
  const handleSaveTheme = async () => {
    setThemeSaveLoading(true);
    setThemeSaveSuccess(false);
    try {
      await setDoc(doc(db, "settings", "theme"), {
        enablePetals,
        enableBokeh,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      localStorage.setItem("zcc_theme_petals", String(enablePetals));
      localStorage.setItem("zcc_theme_bokeh", String(enableBokeh));

      // Trigger custom update event
      window.dispatchEvent(new Event("zcc-theme-updated"));

      setThemeSaveSuccess(true);
      setTimeout(() => setThemeSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save theme settings:", err);
      alert("Gagal menyimpan pengaturan tema. Silakan coba lagi.");
    } finally {
      setThemeSaveLoading(false);
    }
  };
  
  // Custom WhatsApp Message Template with Live Editing
  const [whatsappTemplate, setWhatsappTemplate] = useState(
    "Assalamu'alaikum.\n\nKami mengundang Bapak/Ibu/Saudara/i untuk menghadiri pernikahan kami.\n\nSilakan buka undangan melalui:\n[LINK]\n\nTerima kasih."
  );

  // Custom Background Music Settings State
  const [selectedPreset, setSelectedPreset] = useState("romantic_piano");
  const [customMusicUrl, setCustomMusicUrl] = useState("");
  const [musicSaveLoading, setMusicSaveLoading] = useState(false);
  const [musicSaveSuccess, setMusicSaveSuccess] = useState(false);

  // Preview play state in admin panel
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  // Load current music settings on mount
  useEffect(() => {
    async function loadMusicSettings() {
      try {
        const snap = await getDoc(doc(db, "settings", "music"));
        if (snap.exists()) {
          const musicData = snap.data();
          if (musicData && musicData.url) {
            const foundPreset = MUSIC_PRESETS.find(p => p.url === musicData.url || (musicData.originalUrl && p.url === musicData.originalUrl));
            if (foundPreset) {
              setSelectedPreset(foundPreset.id);
              setCustomMusicUrl("");
            } else {
              setSelectedPreset("custom");
              setCustomMusicUrl(musicData.originalUrl || musicData.url);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load music settings from Firestore:", err);
      }
    }
    loadMusicSettings();
  }, []);

  // Stop preview whenever preset changes or we switch custom
  useEffect(() => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      setPreviewPlaying(false);
    }
  }, [selectedPreset, customMusicUrl]);

  // Handle preview playback toggle
  const togglePreviewPlay = () => {
    if (!previewAudioRef.current) return;
    
    if (previewPlaying) {
      previewAudioRef.current.pause();
      setPreviewPlaying(false);
    } else {
      let previewUrl = "";
      if (selectedPreset === "custom") {
        if (!customMusicUrl.trim()) {
          alert("Silakan masukkan URL musik MP3 kustom terlebih dahulu.");
          return;
        }
        previewUrl = convertToDirectPlayableUrl(customMusicUrl.trim());
      } else {
        const preset = MUSIC_PRESETS.find(p => p.id === selectedPreset);
        if (preset) {
          previewUrl = convertToDirectPlayableUrl(preset.url);
        }
      }

      if (!previewUrl) return;
      
      previewAudioRef.current.src = previewUrl;
      previewAudioRef.current.play()
        .then(() => setPreviewPlaying(true))
        .catch(err => {
          console.error("Gagal memutar preview audio:", err?.message || err);
          alert("Gagal memutar lagu preview. Pastikan URL valid, file berformat audio (MP3), dan link telah di-share ke publik.");
          setPreviewPlaying(false);
        });
    }
  };

  const handleSaveMusic = async () => {
    setMusicSaveLoading(true);
    setMusicSaveSuccess(false);
    try {
      let finalUrl = "";
      let originalUrl = "";
      if (selectedPreset === "custom") {
        if (!customMusicUrl.trim()) {
          alert("Silakan masukkan URL musik MP3 kustom Anda.");
          setMusicSaveLoading(false);
          return;
        }
        originalUrl = customMusicUrl.trim();
        finalUrl = convertToDirectPlayableUrl(originalUrl);
      } else {
        const preset = MUSIC_PRESETS.find(p => p.id === selectedPreset);
        if (preset) {
          finalUrl = preset.url;
          originalUrl = preset.url;
        }
      }

      await setDoc(doc(db, "settings", "music"), {
        url: finalUrl,
        originalUrl: originalUrl,
        presetId: selectedPreset,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      setMusicSaveSuccess(true);
      setTimeout(() => setMusicSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save music settings:", err);
      alert("Gagal menyimpan pengaturan musik. Silakan coba lagi.");
    } finally {
      setMusicSaveLoading(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load guest list from local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem("zcc_wedding_guests");
    if (stored) {
      try {
        setGuests(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to load guests from localStorage", e);
      }
    }
  }, []);

  // Sync guest list to local storage
  const saveToStorage = (updatedGuests: Guest[]) => {
    setGuests(updatedGuests);
    localStorage.setItem("zcc_wedding_guests", JSON.stringify(updatedGuests));
  };

  // Helper to generate personalized link based on current origin
  const generateLink = (name: string) => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://asri-rizki.wedding";
    return `${origin}/?to=${encodeURIComponent(name.trim().toUpperCase())}`;
  };

  // Add individual guest manually
  const handleAddManual = () => {
    if (!inputText.trim()) return;
    const names = inputText
      .split("\n")
      .map((n) => n.trim())
      .filter((n) => n.length > 0);

    const newGuests = names.map((name) => ({
      id: Math.random().toString(36).substring(2, 11).toUpperCase(),
      name: name.toUpperCase(),
      link: generateLink(name),
    }));

    const updated = [...newGuests, ...guests];
    saveToStorage(updated);
    setInputText("");
  };

  // Generic CSV and Excel File parser
  const processFile = (file: File) => {
    const fileType = file.name.split(".").pop()?.toLowerCase();
    if (fileType !== "xlsx" && fileType !== "xls" && fileType !== "csv") {
      alert("Format file tidak didukung. Harap upload file .xlsx, .xls, atau .csv");
      return;
    }

    setImportProgress(10);
    const reader = new FileReader();

    reader.onload = (e) => {
      setImportProgress(40);
      try {
        let parsedNames: string[] = [];

        if (fileType === "csv") {
          const text = e.target?.result as string;
          const lines = text.split(/\r?\n/);
          let colIndex = 0;

          if (lines.length > 0) {
            // Read header
            const headerCols = lines[0].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
            const foundIndex = headerCols.findIndex(col => 
              col.replace(/^["']|["']$/g, "").trim().toLowerCase() === "nama tamu"
            );
            if (foundIndex !== -1) {
              colIndex = foundIndex;
            }
          }

          setImportProgress(60);
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            const columns = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
            if (columns[colIndex]) {
              const nameValue = columns[colIndex].replace(/^["']|["']$/g, "").trim();
              if (nameValue && nameValue.toLowerCase() !== "nama tamu" && nameValue.toLowerCase() !== "nama") {
                parsedNames.push(nameValue);
              }
            }
          }
        } else {
          // Process XLSX / XLS
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rawRows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];

          setImportProgress(70);
          if (rawRows.length > 0) {
            const headers = rawRows[0].map(h => String(h).trim().toLowerCase());
            let colIndex = headers.indexOf("nama tamu");
            if (colIndex === -1) {
              colIndex = headers.indexOf("nama");
            }
            if (colIndex === -1) {
              colIndex = 0; // fallback to first column
            }

            for (let i = 1; i < rawRows.length; i++) {
              const row = rawRows[i];
              if (row && row[colIndex]) {
                const nameValue = String(row[colIndex]).trim();
                if (nameValue) {
                  parsedNames.push(nameValue);
                }
              }
            }
          }
        }

        setImportProgress(90);
        if (parsedNames.length > 0) {
          const newGuests = parsedNames.map((name) => ({
            id: Math.random().toString(36).substring(2, 11).toUpperCase(),
            name: name.toUpperCase(),
            link: generateLink(name),
          }));

          // Merge without refresh
          saveToStorage([...newGuests, ...guests]);
          setImportProgress(100);
          setTimeout(() => setImportProgress(null), 1500);
        } else {
          alert("Tidak ada nama tamu yang terdeteksi di dalam file.");
          setImportProgress(null);
        }
      } catch (err) {
        console.error(err);
        alert("Terjadi kesalahan saat memproses file. Pastikan format file sesuai.");
        setImportProgress(null);
      }
    };

    if (fileType === "csv") {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  };

  // Drag and drop event handlers
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  // File input change handler
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // Helper function for robust copying with fallback
  const robustCopy = (textToCopy: string, onSuccess: () => void) => {
    const fallbackCopy = (text: string) => {
      try {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        const successful = document.execCommand("copy");
        document.body.removeChild(textArea);
        if (successful) {
          onSuccess();
        } else {
          console.error("Fallback copy failed");
        }
      } catch (err) {
        console.error("Fallback copy crashed: ", err);
      }
    };

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(textToCopy)
          .then(() => {
            onSuccess();
          })
          .catch((err) => {
            console.error("Clipboard API failed, using fallback: ", err);
            fallbackCopy(textToCopy);
          });
      } else {
        fallbackCopy(textToCopy);
      }
    } catch (err) {
      console.error("Copy failed, trying fallback: ", err);
      fallbackCopy(textToCopy);
    }
  };

  // Copy single link
  const copySingleLink = (id: string, link: string) => {
    robustCopy(link, () => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  // Copy all format messages
  const copyAllLinks = () => {
    if (guests.length === 0) return;
    const textToCopy = guests
      .map((g) => {
        const messageText = whatsappTemplate.replace("[LINK]", g.link);
        return `${g.name}:\n${messageText}`;
      })
      .join("\n\n====================\n\n");

    robustCopy(textToCopy, () => {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    });
  };

  // Export back as CSV
  const exportToCsv = () => {
    if (guests.length === 0) return;
    const headers = "Nama Tamu,Link Personal\n";
    const rows = guests
      .map((g) => `"${g.name.replace(/"/g, '""')}", "${g.link}"`)
      .join("\n");
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(headers + rows);
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", `Daftar_Tamu_Asri_Rizki_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export back as Excel (.xlsx)
  const exportToExcel = () => {
    if (guests.length === 0) return;
    const dataToExport = guests.map((g, idx) => ({
      "No": idx + 1,
      "Nama Tamu": g.name,
      "Link Personal": g.link
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar Tamu");
    
    // Auto fit column widths
    const maxNameLen = Math.max(...guests.map(g => g.name.length), 10);
    worksheet["!cols"] = [
      { wch: 6 },
      { wch: maxNameLen + 5 },
      { wch: 50 }
    ];

    XLSX.writeFile(workbook, `Daftar_Tamu_Asri_Rizki_${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  // Single Delete
  const handleDeleteGuest = (id: string) => {
    const updated = guests.filter((g) => g.id !== id);
    saveToStorage(updated);
  };

  // Wipe entire local DB
  const handleClearAllGuests = () => {
    if (window.confirm("Apakah Anda yakin ingin menghapus seluruh " + guests.length + " tamu secara permanen? Tindakan ini tidak dapat dibatalkan.")) {
      saveToStorage([]);
    }
  };

  // Format link for WhatsApp Share
  const getWhatsAppShareLink = (guest: Guest) => {
    const formattedText = whatsappTemplate.replace("[LINK]", guest.link);
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(formattedText)}`;
  };

  // Filtered guests list
  const filteredGuests = guests.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#150306] text-[#F5E7EC] flex items-center justify-center py-12 px-4 relative overflow-hidden select-none">
        {/* Glowing abstract background ornaments */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#2D0A12] via-[#1A0307] to-[#0A0002] z-0" />
        <div className="absolute top-[10%] left-[10%] w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(216,184,123,0.12)_0%,_rgba(0,0,0,0)_65%)] filter blur-2xl z-0" />
        <div className="absolute bottom-[10%] right-[10%] w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(122,31,54,0.15)_0%,_rgba(0,0,0,0)_65%)] filter blur-2xl z-0" />

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full max-w-md p-8 md:p-10 rounded-3xl bg-white/[0.02] border border-[#D8B87B]/20 backdrop-blur-md shadow-2xl flex flex-col items-center space-y-6"
        >
          {/* Circular monogram ornament */}
          <div className="relative w-24 h-24 rounded-full border border-[#D8B87B]/20 flex items-center justify-center bg-[#7A1F36]/10 shadow-[0_0_20px_rgba(122,31,54,0.15)]">
            <span className="font-serif text-2xl text-[#D8B87B] font-extralight tracking-wider">A & R</span>
            <div className="absolute inset-1 rounded-full border border-dashed border-[#D8B87B]/10" />
          </div>

          <div className="text-center space-y-2">
            <span className="font-mono text-[9px] tracking-[0.45em] text-[#D8B87B] uppercase font-bold block">
              ZCC WEDDING ADMINISTRATOR
            </span>
            <h2 className="font-serif text-xl font-bold text-white uppercase tracking-wider">
              Protected Area Login
            </h2>
            <div className="h-[0.5px] w-12 bg-[#D8B87B]/30 mx-auto" />
            <p className="text-xs text-[#F5E7EC]/60 px-4 leading-relaxed">
              Silakan masukkan kata sandi keamanan untuk mengakses panel kelola tamu undangan Asri & Rizki.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="w-full space-y-4">
            <div className="space-y-1.5">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan Password Admin"
                className="w-full text-center text-sm p-3.5 rounded-xl border border-white/10 bg-black/40 focus:outline-none focus:border-[#D8B87B] focus:ring-1 focus:ring-[#D8B87B] text-white font-mono placeholder-white/20"
                autoFocus
              />
              <AnimatePresence>
                {loginError && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-center text-[11px] text-rose-400 font-sans mt-1"
                  >
                    ⚠️ {loginError}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#7A1F36] to-[#4A101E] text-[#FFF5E6] font-serif text-[11px] tracking-[0.25em] uppercase font-bold hover:shadow-[0_8px_25px_rgba(122,31,54,0.35)] transition-all duration-300 cursor-pointer border border-[#D8B87B]/15"
            >
              Masuk Panel
            </button>
          </form>

          <a
            href="/"
            className="text-[10px] font-mono tracking-widest text-[#D8B87B]/60 hover:text-[#D8B87B] transition-colors uppercase pt-2"
          >
            ← Kembali ke Undangan
          </a>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#150306] text-[#F5E7EC] py-10 px-4 md:px-8 relative overflow-hidden select-none">
      
      {/* Decorative Blur Spheres */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(122,31,54,0.15)_0%,_rgba(21,3,6,0)_70%)] filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[radial-gradient(circle_at_center,_rgba(216,184,123,0.1)_0%,_rgba(21,3,6,0)_70%)] filter blur-3xl pointer-events-none" />

      {/* Styled Inline Keyframes */}
      <style>{`
        @keyframes shimmer-slow {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .premium-text-shimmer {
          background: linear-gradient(90deg, #D8B87B 0%, #FFF5E6 25%, #D8B87B 50%, #FFF5E6 75%, #D8B87B 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer-slow 8s linear infinite;
        }
      `}</style>

      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        
        {/* Upper Header */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-[#D8B87B]/10 pb-6">
          <div className="text-center sm:text-left space-y-1">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="p-1 rounded-md bg-[#7A1F36]/30 text-[#D8B87B] border border-[#D8B87B]/10">
                <Sparkles className="w-4 h-4" />
              </span>
              <span className="font-mono text-[9px] tracking-[0.4em] text-[#D8B87B] uppercase font-bold">
                ZCC SIGNATURE WEDDING
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-light tracking-wide text-white uppercase">
              <span className="premium-text-shimmer block font-bold">Panel Administrasi Tamu</span>
            </h1>
            <p className="font-sans text-xs text-[#F5E7EC]/60">
              Kelola daftar tamu undangan, generate link personal, import Excel &amp; CSV secara instan.
            </p>
          </div>

          <a 
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.03] border border-white/5 hover:border-[#D8B87B]/30 hover:bg-white/[0.06] text-white/80 hover:text-white transition-all duration-300 text-xs font-mono"
          >
            <ChevronLeft className="w-4 h-4" />
            Lihat Undangan (Tamu)
          </a>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-md flex items-center justify-between shadow-xl">
            <div className="space-y-1">
              <span className="font-mono text-[9px] text-[#D8B87B]/70 tracking-widest block uppercase">Total Tamu Undangan</span>
              <span className="font-serif text-3xl font-bold text-white tracking-wide">{guests.length}</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#7A1F36]/20 flex items-center justify-center text-[#D8B87B] border border-[#D8B87B]/10">
              <Users className="w-6 h-6" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-md flex items-center justify-between shadow-xl">
            <div className="space-y-1">
              <span className="font-mono text-[9px] text-[#D8B87B]/70 tracking-widest block uppercase">Import Status</span>
              <span className="font-serif text-sm font-bold text-emerald-400 tracking-wide block py-1.5 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-emerald-500" />
                Siap Diproses
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-md flex items-center justify-between shadow-xl">
            <div className="space-y-1">
              <span className="font-mono text-[9px] text-[#D8B87B]/70 tracking-widest block uppercase">Sistem Penyimpanan</span>
              <span className="font-serif text-sm font-semibold text-[#D8B87B] tracking-wide block py-1.5">
                LocalStorage Browser
              </span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-[#D8B87B] border border-amber-500/20">
              <RefreshCw className="w-5 h-5 animate-[spin_8s_linear_infinite]" />
            </div>
          </div>
        </div>

        {/* Input Methods Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Drag & Drop zone and spreadsheet uploading */}
          <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-md flex flex-col justify-between space-y-4 shadow-2xl relative">
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#D8B87B]" />
                <h3 className="font-serif text-base font-bold text-white tracking-wide uppercase">
                  Metode 1: Import Spreadsheets
                </h3>
              </div>
              <p className="font-sans text-xs text-[#F5E7EC]/60 leading-relaxed">
                Upload atau drop file spreadsheet Anda (Excel <strong>.xlsx / .xls</strong> atau <strong>.csv</strong>). Sistem akan memindai kolom pertama dengan tajuk <strong>&quot;Nama Tamu&quot;</strong> secara cerdas atau menggunakan kolom pertama secara langsung.
              </p>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 space-y-3 ${
                isDragging
                  ? "border-[#D8B87B] bg-[#7A1F36]/20 scale-[0.99]"
                  : "border-[#D8B87B]/20 bg-white/[0.01] hover:border-[#D8B87B]/40 hover:bg-white/[0.02]"
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#7A1F36]/20 flex items-center justify-center text-[#D8B87B] border border-[#D8B87B]/20">
                <Upload className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="font-serif text-xs font-bold text-[#D8B87B] uppercase tracking-wider">
                  Tarik &amp; Lepaskan File Di Sini
                </p>
                <p className="font-sans text-[10px] text-[#F5E7EC]/55">
                  Mendukung .xlsx, .xls, .csv hingga 5.000+ baris tamu sekaligus
                </p>
              </div>
              <button className="px-4 py-1.5 rounded-lg bg-[#7A1F36] hover:bg-[#5E1627] text-white text-[10px] font-mono tracking-wider uppercase font-bold transition-all">
                Pilih File Manual
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".xlsx, .xls, .csv"
                className="hidden"
              />
            </div>

            {/* Import Progress Bar */}
            <AnimatePresence>
              {importProgress !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-1 bg-white/[0.02] border border-[#D8B87B]/10 p-3.5 rounded-xl"
                >
                  <div className="flex justify-between items-center text-[10px] font-mono text-[#D8B87B]">
                    <span>MEMPROSES DATA TAMU...</span>
                    <span>{importProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-[#7A1F36] to-[#D8B87B]"
                      initial={{ width: "0%" }}
                      animate={{ width: `${importProgress}%` }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Manual copy pasting */}
          <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-md flex flex-col justify-between space-y-4 shadow-2xl">
            
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D8B87B]" />
                <h3 className="font-serif text-base font-bold text-white tracking-wide uppercase">
                  Metode 2: Tambah Manual / Copy Paste
                </h3>
              </div>
              <p className="font-sans text-xs text-[#F5E7EC]/60 leading-relaxed">
                Ketikkan atau salin daftar nama tamu secara manual di bawah. Pisahkan setiap nama dengan menekan tombol <strong>Enter (baris baru)</strong> untuk memproses banyak tamu sekaligus.
              </p>
            </div>

            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={4}
              className="w-full text-xs p-3.5 rounded-xl border border-white/10 bg-black/40 focus:outline-none focus:border-[#D8B87B] focus:ring-1 focus:ring-[#D8B87B] text-white font-mono leading-relaxed"
              placeholder="Contoh:&#10;BAPAK AHMAD SUBAGJO&#10;KELUARGA IBU HANIFAH&#10;ANDI PRANATA"
            />

            <button
              onClick={handleAddManual}
              disabled={!inputText.trim()}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#7A1F36] to-[#4A101E] text-[#FFF5E6] font-serif text-[11px] tracking-[0.2em] uppercase font-bold hover:shadow-[0_8px_25px_rgba(122,31,54,0.35)] disabled:opacity-40 disabled:pointer-events-none transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer border border-[#D8B87B]/15"
            >
              <Plus className="w-4 h-4" />
              Generate Link Tamu
            </button>
          </div>

        </div>

        {/* WhatsApp Message Template Live Editor */}
        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-md shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#D8B87B]/10 pb-3">
            <div className="space-y-0.5">
              <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">
                Kustomisasi Template WhatsApp
              </h3>
              <p className="font-sans text-[11px] text-[#F5E7EC]/50">
                Pesan ini akan disalin otomatis saat menekan tombol share ke tamu undangan.
              </p>
            </div>
            <span className="font-mono text-[9px] text-[#D8B87B] bg-[#7A1F36]/20 px-2.5 py-1 rounded-md border border-[#D8B87B]/10 uppercase font-semibold">
              Gunakan tag [LINK] untuk menyisipkan tautan
            </span>
          </div>

          <textarea
            value={whatsappTemplate}
            onChange={(e) => setWhatsappTemplate(e.target.value)}
            rows={4}
            className="w-full text-xs p-4 rounded-xl border border-white/10 bg-black/30 focus:outline-none focus:border-[#D8B87B] focus:ring-1 focus:ring-[#D8B87B] text-white font-sans leading-relaxed"
            placeholder="Ketik pesan undangan WhatsApp di sini..."
          />
        </div>

        {/* Background Music Settings Section */}
        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-md shadow-2xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#D8B87B]/10 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Music className="w-4 h-4 text-[#D8B87B]" />
                <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">
                  Pengaturan Musik Backsound Pernikahan
                </h3>
              </div>
              <p className="font-sans text-[11px] text-[#F5E7EC]/50">
                Pilih musik backsound undangan yang akan diputar otomatis ketika tamu membuka undangan Anda.
              </p>
            </div>
            <span className="font-mono text-[9px] text-[#D8B87B] bg-[#7A1F36]/20 px-2.5 py-1 rounded-md border border-[#D8B87B]/10 uppercase font-semibold">
              Global & Auto-sync untuk Semua Tamu
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Presets List */}
            <div className="space-y-3">
              <span className="text-xs font-serif font-bold text-[#D8B87B] uppercase tracking-wide block">
                Pilihan Musik Preset yang Tersedia:
              </span>
              <div className="space-y-2">
                {MUSIC_PRESETS.map((preset) => (
                  <label
                    key={preset.id}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-300 cursor-pointer ${
                      selectedPreset === preset.id
                        ? "border-[#D8B87B] bg-[#7A1F36]/15 text-white"
                        : "border-white/5 bg-black/20 hover:bg-black/30 text-white/70 hover:text-white"
                    }`}
                  >
                    <input
                      type="radio"
                      name="musicPreset"
                      checked={selectedPreset === preset.id}
                      onChange={() => {
                        setSelectedPreset(preset.id);
                        setCustomMusicUrl("");
                      }}
                      className="accent-[#D8B87B] h-4 w-4"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-serif font-bold tracking-wide">{preset.name}</p>
                      <p className="text-[10px] font-mono text-white/40 truncate max-w-[280px]">
                        {preset.url}
                      </p>
                    </div>
                  </label>
                ))}

                <label
                  className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-300 cursor-pointer ${
                    selectedPreset === "custom"
                      ? "border-[#D8B87B] bg-[#7A1F36]/15 text-white"
                      : "border-white/5 bg-black/20 hover:bg-black/30 text-white/70 hover:text-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="musicPreset"
                    checked={selectedPreset === "custom"}
                    onChange={() => setSelectedPreset("custom")}
                    className="accent-[#D8B87B] h-4 w-4"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-serif font-bold tracking-wide">🔗 Gunakan Link MP3 Kustom Sendiri</p>
                    <p className="text-[10px] font-sans text-white/40">
                      Masukkan link lagu MP3 kustom dari internet (Google Drive, Dropbox, dll.)
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Custom Input or Instructions */}
            <div className="flex flex-col justify-between space-y-4">
              {/* Invisible HTML5 preview audio tag */}
              <audio ref={previewAudioRef} onEnded={() => setPreviewPlaying(false)} className="hidden" />

              {selectedPreset === "custom" ? (
                <div className="space-y-3 bg-black/20 p-4.5 rounded-2xl border border-white/5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-serif font-bold text-white block">
                      Masukkan URL File Lagu (.mp3):
                    </span>
                    {customMusicUrl.trim() && (
                      <button
                        onClick={togglePreviewPlay}
                        className={`text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-all duration-300 font-sans font-semibold cursor-pointer ${
                          previewPlaying 
                            ? "bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse" 
                            : "bg-[#D8B87B]/20 text-[#D8B87B] border border-[#D8B87B]/30 hover:bg-[#D8B87B]/30"
                        }`}
                      >
                        {previewPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                        {previewPlaying ? "Stop Tes" : "Tes Putar"}
                      </button>
                    )}
                  </div>
                  <input
                    type="url"
                    value={customMusicUrl}
                    onChange={(e) => setCustomMusicUrl(e.target.value)}
                    placeholder="https://contoh.com/lagu-nikah-saya.mp3"
                    className="w-full text-xs p-3 rounded-xl border border-white/10 bg-black/40 focus:outline-none focus:border-[#D8B87B] focus:ring-1 focus:ring-[#D8B87B] text-white font-mono"
                  />
                  <div className="space-y-1.5 p-3 rounded-xl bg-[#7A1F36]/10 border border-[#D8B87B]/10">
                    <p className="text-[10px] font-serif font-semibold text-[#D8B87B]">💡 Tips Link Google Drive / Dropbox:</p>
                    <ul className="list-disc pl-4 text-[9.5px] text-[#F5E7EC]/70 space-y-1 leading-relaxed">
                      <li>Pastikan file lagu sudah disetting <strong>&quot;Siapa saja memiliki link&quot; (Anyone with the link)</strong>.</li>
                      <li>Untuk <strong>Dropbox</strong>, ganti bagian akhir link dari <code>?dl=0</code> menjadi <code>?dl=1</code> agar bisa langsung diputar.</li>
                      <li>Sistem audio browser memerlukan direct download link file audio yang diakhiri dengan ekstensi format lagu <code>.mp3</code>.</li>
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-center items-center text-center p-6 border border-dashed border-white/10 rounded-2xl bg-black/10 flex-1 space-y-3 font-sans">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-[#7A1F36]/20 flex items-center justify-center text-[#D8B87B]">
                      <Music className="w-5 h-5 animate-pulse" />
                    </div>
                    <button
                      onClick={togglePreviewPlay}
                      className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#D8B87B] text-black flex items-center justify-center hover:scale-110 transition-all duration-200 cursor-pointer shadow-md border border-black/10"
                      title="Preview preset song"
                    >
                      {previewPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    </button>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-serif font-bold text-[#D8B87B] uppercase tracking-wider">Musik Preset Terpilih</p>
                    <p className="text-[11px] text-[#F5E7EC]/60 px-4 leading-relaxed">
                      Anda memilih salah satu melodi instrumen klasik terbaik. Musik ini telah dioptimalkan secara teknis agar cepat dimuat dan tidak membebani kuota internet tamu.
                    </p>
                  </div>
                </div>
              )}

              <button
                onClick={handleSaveMusic}
                disabled={musicSaveLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#7A1F36] to-[#4A101E] text-[#FFF5E6] font-serif text-[11px] tracking-[0.2em] uppercase font-bold hover:shadow-[0_8px_25px_rgba(122,31,54,0.35)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer border border-[#D8B87B]/15"
              >
                {musicSaveLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-[#D8B87B]" />
                ) : musicSaveSuccess ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {musicSaveLoading ? "MENYIMPAN..." : musicSaveSuccess ? "BERHASIL DISIMPAN!" : "SIMPAN PENGATURAN MUSIK"}
              </button>
            </div>
          </div>
        </div>

        {/* Background Theme Settings Section */}
        <div className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-md shadow-2xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#D8B87B]/10 pb-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#D8B87B]" />
                <h3 className="font-serif text-sm font-bold text-white uppercase tracking-wider">
                  Pengaturan Tema & Efek Visual Undangan
                </h3>
              </div>
              <p className="font-sans text-[11px] text-[#F5E7EC]/50">
                Sesuaikan efek visual dan dekorasi dinamis di halaman utama undangan pernikahan.
              </p>
            </div>
            <span className="font-mono text-[9px] text-[#D8B87B] bg-[#7A1F36]/20 px-2.5 py-1 rounded-md border border-[#D8B87B]/10 uppercase font-semibold">
              Live & Real-time Sync
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Visual Toggles */}
            <div className="space-y-4">
              <span className="text-xs font-serif font-bold text-[#D8B87B] uppercase tracking-wide block">
                Aktifkan / Nonaktifkan Efek Dekorasi:
              </span>
              
              <div className="space-y-3">
                {/* Petals Toggle */}
                <label className="flex items-center justify-between p-4 rounded-2xl border border-white/5 bg-black/20 hover:bg-black/30 transition-all duration-300 cursor-pointer">
                  <div className="space-y-0.5 pr-4">
                    <p className="text-xs font-serif font-bold text-white">🌸 Kelopak Bunga Berjatuhan (Floating Petals)</p>
                    <p className="text-[10px] text-white/50 font-sans">
                      Menampilkan animasi kelopak bunga mawar/sakura yang berguguran secara halus di latar belakang.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enablePetals}
                    onChange={(e) => setEnablePetals(e.target.checked)}
                    className="accent-[#D8B87B] h-5 w-5 cursor-pointer rounded-md"
                  />
                </label>

                {/* Bokeh Toggle */}
                <label className="flex items-center justify-between p-4 rounded-2xl border border-white/5 bg-black/20 hover:bg-black/30 transition-all duration-300 cursor-pointer">
                  <div className="space-y-0.5 pr-4">
                    <p className="text-xs font-serif font-bold text-white">✨ Kilauan Cahaya Latar (Bokeh Ambient Glows)</p>
                    <p className="text-[10px] text-white/50 font-sans">
                      Menampilkan bulatan-bulatan bokeh cahaya keemasan yang berkedip lembut di belakang konten.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={enableBokeh}
                    onChange={(e) => setEnableBokeh(e.target.checked)}
                    className="accent-[#D8B87B] h-5 w-5 cursor-pointer rounded-md"
                  />
                </label>
              </div>
            </div>

            {/* Preview Box */}
            <div className="flex flex-col justify-between space-y-4">
              <div className="flex flex-col justify-center items-center text-center p-6 border border-dashed border-white/10 rounded-2xl bg-black/10 flex-1 space-y-3 font-sans">
                <div className="w-10 h-10 rounded-full bg-[#D8B87B]/10 flex items-center justify-center text-[#D8B87B] border border-[#D8B87B]/10">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-serif font-bold text-[#D8B87B] uppercase tracking-wider">Pratinjau Pengaturan Tema</p>
                  <p className="text-[11px] text-[#F5E7EC]/60 px-4 leading-relaxed">
                    Pengaturan ini bersifat global dan langsung tersinkronisasi ke seluruh perangkat tamu undangan yang sedang membuka website ini dalam hitungan detik.
                  </p>
                </div>
              </div>

              <button
                onClick={handleSaveTheme}
                disabled={themeSaveLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#7A1F36] to-[#4A101E] text-[#FFF5E6] font-serif text-[11px] tracking-[0.2em] uppercase font-bold hover:shadow-[0_8px_25px_rgba(122,31,54,0.35)] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer border border-[#D8B87B]/15"
              >
                {themeSaveLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-[#D8B87B]" />
                ) : themeSaveSuccess ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {themeSaveLoading ? "MENYIMPAN..." : themeSaveSuccess ? "TEMA BERHASIL DISIMPAN!" : "SIMPAN PENGATURAN TEMA"}
              </button>
            </div>
          </div>
        </div>

        {/* Table & Filtering Section */}
        <div className="p-6 rounded-3xl bg-white/[0.01] border border-white/5 shadow-2xl space-y-5">
          
          {/* Table Header Controls */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2.5 flex-1 max-w-md relative">
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-white/40">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-10 pr-4 py-2.5 rounded-xl border border-white/10 focus:outline-none focus:border-[#D8B87B] focus:ring-1 focus:ring-[#D8B87B] bg-black/30 font-sans text-white placeholder-white/30"
                placeholder="Cari nama tamu undangan..."
              />
            </div>

            {guests.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={copyAllLinks}
                  className="px-3.5 py-2 rounded-xl border border-[#D8B87B]/30 text-[#D8B87B] hover:bg-[#D8B87B] hover:text-[#21090F] transition-all text-[10px] font-mono tracking-wider uppercase font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedAll ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy Semua Link WA
                </button>
                <button
                  onClick={exportToExcel}
                  className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white transition-all text-[10px] font-mono tracking-wider uppercase font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Excel (.xlsx)
                </button>
                <button
                  onClick={exportToCsv}
                  className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white transition-all text-[10px] font-mono tracking-wider uppercase font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
                <button
                  onClick={handleClearAllGuests}
                  className="px-3 py-2 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                  title="Hapus Semua Data"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Table Container */}
          {guests.length === 0 ? (
            <div className="border border-dashed border-white/10 rounded-2xl p-16 text-center bg-white/[0.01]">
              <Users className="w-12 h-12 text-[#D8B87B]/30 mx-auto mb-4 animate-pulse" />
              <p className="font-serif text-base font-bold text-[#D8B87B] uppercase tracking-widest">
                Daftar Tamu Masih Kosong
              </p>
              <p className="font-sans text-xs text-[#F5E7EC]/50 mt-1.5 max-w-md mx-auto leading-relaxed">
                Mulai upload file Excel/CSV atau tambahkan nama secara manual untuk menghasilkan tautan undangan eksklusif secara instan.
              </p>
            </div>
          ) : (
            <div className="border border-white/5 rounded-2xl overflow-hidden shadow-xs bg-white/[0.01] overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/[0.03] text-[#D8B87B] text-[10px] font-mono uppercase tracking-wider border-b border-white/5">
                    <th className="py-4 px-4 font-bold text-center w-14">No</th>
                    <th className="py-4 px-4 font-bold">Nama Tamu</th>
                    <th className="py-4 px-4 font-bold">Link Personal</th>
                    <th className="py-4 px-4 font-bold text-center w-[220px]">Aksi &amp; Distribusi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredGuests.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-xs text-white/40">
                        Tidak ada tamu yang cocok dengan pencarian &quot;{searchQuery}&quot;
                      </td>
                    </tr>
                  ) : (
                    filteredGuests.map((guest, idx) => (
                      <tr key={guest.id} className="hover:bg-white/[0.02] text-xs transition-colors duration-200">
                        <td className="py-3 px-4 font-mono text-[10.5px] text-white/50 text-center">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-4 font-serif text-[12.5px] font-bold text-[#FFFDFB] uppercase tracking-wider">
                          {guest.name}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-mono text-[10.5px] text-[#D8B87B]/80 hover:text-white truncate max-w-[280px] lg:max-w-[400px]">
                            <a 
                              href={guest.link} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="hover:underline flex items-center gap-1.5 cursor-pointer inline-flex"
                            >
                              {guest.link}
                            </a>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            
                            {/* Copy Link Button */}
                            <button
                              onClick={() => copySingleLink(guest.id, guest.link)}
                              className="p-2 rounded-xl border border-[#D8B87B]/20 text-[#D8B87B] hover:bg-[#D8B87B] hover:text-[#21090F] transition-all cursor-pointer flex items-center gap-1 font-mono text-[10px]"
                              title="Salin Link Personal"
                            >
                              {copiedId === guest.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span>Salin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            {/* WhatsApp Share Button */}
                            <a
                              href={getWhatsAppShareLink(guest)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 rounded-xl bg-[#25D366] text-white hover:bg-[#20ba5a] transition-all flex items-center gap-1 cursor-pointer font-mono text-[10px] font-bold"
                              title="Bagikan via WhatsApp"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>Share</span>
                            </a>

                            {/* QR Code Trigger Button */}
                            <button
                              onClick={() => setActiveQrGuest(guest)}
                              className="p-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-[#D8B87B]/40 text-white/90 hover:text-white transition-all cursor-pointer flex items-center gap-1 font-mono text-[10px]"
                              title="Lihat QR Code"
                            >
                              <QrCode className="w-3.5 h-3.5 text-[#D8B87B]" />
                              <span>QR</span>
                            </button>

                            {/* Delete single guest */}
                            <button
                              onClick={() => handleDeleteGuest(guest.id)}
                              className="p-2 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-all cursor-pointer"
                              title="Hapus Tamu"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

        </div>

      </div>

      {/* QR Code Display Modal */}
      <AnimatePresence>
        {activeQrGuest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#0c0204]/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#FFFDFB] text-[#2D0A12] w-full max-w-sm rounded-[24px] overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.6)] border border-[#D8B87B]/20 p-6 space-y-5 text-center relative"
            >
              <button
                onClick={() => setActiveQrGuest(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-[#2D0A12]/60 hover:text-[#2D0A12] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-1 py-1.5">
                <span className="font-mono text-[8px] tracking-[0.3em] text-[#7A1F36] block uppercase font-bold">
                  QR CODE PERSONAL
                </span>
                <h3 className="font-serif text-lg font-bold text-royal-maroon uppercase tracking-wide truncate max-w-[280px] mx-auto">
                  {activeQrGuest.name}
                </h3>
                <div className="h-[0.5px] w-20 bg-gradient-to-r from-transparent via-[#D8B87B]/50 to-transparent mx-auto" />
              </div>

              {/* High resolution premium QR code from QRServer API */}
              <div className="bg-white p-4 rounded-2xl border border-royal-maroon/5 inline-block shadow-inner">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(activeQrGuest.link)}&color=2D0A12&bgcolor=FFFFFF`}
                  alt={`QR Code for ${activeQrGuest.name}`}
                  className="w-48 h-48 mx-auto"
                />
              </div>

              <div className="space-y-3">
                <p className="font-sans text-[11px] text-[#2D0A12]/70 leading-relaxed px-2">
                  Tamu dapat memindai QR Code ini menggunakan kamera smartphone untuk langsung mengakses undangan personal mereka secara instan.
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      robustCopy(activeQrGuest.link, () => {
                        alert("Tautan disalin!");
                      });
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border border-royal-maroon/20 hover:bg-royal-maroon/5 transition-all text-[11px] font-mono tracking-wider font-bold text-royal-maroon uppercase cursor-pointer"
                  >
                    Salin Link
                  </button>
                  <a
                    href={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(activeQrGuest.link)}&color=2D0A12&bgcolor=FFFFFF&download=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2 px-3 rounded-xl bg-royal-maroon hover:bg-[#2D0A12] text-white transition-all text-[11px] font-mono tracking-wider font-bold uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh QR
                  </a>
                </div>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
