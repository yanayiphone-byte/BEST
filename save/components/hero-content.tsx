"use client"

import Link from "next/link"
import { TransitionLink } from "./transition-link"
import { Clock, ShieldCheck, Lock, TrendingUp, ChevronLeft } from "lucide-react"

const features = [
  { icon: Clock, title: "חוסך זמן", desc: "לא מתעסק, לא מבזבז" },
  { icon: ShieldCheck, title: "ללא התחייבות", desc: "השירות בחינם" },
  { icon: Lock, title: "מאובטח 100%", desc: "הנתונים שלך מוגנים" },
  { icon: TrendingUp, title: "חוסך אלפי שקלים", desc: "בדיקה אחת שווה הרבה" },
]

export function HeroContent() {
  return (
    <div className="text-right">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#c9f3ec] bg-[#e6fbf7] px-3 py-2 text-sm font-extrabold text-[#0c6f67]">
        <i className="h-2 w-2 rounded-full bg-[#22d3c5]" />
        חיסכון חכם מתחיל בבדיקה אחת
      </div>

      <h1 className="mt-5 text-balance text-4xl font-black leading-[1.05] tracking-tight text-[#101b37] sm:text-5xl">
        האפליקציה שמנהלת את כל ההוצאות שלך{" "}
        <span className="text-[#175cff]">וחוסכת לך אלפי שקלים</span>
      </h1>

      <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-[#68748a]">
        אנחנו בודקים, משווים ומוצאים עבורך את ההצעות המשתלמות ביותר בכל השירותים
        החיוניים. אתה חוסך – אנחנו דואגים לכל השאר.
      </p>

      {/* feature icons */}
      <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
        {features.map((f) => (
          <div key={f.title} className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#dce6f6] bg-[#f4f8ff]">
              <f.icon className="h-6 w-6 text-[#175cff]" />
            </span>
            <p className="mt-3 text-sm font-bold text-[#101b37]">{f.title}</p>
            <p className="text-xs text-[#68748a]">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-10 flex flex-col items-center gap-3 sm:items-start">
        <TransitionLink
          href={process.env.NEXT_PUBLIC_EXTERNAL_HTML || "/index-1.html"}
          external={Boolean(process.env.NEXT_PUBLIC_EXTERNAL_HTML)}
          className="group flex w-full max-w-md items-center justify-center gap-2 rounded-2xl bg-[#175cff] px-8 py-4 text-lg font-bold text-white shadow-[0_18px_40px_rgba(23,92,255,0.25)] transition-transform hover:scale-[1.02] active:scale-100"
        >
          בדיקת חיסכון חינם לוקחת דקה
          <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
        </TransitionLink>
        <p className="text-sm text-[#68748a]">אין צורך בכרטיס אשראי</p>
      </div>
    </div>
  )
}
