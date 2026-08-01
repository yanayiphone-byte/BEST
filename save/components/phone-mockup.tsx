"use client"

import {
  Search,
  Wifi,
  Smartphone,
  Zap,
  Landmark,
  HeartPulse,
  Settings,
  FileText,
  Home,
  Bell,
  User,
  Hand,
} from "lucide-react"
import { TransitionLink } from "./transition-link"

const expenses = [
  { icon: Wifi, title: "תקשורת", desc: "אינטרנט, סלולר, כללה", amount: "132 ₪", save: "חיסכון חודשי אפשרי" },
  { icon: Smartphone, title: "ביטוחים", desc: "רכב, בריאות, משכנתא", amount: "98 ₪", save: "חיסכון חודשי אפשרי" },
  { icon: Zap, title: "חשמל", desc: "תעריף חכם והתאמה אישית", amount: "64 ₪", save: "חיסכון חודשי אפשרי" },
  { icon: Landmark, title: "בנקים וכרטיסי אשראי", desc: "עמלה, ריבית", amount: "75 ₪", save: "חיסכון חודשי אפשרי" },
  { icon: HeartPulse, title: "משכנתא", desc: "בדיקה מחדש למשכנתא", amount: "1,250 ₪", save: "חיסכון חודשי אפשרי" },
]

export function PhoneMockup() {
  return (
    <div className="relative mx-auto w-[300px] sm:w-[340px]">
      {/* phone frame */}
      <div className="relative rounded-[3rem] border-[6px] border-[#0a1524] bg-[#0a1524] p-1 shadow-2xl shadow-black/40 ring-1 ring-white/10">
        <div className="relative overflow-hidden rounded-[2.6rem] bg-[#0b1a2e]">
          {/* notch */}
          <div className="absolute left-1/2 top-2 z-20 h-6 w-32 -translate-x-1/2 rounded-full bg-[#0a1524]" />

          {/* status bar */}
          <div className="flex items-center justify-between px-6 pb-2 pt-3 text-[11px] font-semibold text-white">
            <span>9:47</span>
            <span className="flex items-center gap-1">
              <span className="text-[10px]">●●●</span>
              <Wifi className="h-3 w-3" />
              <span className="rounded-sm border border-white/60 px-1 text-[8px]">100</span>
            </span>
          </div>

          {/* greeting */}
          <div className="px-5 pb-3 pt-2 text-center">
            <p className="flex items-center justify-center gap-1 text-lg font-bold text-white">
              שלום תומר, <Hand className="h-4 w-4 text-amber-400" />
            </p>
            <p className="mt-1 text-[12px] leading-snug text-white/60">
              כאן רואים את כל ההוצאות שלך
              <br />
              ואיך אנחנו חוסכים לך כסף
            </p>
          </div>

          {/* main scrolling card area */}
          <div className="max-h-[430px] overflow-hidden px-3 pb-3">
            {/* savings card */}
            <div className="rounded-2xl bg-white p-4 shadow-sm">
              <p className="text-center text-[12px] text-slate-500">סך החיסכון הפוטנציאלי שלך</p>
              <p className="mt-1 text-center text-4xl font-extrabold text-slate-900">
                4,732<span className="align-top text-lg"> ₪</span>
                  <span className="ms-1 text-sm font-bold text-[#175cff]">בשנה</span>
              </p>
              <p className="text-center text-[11px] text-slate-400">394 ₪ בממוצע לחודש</p>

              {/* mini chart */}
              <div className="mt-3 h-12 w-full">
                <svg viewBox="0 0 300 48" className="h-full w-full" preserveAspectRatio="none">
                  <polyline
                    points="0,38 40,30 80,34 120,22 160,26 200,14 240,18 300,6"
                    fill="none"
                    stroke="#175cff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <TransitionLink
                href={process.env.NEXT_PUBLIC_EXTERNAL_HTML || "/index-1.html"}
                external={Boolean(process.env.NEXT_PUBLIC_EXTERNAL_HTML)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#175cff] py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-[#1245bd]"
              >
                <Search className="h-4 w-4" />
                בדיקת הצעות חדשות בשבילך
              </TransitionLink>
            </div>

            {/* expenses list */}
            <p className="mb-2 mt-4 px-1 text-right text-sm font-bold text-white">ההוצאות שלך</p>
            <div className="space-y-2">
              {expenses.map((e) => (
                <div
                  key={e.title}
                  className="flex items-center justify-between rounded-xl bg-white px-3 py-2.5 shadow-sm"
                >
                  <div className="text-left">
                    <p className="text-sm font-extrabold text-slate-900">{e.amount}</p>
                    <p className="text-[10px] text-[#175cff]">{e.save}</p>
                  </div>
                  <div className="flex items-center gap-2 text-right">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{e.title}</p>
                      <p className="text-[10px] text-slate-400">{e.desc}</p>
                    </div>
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                      <e.icon className="h-4 w-4 text-slate-500" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* bottom nav */}
          <div className="flex items-center justify-between border-t border-white/10 bg-[#0b1a2e] px-6 py-3">
            {[
              { icon: Settings, label: "הגדרות" },
              { icon: FileText, label: "דוחות" },
              { icon: Home, label: "בית", active: true },
              { icon: Bell, label: "התראות" },
              { icon: User, label: "פרופיל" },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex flex-col items-center gap-1 text-[9px] ${
                  item.active ? "text-[#4d8bff]" : "text-white/45"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
