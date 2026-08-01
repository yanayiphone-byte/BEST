import {
  Wifi,
  Smartphone,
  Tv,
  Zap,
  Flame,
  Car,
  HeartPulse,
  Home,
  CreditCard,
  Landmark,
  Star,
  ChevronLeft,
} from "lucide-react"

const services = [
  { icon: Wifi, label: "תקשורת" },
  { icon: Smartphone, label: "סלולר" },
  { icon: Tv, label: "טלוויזיה" },
  { icon: Zap, label: "חשמל" },
  { icon: Flame, label: "גז" },
  { icon: Car, label: "ביטוח רכב" },
  { icon: HeartPulse, label: "ביטוח בריאות" },
  { icon: Home, label: "ביטוח דירה" },
  { icon: CreditCard, label: "כרטיסי אשראי" },
  { icon: Landmark, label: "משכנתא" },
]

export function ServicesSection() {
  return (
    <section id="savings" className="bg-[#f4f8ff] py-16">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_320px]">
          {/* services grid */}
          <div>
            <div className="mb-10 text-center">
              <span className="text-sm font-extrabold text-[#175cff]">הכל במקום אחד</span>
              <h2 className="mt-2.5 text-3xl font-black tracking-tight text-[#101b37]">
                כל השירותים במקום אחד
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-y-8 sm:grid-cols-5">
              {services.map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-3 text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#dce6f6] bg-white shadow-[0_10px_24px_rgba(36,73,131,0.06)]">
                    <s.icon className="h-6 w-6 text-[#175cff]" />
                  </span>
                  <span className="text-sm font-medium text-[#68748a]">{s.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* testimonials card */}
          <div className="rounded-[21px] border border-[#dce6f6] bg-white p-7 text-center shadow-[0_18px_50px_rgba(36,73,131,0.11)]">
            <h3 className="text-xl font-black text-[#101b37]">לקוחות מספרים</h3>
            <div className="mt-4 flex items-center justify-center gap-2">
              <span className="text-2xl font-black text-[#101b37]">4.9/5</span>
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-[#175cff] text-[#175cff]" />
                ))}
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#68748a]">
              אלפי משפחות כבר חוסכות בזכותנו בכל חודש.
            </p>
            <button
              type="button"
              className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-[#175cff] transition-colors hover:text-[#1245bd]"
            >
              קרא עוד ביקורות
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
