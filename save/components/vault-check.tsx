"use client"

import type React from "react"
import { useMemo, useRef, useState } from "react"

const COMMUNICATION_TARGET = 169
const MOBILE_TARGET_PER_LINE = 21.9

function money(value: number) {
  return (
    value.toLocaleString("he-IL", {
      minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
      maximumFractionDigits: 2,
    }) + " ₪"
  )
}

function humanSize(bytes: number) {
  if (bytes < 1024) return bytes + " B"
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
  return (bytes / (1024 * 1024)).toFixed(1) + " MB"
}

function isAllowedInvoiceFile(file: File) {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
    "image/heif",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ]
  return allowedTypes.includes(file.type) || /\.(pdf|jpe?g|png|webp|heic|heif|docx?)$/i.test(file.name)
}

function validMobile(value: string) {
  return /^05\d{8}$/.test(value.replace(/\D/g, ""))
}

const COMMUNICATION_PROVIDERS = [
  "HOT",
  "yes",
  "Partner",
  "Cellcom TV",
  "Bezeq",
  "NEXT TV",
  "STING+",
  "FreeTV",
  "019",
  "018 Xfone",
  "Triple C",
  { value: "Other", label: "חברה אחרת" },
]

const MOBILE_PROVIDERS = [
  "Pelephone",
  "Cellcom",
  "Partner",
  "HOT mobile",
  "Golan Telecom",
  "wecom",
  "019 Mobile",
  { value: "Rami Levy Communications", label: "רמי לוי" },
  "012 Mobile",
  { value: "Other", label: "חברה אחרת" },
]

const ELECTRICITY_PROVIDERS = [
  { value: "IEC", label: "חברת החשמל" },
  { value: "Bezeq Energy", label: "בזק energy" },
  { value: "Super Power Electra", label: "סופר פאוור" },
  { value: "Cellcom Energy", label: "סלקום אנרג׳י" },
  { value: "Amisragaz Electricity", label: "אמישראגז חשמל" },
  { value: "HOT Energy", label: "HOT energy" },
  { value: "Pazgas Electricity", label: "פזגז חשמל" },
  { value: "Partner Power", label: "Partner Power" },
  { value: "Rami Levy Energy", label: "רמי לוי אנרגיה" },
  { value: "Other", label: "ספק אחר" },
]

type Mode = "questions" | "upload"

