import { useEffect, useState, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";
import { RSVP } from "../types";
import { Send, Users, CheckCircle, MessageSquare, Heart, Clock } from "lucide-react";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid || null,
      email: auth?.currentUser?.email || null,
      emailVerified: auth?.currentUser?.emailVerified || null,
      isAnonymous: auth?.currentUser?.isAnonymous || null,
      tenantId: auth?.currentUser?.tenantId || null,
      providerInfo: auth?.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function RsvpUcapan() {
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<"Hadir" | "Tidak Hadir" | "Ragu-ragu">("Hadir");
  const [guestsCount, setGuestsCount] = useState(1);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Real-time wishes state
  const [wishes, setWishes] = useState<RSVP[]>([]);
  const [fetching, setFetching] = useState(true);

  // Read wishes in real-time from Firestore
  useEffect(() => {
    const pathForOnSnapshot = "rsvps";
    const q = query(collection(db, pathForOnSnapshot), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedWishes: RSVP[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.message && data.message.trim() !== "") {
          fetchedWishes.push({
            id: doc.id,
            name: data.name,
            attendance: data.attendance,
            guestsCount: data.guestsCount,
            message: data.message,
            createdAt: data.createdAt ? data.createdAt.toDate() : new Date(),
          });
        }
      });
      setWishes(fetchedWishes);
      setFetching(false);
    }, (error) => {
      setFetching(false);
      handleFirestoreError(error, OperationType.GET, pathForOnSnapshot);
    });

    return () => unsubscribe();
  }, []);

  // Submit RSVP Form
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    const pathForWrite = "rsvps";
    try {
      await addDoc(collection(db, pathForWrite), {
        name: name.trim(),
        attendance,
        guestsCount: Number(guestsCount),
        message: message.trim(),
        createdAt: serverTimestamp(),
      });

      setSuccess(true);
      setName("");
      setMessage("");
      setGuestsCount(1);
      setAttendance("Hadir");
      
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, pathForWrite);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative w-full py-24 px-6 md:px-12 bg-transparent flex flex-col items-center overflow-hidden">
      {/* Background Layer */}
      <div className="absolute inset-0 marble-overlay opacity-30 pointer-events-none" />
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-royal-maroon/5 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-champagne-gold/5 rounded-full filter blur-3xl pointer-events-none" />

      {/* Main Grid Wrapper */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 max-w-6xl w-full relative z-10">
        
        {/* RSVP FORM COLUMN */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="space-y-8"
        >
          <div className="space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-burgundy font-semibold block">
              RSVP CONFIRMATION
            </span>
            <h2 className="font-serif text-3xl md:text-4xl text-royal-maroon font-bold tracking-wide">
              Konfirmasi Kehadiran
            </h2>
            <p className="font-serif text-sm italic text-deep-taupe/70 leading-relaxed">
              Silakan isi formulir di bawah ini untuk mengonfirmasi kehadiran Anda pada hari bahagia kami.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="luxury-premium-card p-8 space-y-6">
            
            {/* Field: Nama */}
            <div className="space-y-2">
              <label htmlFor="rsvp_name" className="block text-xs uppercase tracking-widest text-royal-maroon font-semibold">
                Nama Lengkap
              </label>
              <input
                id="rsvp_name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama Anda..."
                className="w-full px-5 py-3.5 rounded-xl border border-champagne-gold/40 bg-pearl-white/80 text-deep-taupe text-sm font-sans focus:outline-none focus:border-royal-maroon focus:ring-1 focus:ring-royal-maroon transition-all"
              />
            </div>

            {/* Field: Konfirmasi Kehadiran */}
            <div className="space-y-2">
              <label className="block text-xs uppercase tracking-widest text-royal-maroon font-semibold">
                Konfirmasi Kehadiran
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(["Hadir", "Tidak Hadir", "Ragu-ragu"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setAttendance(status)}
                    className={`py-3 px-3 rounded-xl border text-xs font-serif font-semibold tracking-wider text-center transition-all cursor-pointer ${
                      attendance === status
                        ? "bg-royal-maroon border-royal-maroon text-pearl-white shadow-md shadow-royal-maroon/20"
                        : "border-champagne-gold/40 hover:border-royal-maroon text-deep-taupe bg-pearl-white/50"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Field: Jumlah Tamu (Conditional) */}
            {attendance !== "Tidak Hadir" && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-2"
              >
                <label htmlFor="rsvp_guests" className="block text-xs uppercase tracking-widest text-royal-maroon font-semibold flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-burgundy" />
                  Jumlah Tamu
                </label>
                <select
                  id="rsvp_guests"
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="w-full px-5 py-3.5 rounded-xl border border-champagne-gold/40 bg-pearl-white/80 text-deep-taupe text-sm focus:outline-none focus:border-royal-maroon transition-all"
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {num} Orang
                    </option>
                  ))}
                </select>
              </motion.div>
            )}

            {/* Field: Ucapan & Doa */}
            <div className="space-y-2">
              <label htmlFor="rsvp_message" className="block text-xs uppercase tracking-widest text-royal-maroon font-semibold">
                Ucapan &amp; Doa Restu
              </label>
              <textarea
                id="rsvp_message"
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan pesan, ucapan selamat, dan doa restu terbaik Anda untuk kedua mempelai..."
                className="w-full px-5 py-3.5 rounded-xl border border-champagne-gold/40 bg-pearl-white/80 text-deep-taupe text-sm font-sans focus:outline-none focus:border-royal-maroon focus:ring-1 focus:ring-royal-maroon transition-all resize-none"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-royal-maroon to-burgundy text-pearl-white font-serif text-sm tracking-[0.15em] uppercase font-bold hover:shadow-lg hover:shadow-royal-maroon/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4 text-champagne-gold" />
              {loading ? "MENGIRIM..." : "KIRIM KONFIRMASI"}
            </button>

            {/* Success Feedback Banner */}
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center gap-3"
                >
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                  <p className="text-xs font-serif leading-relaxed">
                    Terima kasih! Konfirmasi kehadiran dan ucapan doa Anda telah berhasil kami simpan.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

          </form>
        </motion.div>

        {/* REAL-TIME WISHES COLUMN */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="space-y-8 flex flex-col h-full"
        >
          <div className="space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-burgundy font-semibold block flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-burgundy" />
              GUEST WISHES
            </span>
            <h2 className="font-serif text-3xl md:text-4xl text-royal-maroon font-bold tracking-wide">
              Doa &amp; Ucapan Restu
            </h2>
            <div className="h-[1px] w-20 bg-champagne-gold" />
          </div>

          {/* Wishes List Container */}
          <div className="luxury-premium-card flex-1 p-6 flex flex-col justify-between max-h-[500px] overflow-y-auto no-scrollbar space-y-4">
            
            {fetching ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-burgundy/60">
                <div className="w-6 h-6 rounded-full border-2 border-dashed border-royal-maroon animate-spin" />
                <span className="font-mono text-[10px] tracking-widest uppercase">Memuat ucapan...</span>
              </div>
            ) : wishes.length === 0 ? (
              /* Request specific empty state fallback */
              <div className="py-16 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-royal-maroon/5 flex items-center justify-center mx-auto text-champagne-gold">
                  <Heart className="w-6 h-6 text-burgundy" />
                </div>
                <div className="space-y-1">
                  <p className="font-serif text-lg font-bold text-royal-maroon">
                    Belum ada ucapan &amp; doa.
                  </p>
                  <p className="font-serif text-sm italic text-deep-taupe/60">
                    Jadilah yang pertama memberikan doa dan restu.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pr-1">
                {wishes.map((wish) => (
                  <motion.div
                    key={wish.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-2xl bg-[#FFF9FB]/80 backdrop-blur-xs border border-champagne-gold/15 shadow-sm relative space-y-2.5"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-serif text-sm font-bold text-royal-maroon tracking-wide">
                          {wish.name}
                        </h4>
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-serif font-bold uppercase tracking-wider mt-1 ${
                          wish.attendance === "Hadir"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                            : wish.attendance === "Tidak Hadir"
                            ? "bg-rose-50 text-rose-700 border border-rose-100"
                            : "bg-amber-50 text-amber-700 border border-amber-100"
                        }`}>
                          {wish.attendance} {wish.attendance !== "Tidak Hadir" && `• ${wish.guestsCount} Orang`}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[9px] font-mono text-deep-taupe/40">
                        <Clock className="w-3 h-3" />
                        {wish.createdAt instanceof Date ? wish.createdAt.toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit"
                        }) : ""}
                      </div>
                    </div>
                    <p className="font-serif italic text-xs md:text-sm text-deep-taupe/85 leading-relaxed bg-white/40 p-2.5 rounded-lg border border-black/[0.02]">
                      "{wish.message}"
                    </p>
                  </motion.div>
                ))}
              </div>
            )}

          </div>
        </motion.div>

      </div>
    </section>
  );
}
