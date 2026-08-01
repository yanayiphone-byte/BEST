"use client"

import type React from "react"

import { useState } from "react"
import { Wifi, Tv, Smartphone, Check, ArrowLeft, ShieldCheck } from "lucide-react"

const serviceOptions = [
  { value: "internet", label: "אינטרנט", icon: Wifi },
  { value: "tv", label: "טלוויזיה", icon: Tv },
  { value: "mobile", label: "סלולר", icon: Smartphone },
]

const costOptions = ["עד 150 ₪", "151–250 ₪", "251–400 ₪", "401–600 ₪", "מעל 600 ₪", "לא בטוח/ה"]

type Errors = {
  firstName?: string
  phone?: string
  services?: string
  monthlyCost?: string
  consent?: string
}

function validMobile(v: string) {
  return /^05\d{8}$/.test(v.replace(/\D/g, ""))
}

export function SavingsCheckForm() {
  const [firstName, setFirstName] = useState("")
  const [phone, setPhone] = useState("")
  const [services, setServices] = useState<string[]>([])
  const [monthlyCost, setMonthlyCost] = useState("")
  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)

  function toggleService(value: string) {
    setServices((prev) => (prev.includes(value) ? prev.filter((s) => s !== value) : [...prev, value]))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (firstName.trim().length < 2) next.firstName = "נא להזין שם פרטי"
    if (!validMobile(phone)) next.phone = "נא להזין מספר נייד תקין"
    if (services.length === 0) next.services = "נא לבחור לפחות שירות אחד"
    if (!monthlyCost) next.monthlyCost = "נא לבחור טווח תשלום"
    if (!consent) next.consent = "נדרש אישור ליצירת קשר"

    setErrors(next)
    if (Object.keys(next).length > 0) return

    const payload = {
      firstName: firstName.trim(),
      phone: phone.replace(/\D/g, ""),
      services,
      monthlyCost,
      createdAt: new Date().toISOString(),
    }

    const webhook = process.env.NEXT_PUBLIC_LEADS_WEBHOOK
    if (webhook) {
      try {
        await fetch(webhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      } catch (err) {
        console.error("Lead webhook error:", err)
      }
    } else {
      // fallback to internal API that appends to data/leads.xlsx
      try {
        await fetch('/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } catch (err) {
        console.error('Internal leads API error:', err)
      }
    }

    setSubmitted(true)
  }

  function handleReset() {
    setFirstName("")
    setPhone("")
    setServices([])
    setMonthlyCost("")
    setConsent(false)
    setErrors({})
    setSubmitted(false)
  }

  return (
    <aside
      id="check"
      className="relative overflow-hidden rounded-[28px] border border-[#dbe6f6] bg-white p-6 shadow-[0_28px_80px_rgba(29,71,139,0.17)] sm:p-8"
    >
      {/* top gradient bar */}
      <span className="absolute inset-x-0 top-0 h-[7px] bg-gradient-to-l from-[#175cff] to-[#22d3c5]" />

      {submitted ? (
        <div className="py-10 text-center">
          <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#e1f8f1] text-[#15a87b]">
            <Check className="h-9 w-9" strokeWidth={3} />
          </div>
          <h2 className="mt-4 text-3xl font-extrabold text-[#101b37]">הפרטים התקבלו</h2>
          <p className="mx-auto mt-2 max-w-[340px] leading-relaxed text-[#68748a]">
            נציג בדיקת החיסכון יחזור אליכם עם האפשרויות המתאימות.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 rounded-xl border border-[#dce6f6] bg-white px-4 py-2.5 font-bold text-[#175cff] transition-colors hover:bg-[#f4f8ff]"
          >
            בדיקה נוספת
          </button>
        </div>
      ) : (
        <>
          {/* card top */}
          <div className="mb-6 flex items-start justify-between gap-5">
            <div>
              <span className="rounded-full bg-[#edf3ff] px-3 py-1.5 text-[13px] font-extrabold text-[#175cff]">
                בדיקה מהירה
              </span>
              <h2 className="mt-3 text-[26px] font-extrabold tracking-tight text-[#101b37] sm:text-[29px]">
                בואו נבדוק כמה אפשר לחסוך
              </h2>
              <p className="mt-1 text-sm text-[#68748a]">כמה שאלות קצרות ונוכל להתחיל.</p>
            </div>
            <div className="mt-1 flex gap-1.5">
              <i className="h-[5px] w-7 rounded-full bg-[#175cff]" />
              <i className="h-[5px] w-7 rounded-full bg-[#dbe5f5]" />
              <i className="h-[5px] w-7 rounded-full bg-[#dbe5f5]" />
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* name + phone */}
            <div className="grid gap-x-3 sm:grid-cols-2">
              <label className="mb-4 block">
                <span className="mb-1.5 block text-sm font-extrabold text-[#101b37]">שם פרטי</span>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="איך קוראים לך?"
                  autoComplete="given-name"
                  className={`h-[52px] w-full rounded-xl border bg-[#fbfdff] px-3.5 text-[#101b37] outline-none transition focus:border-[#175cff] focus:shadow-[0_0_0_4px_rgba(23,92,255,0.09)] ${
                    errors.firstName ? "border-[#c43b54]" : "border-[#dce6f6]"
                  }`}
                />
                <small className="mt-1 block min-h-[15px] text-[11px] text-[#c43b54]">{errors.firstName}</small>
              </label>
              <label className="mb-4 block">
                <span className="mb-1.5 block text-sm font-extrabold text-[#101b37]">טלפון נייד</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05X-XXXXXXX"
                  inputMode="tel"
                  autoComplete="tel"
                  className={`h-[52px] w-full rounded-xl border bg-[#fbfdff] px-3.5 text-[#101b37] outline-none transition focus:border-[#175cff] focus:shadow-[0_0_0_4px_rgba(23,92,255,0.09)] ${
                    errors.phone ? "border-[#c43b54]" : "border-[#dce6f6]"
                  }`}
                />
                <small className="mt-1 block min-h-[15px] text-[11px] text-[#c43b54]">{errors.phone}</small>
              </label>
            </div>

            {/* services */}
            <fieldset className="mb-4 border-0 p-0">
              <legend className="mb-1.5 block text-sm font-extrabold text-[#101b37]">
                אילו שירותים יש לכם כיום?
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {serviceOptions.map((opt) => {
                  const checked = services.includes(opt.value)
                  return (
                    <label key={opt.value} className="relative cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleService(opt.value)}
                        className="absolute opacity-0"
                      />
                      <span
                        className={`flex h-[83px] flex-col items-center justify-center gap-1.5 rounded-2xl border text-sm font-bold transition ${
                          checked
                            ? "border-[#175cff] bg-[#edf4ff] text-[#175cff] shadow-[inset_0_0_0_1px_#175cff]"
                            : "border-[#dce6f6] bg-[#fbfdff] text-[#101b37]"
                        }`}
                      >
                        <opt.icon className="h-6 w-6" />
                        {opt.label}
                      </span>
                    </label>
                  )
                })}
              </div>
              <small className="mt-1 block min-h-[15px] text-[11px] text-[#c43b54]">{errors.services}</small>
            </fieldset>

            {/* monthly cost */}
            <label className="mb-4 block">
              <span className="mb-1.5 block text-sm font-extrabold text-[#101b37]">
                כמה אתם משלמים בערך בכל חודש?
              </span>
              <select
                value={monthlyCost}
                onChange={(e) => setMonthlyCost(e.target.value)}
                className={`h-[52px] w-full rounded-xl border bg-[#fbfdff] px-3.5 text-[#101b37] outline-none transition focus:border-[#175cff] focus:shadow-[0_0_0_4px_rgba(23,92,255,0.09)] ${
                  errors.monthlyCost ? "border-[#c43b54]" : "border-[#dce6f6]"
                }`}
              >
                <option value="">בחרו טווח תשלום</option>
                {costOptions.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <small className="mt-1 block min-h-[15px] text-[11px] text-[#c43b54]">{errors.monthlyCost}</small>
            </label>

            {/* consent */}
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#68748a]">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#175cff]"
              />
              <span>אני מאשר/ת יצירת קשר לצורך בדיקת החיסכון בהתאם למדיניות הפרטיות.</span>
            </label>
            <small className="mt-1 block min-h-[15px] text-[11px] text-[#c43b54]">{errors.consent}</small>

            <button
              type="submit"
              className="mt-3 flex h-[57px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-[#175cff] to-[#4b8cff] text-lg font-black text-white shadow-[0_15px_34px_rgba(23,92,255,0.27)] transition-transform hover:-translate-y-0.5"
            >
              בדקו לי ללא עלות
              <ArrowLeft className="h-5 w-5" />
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#68748a]">
              <ShieldCheck className="h-3.5 w-3.5" />
              אין התחייבות ואין צורך בפרטי אשראי
            </p>
          </form>
        </>
      )}
    </aside>
  )
}