export function VaultCheck() {
  const [mode, setMode] = useState<Mode>("questions")

  // questions fields
  const [firstName, setFirstName] = useState("")
  const [phone, setPhone] = useState("")
  const [services, setServices] = useState<string[]>([])
  const [communicationProvider, setCommunicationProvider] = useState("")
  const [mobileProvider, setMobileProvider] = useState("")
  const [electricityProvider, setElectricityProvider] = useState("")
  const [monthlyCost, setMonthlyCost] = useState("")
  const [mobileLines, setMobileLines] = useState("")
  const [mobileMonthlyCost, setMobileMonthlyCost] = useState("")
  const [electricityMonthlyCost, setElectricityMonthlyCost] = useState("")

  // upload fields
  const [uploadFirstName, setUploadFirstName] = useState("")
  const [uploadPhone, setUploadPhone] = useState("")
  const [billType, setBillType] = useState("")
  const [uploadProvider, setUploadProvider] = useState("")
  const [files, setFiles] = useState<File[]>([])
  const [dragover, setDragover] = useState(false)

  const [consent, setConsent] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const vaultRef = useRef<HTMLDivElement>(null)

  // live status + animated display
  const [statusText, setStatusText] = useState("ממתין לנתוני הבדיקה")
  const [statusRunning, setStatusRunning] = useState(false)
  const [revealKey, setRevealKey] = useState(0)

  const communicationActive = services.includes("internet") || services.includes("tv")
  const mobileActive = services.includes("mobile")
  const electricityActive = services.includes("electricity")

  const numeric = (v: string) => {
    if (!v || v === "unknown") return 0
    const parsed = Number.parseFloat(v)
    return Number.isFinite(parsed) ? parsed : 0
  }

  const vault = useMemo(() => {
    const communicationSpend = communicationActive ? numeric(monthlyCost) : 0
    const lines = mobileActive ? Number.parseInt(mobileLines, 10) || 0 : 0
    const mobileSpend = mobileActive ? numeric(mobileMonthlyCost) : 0
    const electricitySpend = electricityActive ? numeric(electricityMonthlyCost) : 0

    const communicationSaving = communicationActive
      ? Math.max(Math.round((communicationSpend - COMMUNICATION_TARGET) * 100) / 100, 0)
      : 0
    const mobileTargetBill = Math.round(lines * MOBILE_TARGET_PER_LINE * 100) / 100
    const mobileSaving = mobileActive ? Math.max(Math.round((mobileSpend - mobileTargetBill) * 100) / 100, 0) : 0
    const electricitySaving = electricityActive ? Math.round(electricitySpend * 0.06 * 100) / 100 : 0

    const currentSpend = Math.round((communicationSpend + mobileSpend + electricitySpend) * 100) / 100
    const monthlyTotal = Math.round((communicationSaving + mobileSaving + electricitySaving) * 100) / 100
    const newMonthlySpend = Math.max(Math.round((currentSpend - monthlyTotal) * 100) / 100, 0)
    const yearlyTotal = Math.round(monthlyTotal * 12 * 100) / 100
    const averagePerLine = lines ? Math.round((mobileSpend / lines) * 100) / 100 : 0
    const progress = Math.min(Math.round((yearlyTotal / 5000) * 100), 100)

    return {
      communicationSaving,
      mobileSaving,
      electricitySaving,
      currentSpend,
      monthlyTotal,
      newMonthlySpend,
      yearlyTotal,
      lines,
      averagePerLine,
      progress,
    }
  }, [
    communicationActive,
    mobileActive,
    electricityActive,
    monthlyCost,
    mobileLines,
    mobileMonthlyCost,
    electricityMonthlyCost,
  ])

  const hasSavings = vault.yearlyTotal > 0

  function dropCoins() {
    const el = vaultRef.current
    if (!el) return
    for (let i = 0; i < 5; i++) {
      const coin = document.createElement("span")
      coin.className = "coin"
      coin.textContent = "🪙"
      coin.style.left = 35 + Math.random() * 30 + "%"
      coin.style.animationDelay = i * 0.12 + "s"
      el.appendChild(coin)
      setTimeout(() => coin.remove(), 1800)
    }
  }

  function changeService(value: string, checked: boolean) {
    setServices((prev) => (checked ? [...prev, value] : prev.filter((s) => s !== value)))
    if (value === "internet" || value === "tv") {
      if (!checked && !(value === "internet" ? services.includes("tv") : services.includes("internet"))) {
        setMonthlyCost("")
        setCommunicationProvider("")
      }
    }
    if (value === "mobile" && !checked) {
      setMobileLines("")
      setMobileMonthlyCost("")
      setMobileProvider("")
    }
    if (value === "electricity" && !checked) {
      setElectricityMonthlyCost("")
      setElectricityProvider("")
    }
  }

  function addFiles(list: FileList | null) {
    const incoming = Array.from(list || []).filter(isAllowedInvoiceFile)
    setFiles((prev) => {
      const next = [...prev]
      incoming.forEach((f) => {
        const dup = next.some((e) => e.name === f.name && e.size === f.size && e.lastModified === f.lastModified)
        if (!dup) next.push(f)
      })
      return next
    })
  }

  async function runVaultSubmitAnimation() {
    const el = vaultRef.current
    if (!el) return
    el.scrollIntoView({ behavior: "smooth", block: "center" })
    setRevealKey((k) => k + 1)
    setStatusRunning(true)
    setStatusText("מחשב את ההוצאה החודשית...")
    await new Promise((r) => setTimeout(r, 900))
    setStatusText("בודק חיסכון בתקשורת, סלולר וחשמל...")
    await new Promise((r) => setTimeout(r, 900))
    setStatusText("מחשב את התשלום החדש...")
    await new Promise((r) => setTimeout(r, 800))
    setStatusText("מכניס את החיסכון לכספת...")
    dropCoins()
    await new Promise((r) => setTimeout(r, 900))
    setStatusRunning(false)
    setStatusText("החישוב הושלם והכספת עודכנה")
  }

  function setFieldError(next: Record<string, string>, key: string, message: string) {
    next[key] = message
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const next: Record<string, string> = {}

    if (!consent) setFieldError(next, "consent", "נדרש אישור ליצירת קשר")

    if (mode === "questions") {
      if (firstName.trim().length < 2) setFieldError(next, "firstName", "נא להזין שם פרטי")
      if (!validMobile(phone)) setFieldError(next, "phone", "נא להזין מספר נייד תקין")
      if (!services.length) setFieldError(next, "services", "נא לבחור לפחות שירות אחד")
      if (communicationActive && !communicationProvider)
        setFieldError(next, "communicationProvider", "נא לבחור חברת תקשורת")
      if (mobileActive && !mobileProvider) setFieldError(next, "mobileProvider", "נא לבחור חברת סלולר")
      if (electricityActive && !electricityProvider)
        setFieldError(next, "electricityProvider", "נא לבחור ספק חשמל")
      if (communicationActive && !monthlyCost) setFieldError(next, "monthlyCost", "נא לבחור תשלום חודשי לאינטרנט וטלוויזיה")
      if (mobileActive && !mobileLines) setFieldError(next, "mobileLines", "נא לבחור כמות קווי סלולר")
      if (mobileActive && !mobileMonthlyCost) setFieldError(next, "mobileMonthlyCost", "נא לבחור את סכום חשבון הסלולר הכולל")
      if (electricityActive && !electricityMonthlyCost)
        setFieldError(next, "electricityMonthlyCost", "נא לבחור חשבון חשמל חודשי")
    } else {
      if (uploadFirstName.trim().length < 2) setFieldError(next, "uploadFirstName", "נא להזין שם פרטי")
      if (!validMobile(uploadPhone)) setFieldError(next, "uploadPhone", "נא להזין מספר נייד תקין")
      if (!billType) setFieldError(next, "billType", "נא לבחור סוג חשבונית")
      if (!uploadProvider) setFieldError(next, "uploadProvider", "נא לבחור חברה")
      if (!files.length) setFieldError(next, "file", "נא לבחור חשבונית מהמכשיר")
    }

    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitted(true)
    runVaultSubmitAnimation()
  }

  function resetForm() {
    setMode("questions")
    setFirstName("")
    setPhone("")
    setServices([])
    setCommunicationProvider("")
    setMobileProvider("")
    setElectricityProvider("")
    setMonthlyCost("")
    setMobileLines("")
    setMobileMonthlyCost("")
    setElectricityMonthlyCost("")
    setUploadFirstName("")
    setUploadPhone("")
    setBillType("")
    setUploadProvider("")
    setFiles([])
    setConsent(false)
    setErrors({})
    setSubmitted(false)
    setStatusRunning(false)
    setStatusText("ממתין לנתוני הבדיקה")
  }

  const visibleTopFields = [communicationActive, electricityActive].filter(Boolean).length
  const singleColumn = visibleTopFields === 1

  return (
    <div className="vision">
      {/* vault preview */}
      <div>
        <div className="kicker">
          <i /> החזון הגדול
        </div>
        <h2>מנהל ההוצאות האישי של כל בית</h2>
        <p>
          תקשורת וחשמל הם כבר נקודת ההתחלה. בהמשך Save תעשה סדר גם בביטוחים, שירותים קבועים והוצאות נוספות — ותיתן למשפחה
          מקום אחד שבו היא רואה, מנהלת ושומרת את כל החיסכון שלה.
        </p>
        <div className="areas">
          <div className="area active">
            <strong>תקשורת</strong>
            <span>השלב הראשון — פעיל עכשיו</span>
          </div>
          <div className="area active">
            <strong>חשמל</strong>
            <span>פעיל עכשיו בעקבות הרפורמה</span>
          </div>
          <div className="area">
            <strong>ביטוחים</strong>
            <span>בקרוב</span>
          </div>
          <div className="area">
            <strong>הוצאות קבועות</strong>
            <span>בהמשך</span>
          </div>
        </div>

        <div ref={vaultRef} key={revealKey} className={`vault-preview${submitted ? " submit-reveal" : ""}`}>
          <div className="vault-head">
            <div className="vault-brand">
              <div className="vault-icon">🔐</div>
              <div>
                <strong>כספת החיסכון שלי</strong>
                <br />
                <small>כל החיסכון במקום אחד</small>
              </div>
            </div>
            <small>דוגמה</small>
          </div>

          <div className="vault-balance">
            <span>החיסכון השנתי המצטבר</span>
            <strong>{money(vault.yearlyTotal)}</strong>
            <em>+{money(vault.monthlyTotal)} בכל חודש</em>
          </div>

          <div className="vault-grid">
            <div className="vault-stat">
              <span>הוצאה חודשית נוכחית</span>
              <strong>{money(vault.currentSpend)}</strong>
            </div>
            <div className="vault-stat">
              <span>החיסכון ש־Save מצאה</span>
              <strong>{money(vault.monthlyTotal)}</strong>
            </div>
            <div className="vault-stat">
              <span>הוצאה חדשה לאחר חיסכון</span>
              <strong>{money(vault.newMonthlySpend)}</strong>
            </div>
            <div className="vault-stat">
              <span>חיסכון שנתי בכספת</span>
              <strong>{money(vault.yearlyTotal)}</strong>
            </div>
          </div>

          <div className="vault-split">
            <div>
              <span>אינטרנט וטלוויזיה</span>
              <strong>{money(vault.communicationSaving)}</strong>
            </div>
            <div>
              <span>סלולר</span>
              <strong>{money(vault.mobileSaving)}</strong>
              <small>
                {vault.lines
                  ? `${vault.lines}${vault.lines === 1 ? " קו" : " קווים"} · ${money(vault.averagePerLine)} בממוצע לקו`
                  : "0 קווים"}
              </small>
            </div>
            <div>
              <span>חשמל</span>
              <strong>{money(vault.electricitySaving)}</strong>
            </div>
          </div>

          <div className="vault-note">
            <span>{hasSavings ? "הכספת התעדכנה לפי הנתונים שמילאתם" : "מלאו את הנתונים והכספת תתעדכן"}</span>
            <b>{hasSavings ? "בדיקה נוספת בעוד 90 יום" : "בדיקה ללא עלות"}</b>
          </div>

          <div className="vault-progress-wrap">
            <div className="vault-progress-label">
              <span>התקדמות החיסכון השנתי</span>
              <b>{vault.progress}%</b>
            </div>
            <div className="vault-progress">
              <i style={{ width: `${vault.progress}%` }} />
            </div>
          </div>

          <div className={`vault-live-status${statusRunning ? " running" : ""}`}>
            <i />
            <span>{statusText}</span>
          </div>

          {hasSavings && (
            <div className="vault-celebration">
              🎉 מצאנו לכם חיסכון משוער של <strong>{money(vault.yearlyTotal)}</strong> בשנה
            </div>
          )}
        </div>
      </div>

      {/* form card */}
      <div className="form-card" id="check">
        {!submitted ? (
          <>
            <h2>מתחילים בבדיקת תקשורת או חשמל</h2>
            <p>
              אפשר לענות על כמה שאלות או להעלות חשבונית תקשורת או חשמל. כספת החיסכון מתעדכנת מיד לפי הנתונים שהוזנו.
            </p>
            <div className="ai-note">
              <strong>הכספת מתעדכנת בזמן אמת</strong>
              החישוב הראשוני הוא הערכה. לאחר ניתוח חשבונית, הבוט של Save יעדכן את הכספת לפי הנתונים בפועל.
            </div>

            <div className="mode-switch">
              <button
                type="button"
                className={`mode-btn${mode === "questions" ? " active" : ""}`}
                onClick={() => setMode("questions")}
              >
                מענה קצר
              </button>
              <button
                type="button"
                className={`mode-btn${mode === "upload" ? " active" : ""}`}
                onClick={() => {
                  setMode("upload")
                  setTimeout(() => fileInputRef.current?.click(), 50)
                }}
              >
                העלאת חשבוניות
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              {mode === "questions" ? (
                <>
                  <div className="form-row">
                    <label className="field">
                      <span>שם פרטי</span>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="איך קוראים לך?"
                        className={errors.firstName ? "invalid" : ""}
                      />
                      <small className="error">{errors.firstName}</small>
                    </label>
                    <label className="field">
                      <span>טלפון נייד</span>
                      <input
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="05X-XXXXXXX"
                        className={errors.phone ? "invalid" : ""}
                      />
                      <small className="error">{errors.phone}</small>
                    </label>
                  </div>

                  <fieldset>
                    <legend>אילו שירותים יש לכם היום?</legend>
                    <div className="services">
                      {[
                        { v: "internet", icon: "⌁", label: "אינטרנט" },
                        { v: "tv", icon: "▣", label: "טלוויזיה" },
                        { v: "mobile", icon: "▯", label: "סלולר" },
                        { v: "electricity", icon: "⚡", label: "חשמל" },
                      ].map((s) => (
                        <label className="service" key={s.v}>
                          <input
                            type="checkbox"
                            checked={services.includes(s.v)}
                            onChange={(e) => changeService(s.v, e.target.checked)}
                          />
                          <span className="service-box">
                            {s.icon}
                            <br />
                            {s.label}
                          </span>
                        </label>
                      ))}
                    </div>
                    <small className="error">{errors.services}</small>
                  </fieldset>

                  <div className="provider-sections">
                    {communicationActive && (
                      <fieldset className="provider-section">
                        <legend>באיזו חברת תקשורת אתם נמצאים?</legend>
                        <div className="provider-grid">
                          {COMMUNICATION_PROVIDERS.map((p) => {
                            const value = typeof p === "string" ? p : p.value
                            const label = typeof p === "string" ? p : p.label
                            return (
                              <label className="provider" key={value}>
                                <input
                                  type="radio"
                                  name="communicationProvider"
                                  checked={communicationProvider === value}
                                  onChange={() => setCommunicationProvider(value)}
                                />
                                <span className="provider-box">{label}</span>
                              </label>
                            )
                          })}
                        </div>
                        <small className="error">{errors.communicationProvider}</small>
                      </fieldset>
                    )}

                    {mobileActive && (
                      <fieldset className="provider-section">
                        <legend>באיזו חברת סלולר אתם נמצאים?</legend>
                        <div className="provider-grid">
                          {MOBILE_PROVIDERS.map((p) => {
                            const value = typeof p === "string" ? p : p.value
                            const label = typeof p === "string" ? p : p.label
                            return (
                              <label className="provider" key={value}>
                                <input
                                  type="radio"
                                  name="mobileProvider"
                                  checked={mobileProvider === value}
                                  onChange={() => setMobileProvider(value)}
                                />
                                <span className="provider-box">{label}</span>
                              </label>
                            )
                          })}
                        </div>
                        <small className="error">{errors.mobileProvider}</small>
                      </fieldset>
                    )}

                    {electricityActive && (
                      <fieldset className="provider-section">
                        <legend>מי מספק לכם את החשמל?</legend>
                        <div className="provider-grid">
                          {ELECTRICITY_PROVIDERS.map((p) => (
                            <label className="provider" key={p.value}>
                              <input
                                type="radio"
                                name="electricityProvider"
                                checked={electricityProvider === p.value}
                                onChange={() => setElectricityProvider(p.value)}
                              />
                              <span className="provider-box">{p.label}</span>
                            </label>
                          ))}
                        </div>
                        <small className="error">{errors.electricityProvider}</small>
                      </fieldset>
                    )}
                  </div>

                  {(communicationActive || mobileActive || electricityActive) && (
                    <div className={`expense-grid${singleColumn ? " single-column" : ""}`}>
                      {communicationActive && (
                        <label className="field">
                          <span>כמה אתם משלמים בחודש על אינטרנט וטלוויזיה בבית?</span>
                          <select
                            value={monthlyCost}
                            onChange={(e) => setMonthlyCost(e.target.value)}
                            className={errors.monthlyCost ? "invalid" : ""}
                          >
                            <option value="">בחרו תשלום חודשי</option>
                            {[150, 200, 250, 300, 350, 400].map((v) => (
                              <option key={v} value={v}>
                                {v} ₪ לחודש
                              </option>
                            ))}
                            <option value="450">400+ ₪ לחודש</option>
                            <option value="unknown">לא בטוח/ה</option>
                          </select>
                          <small className="error">{errors.monthlyCost}</small>
                        </label>
                      )}

                      {electricityActive && (
                        <label className="field">
                          <span>כמה חשבון החשמל החודשי הממוצע?</span>
                          <select
                            value={electricityMonthlyCost}
                            onChange={(e) => setElectricityMonthlyCost(e.target.value)}
                            className={errors.electricityMonthlyCost ? "invalid" : ""}
                          >
                            <option value="">בחרו סכום חודשי</option>
                            {[
                              200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2400, 2600, 2800, 3000,
                            ].map((v) => (
                              <option key={v} value={v}>
                                {v.toLocaleString("he-IL")} ₪
                              </option>
                            ))}
                            <option value="3200">3,000+ ₪</option>
                            <option value="unknown">לא בטוח/ה</option>
                          </select>
                          <small className="error">{errors.electricityMonthlyCost}</small>
                        </label>
                      )}

                      {mobileActive && (
                        <div className="mobile-row">
                          <label className="field">
                            <span>כמה קווי סלולר יש לכם?</span>
                            <select
                              value={mobileLines}
                              onChange={(e) => setMobileLines(e.target.value)}
                              className={errors.mobileLines ? "invalid" : ""}
                            >
                              <option value="">בחרו מספר קווים</option>
                              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((v) => (
                                <option key={v} value={v}>
                                  {v === 1 ? "קו 1" : `${v} קווים`}
                                </option>
                              ))}
                              <option value="10">10+ קווים</option>
                            </select>
                            <small className="error">{errors.mobileLines}</small>
                          </label>

                          <label className="field">
                            <span>כמה אתם משלמים על כל חשבון הסלולר יחד?</span>
                            <select
                              value={mobileMonthlyCost}
                              onChange={(e) => setMobileMonthlyCost(e.target.value)}
                              className={errors.mobileMonthlyCost ? "invalid" : ""}
                            >
                              <option value="">בחרו סכום חודשי</option>
                              {Array.from({ length: 49 }, (_, i) => (i + 2) * 10).map((v) => (
                                <option key={v} value={v}>
                                  {v} ₪ לחודש
                                </option>
                              ))}
                              <option value="510">500+ ₪ לחודש</option>
                              <option value="unknown">לא בטוח/ה</option>
                            </select>
                            <small className="error">{errors.mobileMonthlyCost}</small>
                          </label>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <div
                    className={`upload-panel${dragover ? " dragover" : ""}`}
                    onClick={(e) => {
                      const t = e.target as HTMLElement
                      if (t.classList.contains("choose-file-btn")) return
                      fileInputRef.current?.click()
                    }}
                    onDragEnter={(e) => {
                      e.preventDefault()
                      setDragover(true)
                    }}
                    onDragOver={(e) => {
                      e.preventDefault()
                      setDragover(true)
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault()
                      setDragover(false)
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragover(false)
                      addFiles(e.dataTransfer.files)
                    }}
                  >
                    <div className="upload-icon">📄</div>
                    <h3>העלאת חשבוניות</h3>
                    <p>אפשר להעלות חשבוניות תקשורת, סלולר וחשמל</p>
                    <button
                      type="button"
                      className="choose-file-btn"
                      onClick={(e) => {
                        e.stopPropagation()
                        fileInputRef.current?.click()
                      }}
                    >
                      בחירת מסמכים מהמכשיר
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,.doc,.docx,application/pdf,image/*"
                      multiple
                      style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
                      onChange={(e) => {
                        addFiles(e.target.files)
                        e.target.value = ""
                      }}
                      aria-label="בחירת חשבוניות מהמכשיר"
                    />
                    <small className="upload-help">ניתן לבחור כמה קובצי PDF, תמונות או מסמכי Word</small>
                  </div>

                  {files.length > 0 && (
                    <div className="file-list">
                      {files.map((file, index) => (
                        <div className="file-item" key={`${file.name}-${index}`}>
                          <div className="file-item-info">
                            <div className="file-item-icon">{file.type === "application/pdf" ? "PDF" : "מסמך"}</div>
                            <div className="file-item-text">
                              <strong>{file.name}</strong>
                              <span>{humanSize(file.size)}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="file-remove"
                            aria-label="הסרת קובץ"
                            onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      <div className="upload-summary">
                        {files.length}
                        {files.length === 1 ? " חשבונית נבחרה" : " חשבוניות נבחרו"}
                      </div>
                    </div>
                  )}

                  <div className="ai-note">
                    <strong>מה הבוט של Save יבדוק?</strong>
                    ספק, סוגי שירותים, תעריפים, מסלולים, מבצעים שהסתיימו, ציוד בתשלום, כפילויות, תוספות מיותרות
                    והזדמנויות לחיסכון.
                  </div>

                  <div className="upload-fields">
                    <div className="form-row">
                      <label className="field">
                        <span>שם פרטי</span>
                        <input
                          type="text"
                          value={uploadFirstName}
                          onChange={(e) => setUploadFirstName(e.target.value)}
                          placeholder="איך קוראים לך?"
                          className={errors.uploadFirstName ? "invalid" : ""}
                        />
                        <small className="error">{errors.uploadFirstName}</small>
                      </label>
                      <label className="field">
                        <span>טלפון נייד</span>
                        <input
                          type="tel"
                          inputMode="tel"
                          value={uploadPhone}
                          onChange={(e) => setUploadPhone(e.target.value)}
                          placeholder="05X-XXXXXXX"
                          className={errors.uploadPhone ? "invalid" : ""}
                        />
                        <small className="error">{errors.uploadPhone}</small>
                      </label>
                    </div>

                    <label className="field">
                      <span>איזו חשבונית אתם מעלים?</span>
                      <select
                        value={billType}
                        onChange={(e) => setBillType(e.target.value)}
                        className={errors.billType ? "invalid" : ""}
                      >
                        <option value="">בחרו סוג חשבונית</option>
                        <option value="communication">תקשורת</option>
                        <option value="electricity">חשמל</option>
                      </select>
                      <small className="error">{errors.billType}</small>
                    </label>

                    <label className="field">
                      <span>באיזו חברה אתם נמצאים היום?</span>
                      <select
                        value={uploadProvider}
                        onChange={(e) => setUploadProvider(e.target.value)}
                        className={errors.uploadProvider ? "invalid" : ""}
                      >
                        <option value="">בחרו חברה</option>
                        <option value="HOT">HOT</option>
                        <option value="yes">yes</option>
                        <option value="Partner">Partner</option>
                        <option value="Cellcom">Cellcom</option>
                        <option value="Bezeq">Bezeq</option>
                        <option value="IEC">חברת החשמל</option>
                        <option value="Private electricity supplier">ספק חשמל פרטי</option>
                        <option value="Other">חברה אחרת</option>
                      </select>
                      <small className="error">{errors.uploadProvider}</small>
                    </label>
                  </div>
                  <small className="error">{errors.file}</small>
                </div>
              )}

              <label className="consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>אני מאשר/ת יצירת קשר לצורך בדיקת החיסכון, בהתאם למדיניות הפרטיות.</span>
              </label>
              <small className="error">{errors.consent}</small>

              <button className="submit" type="submit">
                {mode === "questions" ? "פתחו לי כספת חיסכון ללא עלות" : "שלחו לניתוח של הבוט של Save"}
              </button>
              <p className="safe">🔒 ללא התחייבות וללא צורך בכרטיס אשראי</p>
            </form>
          </>
        ) : (
          <div className="success">
            <div className="success-icon">✓</div>
            <h2>{mode === "upload" ? "החשבוניות התקבלו לניתוח" : "כספת החיסכון בדרך להיפתח"}</h2>
            <p>
              {mode === "upload"
                ? "הבוט של Save יעבור על כל החשבוניות, יזהה את החיובים ויעדכן אוטומטית את כספת החיסכון בתקשורת ובחשמל."
                : "הפרטים התקבלו. נציג יחזור אליכם כדי להשלים את בדיקת התקשורת הראשונה."}
            </p>
            <button className="reset" type="button" onClick={resetForm}>
              בדיקה נוספת
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
