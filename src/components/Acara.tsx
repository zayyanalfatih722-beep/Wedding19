import { motion } from "motion/react";
import { Calendar, Clock, MapPin, ExternalLink, Download } from "lucide-react";

export default function Acara() {
  const events = [
    {
      title: "Akad Nikah",
      day: "Senin",
      date: "19 Oktober 2026",
      time: "08.30 WIB",
      venue: "Masjid Agung Babussalam",
      address: "Jl. Tengku Chik Ditiro, Kuta Ateuh, Kecamatan Sukakarya, Kota Sabang, Aceh",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Masjid+Agung+Babussalam+Sabang+Aceh"
    },
    {
      title: "Resepsi Pernikahan",
      day: "Selasa",
      date: "20 Oktober 2026",
      time: "11.00 WIB s/d Selesai",
      venue: "Kediaman Mempelai Wanita",
      address: "Jl. Kelapa Puan No.121, Perumnas By Pass, Kota Sabang, Aceh",
      mapUrl: "https://www.google.com/maps/search/?api=1&query=Jl.+Kelapa+Puan+No.121+Perumnas+By+Pass+Kota+Sabang+Aceh"
    }
  ];

  const getGoogleCalendarUrl = (event: typeof events[0]) => {
    const base = "https://calendar.google.com/calendar/render?action=TEMPLATE";
    const text = encodeURIComponent(`${event.title} - Asri & Rizki`);
    
    // Set appropriate start/end times in UTC (WIB is UTC+7)
    // Akad Nikah: 19 Oct 2026 at 08.30 WIB (01.30 UTC) to 11.30 WIB (04.30 UTC)
    // Resepsi: 20 Oct 2026 at 11.00 WIB (04.00 UTC) to 17.00 WIB (10.00 UTC)
    let dates = "20261019T013000Z/20261019T043000Z";
    if (event.title.toLowerCase().includes("resepsi")) {
      dates = "20261020T040000Z/20261020T100000Z";
    }
    
    const details = encodeURIComponent(`Pernikahan Asri Mauliyana & Rizki Balia.\n\nTempat: ${event.venue}\nAlamat: ${event.address}`);
    const location = encodeURIComponent(`${event.venue}, ${event.address}`);
    
    return `${base}&text=${text}&dates=${dates}&details=${details}&location=${location}`;
  };

  const downloadIcsFile = (event: typeof events[0]) => {
    // Dates in UTC format
    let dates = "DTSTART:20261019T013000Z\r\nDTEND:20261019T043000Z";
    if (event.title.toLowerCase().includes("resepsi")) {
      dates = "DTSTART:20261020T040000Z\r\nDTEND:20261020T100000Z";
    }

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ZCC Signature Wedding//Asri & Rizki//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `SUMMARY:${event.title} - Asri & Rizki`,
      `UID:${event.title.toLowerCase().replace(/\s+/g, "-")}-2026`,
      "SEQUENCE:0",
      "STATUS:CONFIRMED",
      "TRANSP:OPAQUE",
      dates,
      `LOCATION:${event.venue}, ${event.address}`,
      `DESCRIPTION:Pernikahan Asri Mauliyana & Rizki Balia.\\n\\nTempat: ${event.venue}\\nAlamat: ${event.address}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${event.title.toLowerCase().replace(/\s+/g, "_")}_asri_rizki.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="relative w-full py-24 px-6 md:px-12 bg-transparent flex flex-col items-center overflow-hidden">
      {/* Title */}
      <div className="text-center max-w-lg mb-16 space-y-3 relative z-10">
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-burgundy font-semibold block">
          WAKTU &amp; LOKASI ACARA
        </span>
        <h2 className="font-serif text-3xl md:text-4xl text-royal-maroon font-bold tracking-wide">
          Informasi Acara
        </h2>
        <div className="h-[1px] w-24 bg-champagne-gold mx-auto mt-2" />
      </div>

      {/* Cards Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl w-full relative z-10">
        {events.map((event, index) => (
          <motion.div
            key={event.title}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 1.2, delay: index * 0.2 }}
            className="luxury-premium-card flex flex-col overflow-hidden"
          >
            {/* Elegant Luxury Header Panel (Editorial Design, No Photos) */}
            <div className="h-44 relative overflow-hidden bg-royal-maroon flex flex-col items-center justify-center p-6 border-b border-champagne-gold/20">
              {/* Clean Marble Overlay with subtle opacity */}
              <div className="absolute inset-0 marble-overlay opacity-[0.08] pointer-events-none" />
              
              {/* Premium Gold Line-Art Border Frame */}
              <div className="absolute inset-4 rounded-2xl border border-champagne-gold/25 pointer-events-none" />
              
              {/* Flowing Light Shimmer effect on the border */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full pointer-events-none" style={{ animation: 'lightSweep 6s linear infinite' }} />

              {/* Centered Ornamental Gold Line-Art (Floral / Arabesque tipis) */}
              <div className="relative z-10 flex flex-col items-center space-y-4 w-full">
                {/* Elegant floral / line-art top ornament instead of a random icon */}
                <div className="flex items-center justify-center gap-2 text-champagne-gold/60">
                  <span className="h-[0.75px] w-6 bg-champagne-gold/40" />
                  <svg className="w-5 h-5 text-champagne-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M12 2 C13 7, 17 7, 12 12 C7 7, 11 7, 12 2 Z" />
                    <path d="M12 22 C13 17, 17 17, 12 12 C7 17, 11 17, 12 22 Z" />
                    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                  </svg>
                  <span className="h-[0.75px] w-6 bg-champagne-gold/40" />
                </div>

                {/* Premium Title Plate */}
                <div className="relative w-[55%] md:w-[50%] py-3 px-6 bg-white/5 backdrop-blur-md border border-champagne-gold/40 rounded-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),_0_4px_12px_rgba(0,0,0,0.15)] flex items-center justify-center overflow-hidden group">
                  {/* Glowing thin gold borders */}
                  <div className="absolute inset-[1px] rounded-[10px] border border-champagne-gold/15 pointer-events-none" />
                  
                  {/* Left & Right floral ornament inside the plate */}
                  <div className="absolute left-2 text-champagne-gold/65 pointer-events-none">
                    <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1">
                      <circle cx="6" cy="6" r="1.5" fill="currentColor" />
                      <path d="M6 1 C6 4, 9 4, 6 6" />
                      <path d="M6 11 C6 8, 3 8, 6 6" />
                    </svg>
                  </div>

                  <h3 className="font-serif text-xs md:text-sm text-champagne-gold tracking-[0.25em] font-bold uppercase text-center relative z-10">
                    {event.title}
                  </h3>

                  <div className="absolute right-2 text-champagne-gold/65 pointer-events-none">
                    <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1">
                      <circle cx="6" cy="6" r="1.5" fill="currentColor" />
                      <path d="M6 1 C6 4, 3 4, 6 6" />
                      <path d="M6 11 C6 8, 9 8, 6 6" />
                    </svg>
                  </div>
                </div>

                {/* Bottom line ornament */}
                <div className="flex items-center justify-center gap-1.5 opacity-60">
                  <div className="w-1 h-1 rounded-full bg-champagne-gold" />
                  <div className="w-1.5 h-1.5 rounded-full bg-champagne-gold" />
                  <div className="w-1 h-1 rounded-full bg-champagne-gold" />
                </div>
              </div>
            </div>

            {/* Event Details Content */}
            <div className="p-8 space-y-6 flex-1 flex flex-col justify-between">
              
              <div className="space-y-4">
                {/* Date Row */}
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-royal-maroon/5 text-burgundy border border-royal-maroon/10">
                    <Calendar className="w-5 h-5 text-burgundy" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-deep-taupe/50 font-semibold">Hari &amp; Tanggal</h4>
                    <p className="font-serif text-lg text-royal-maroon font-bold">
                      {event.day}, {event.date}
                    </p>
                  </div>
                </div>

                {/* Time Row */}
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-royal-maroon/5 text-burgundy border border-royal-maroon/10">
                    <Clock className="w-5 h-5 text-burgundy" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-deep-taupe/50 font-semibold">Waktu / Pukul</h4>
                    <p className="font-serif text-lg text-royal-maroon font-bold">
                      {event.time}
                    </p>
                  </div>
                </div>

                {/* Location Row */}
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-royal-maroon/5 text-burgundy border border-royal-maroon/10">
                    <MapPin className="w-5 h-5 text-burgundy" />
                  </div>
                  <div>
                    <h4 className="text-xs uppercase tracking-wider text-deep-taupe/50 font-semibold">Tempat / Lokasi</h4>
                    <p className="font-serif text-base text-royal-maroon font-bold">
                      {event.venue}
                    </p>
                    <p className="text-xs text-deep-taupe/70 leading-relaxed mt-1">
                      {event.address}
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation and Calendar Actions */}
              <div className="pt-4 space-y-3.5 border-t border-royal-maroon/5">
                <a
                  href={event.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 rounded-xl border border-royal-maroon text-royal-maroon text-xs tracking-wider uppercase font-serif font-bold text-center hover:bg-royal-maroon hover:text-pearl-white transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer"
                >
                  Buka Google Maps
                  <ExternalLink className="w-4 h-4 text-champagne-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>

                {/* Elegant Add to Calendar section */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="h-[1px] flex-1 bg-royal-maroon/10" />
                    <span className="font-mono text-[9px] uppercase tracking-widest text-deep-taupe/50 font-bold">Simpan Jadwal</span>
                    <span className="h-[1px] flex-1 bg-royal-maroon/10" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => downloadIcsFile(event)}
                      className="py-2.5 rounded-xl bg-white border border-champagne-gold/40 text-burgundy text-[10px] tracking-wider uppercase font-serif font-bold text-center hover:bg-royal-maroon hover:text-white hover:border-transparent transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer group shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5 text-champagne-gold group-hover:scale-110 transition-transform" />
                      iCal (.ics)
                    </button>
                    <a
                      href={getGoogleCalendarUrl(event)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 rounded-xl bg-burgundy/10 text-burgundy border border-burgundy/10 text-[10px] tracking-wider uppercase font-serif font-bold text-center hover:bg-burgundy hover:text-white transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer group shadow-sm"
                    >
                      <Calendar className="w-3.5 h-3.5 text-champagne-gold group-hover:scale-110 transition-transform" />
                      Google Cal
                    </a>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
