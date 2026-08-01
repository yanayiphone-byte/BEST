import Link from "next/link"
import { SavingsCheckForm } from "@/components/savings-check-form"
import { Lock, Check, ChevronDown } from "lucide-react"

const steps = [
  { num: 1, title: "משאירים כמה פרטים", desc: "מספרים לנו אילו שירותי תקשורת יש לכם וכמה אתם משלמים בערך." },
  { num: 2, title: "אנחנו בודקים ומשווים", desc: "עוברים על הנתונים ובוחנים אפשרויות שעשויות להתאים לצרכים שלכם." },
  { num: 3, title: "מקבלים תשובה ברורה", desc: "מסבירים לכם האם קיימת אפשרות לחיסכון ואתם מחליטים אם להתקדם." },
]

const bills = [
  { label: "אינטרנט", amount: "₪129" },
  { label: "טלוויזיה", amount: "₪199" },
  { label: "סלולר", amount: "₪119" },
]

const faqs = [
  {
    q: "הבדיקה באמת ללא עלות?",
    a: "כן. הבדיקה הראשונית אינה כרוכה בתשלום ואינה מחייבת אתכם לבצע מעבר או רכישה.",
  },
  {
    q: "צריך לשלוח חשבונית?",
    a: "לא בשלב הראשון. אפשר להתחיל עם הערכה של התשלום החודשי ולהציג חשבונית בהמשך רק אם תרצו בדיקה מדויקת יותר.",
  },
  {
    q: "מה קורה אחרי מילוי הפרטים?",
    a: "נציג חוזר אליכם, משלים את הפרטים הדרושים ומסביר האם קיימת אפשרות רלוונטית לחיסכון.",
  },
  {
    q: "אני חייב לעבור חברה?",
    a: "לא. אתם מקבלים את המידע ומחליטים בעצמכם אם להתקדם.",
  },
]

export default function CheckPage() {
  return (
    <main dir="rtl" className="bg-white text-[#101b37]">
      {/* notice */}
      <div className="bg-[#101b37] px-4 py-2.5 text-center text-[13px] text-[#dfe8ff]">
        בדיקת חיסכון בתקשורת — ללא עלות וללא התחייבות
      </div>

      {/* nav */}
      <header className="mx-auto flex h-[76px] w-[min(1160px,calc(100%-32px))] items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-[46px] w-[46px] place-items-center rounded-2xl bg-gradient-to-br from-[#175cff] to-[#22d3c5] text-2xl font-black text-white shadow-[0_12px_28px_rgba(23,92,255,0.25)]">
            S
          </span>
          <span className="leading-none">
            <strong className="block text-2xl">Save</strong>
            <small className="text-xs text-[#68748a]">בודקים. חוסכים. חיים טוב יותר.</small>
          </span>
        </Link>
        <a
          href="#check"
          className="rounded-xl bg-[#edf3ff] px-4 py-2.5 font-extrabold text-[#175cff] transition-colors hover:bg-[#dfe9ff]"
        >
          התחלת בדיקה
        </a>
      </header>

      {/* hero */}
      <div className="border-t border-[#eef3fb] bg-[linear-gradient(180deg,#fbfdff_0%,#fff_100%)]">
        <section className="mx-auto grid w-[min(1160px,calc(100%-32px))] items-center gap-12 py-14 md:grid-cols-[1.05fr_.95fr] md:gap-16">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c9f3ec] bg-[#e6fbf7] px-3 py-2 text-sm font-extrabold text-[#0c6f67]">
              <i className="h-2 w-2 rounded-full bg-[#22d3c5]" />
              בדיקה אישית בפחות מדקה
            </div>
            <h1 className="mt-5 text-balance text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              אולי אתם משלמים <span className="text-[#175cff]">יותר מדי</span> על התקשורת בבית
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-[#68748a]">
              בדיקה פשוטה של האינטרנט, הטלוויזיה והסלולר שלכם יכולה לגלות האם קיימת עבורכם אפשרות לחיסכון חודשי.
            </p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
              {["ללא עלות", "ללא התחייבות", "בלי כרטיס אשראי"].map((b) => (
                <span key={b} className="flex items-center gap-2 text-[15px] font-bold">
                  <b className="grid h-[23px] w-[23px] place-items-center rounded-full bg-[#e4f9f2] text-[#15a87b]">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} />
                  </b>
                  {b}
                </span>
              ))}
            </div>
            <div className="mt-7 flex max-w-xl items-center gap-3.5 border-t border-[#dce6f6] pt-6">
              <div className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-2xl bg-[#eef4ff] text-[#175cff]">
                <Lock className="h-5 w-5" />
              </div>
              <div>
                <strong className="block text-[15px]">הפרטים שלכם נשמרים בצורה מאובטחת</strong>
                <small className="text-[#68748a]">ומשמשים אך ורק לצורך בדיקת החיסכון ויצירת קשר.</small>
              </div>
            </div>
          </div>

          <SavingsCheckForm />
        </section>
      </div>

      {/* stats */}
      <section className="mx-auto -mt-7 w-[min(1160px,calc(100%-32px))]">
        <div className="grid overflow-hidden rounded-[20px] border border-[#dce6f6] bg-white shadow-[0_18px_50px_rgba(36,73,131,0.11)] sm:grid-cols-3">
          {[
            { s: "פחות מדקה", t: "למילוי הבדיקה" },
            { s: "3 תחומים", t: "אינטרנט, טלוויזיה וסלולר" },
            { s: "0 ₪", t: "עלות הבדיקה הראשונית" },
          ].map((stat, i) => (
            <div
              key={stat.s}
              className={`p-6 text-center ${i > 0 ? "border-t border-[#dce6f6] sm:border-r sm:border-t-0" : ""}`}
            >
              <strong className="block text-2xl text-[#175cff]">{stat.s}</strong>
              <span className="text-sm text-[#68748a]">{stat.t}</span>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="bg-[#f4f8ff] py-20">
        <div className="mx-auto w-[min(1160px,calc(100%-32px))]">
          <div className="mx-auto mb-10 max-w-[680px] text-center">
            <span className="text-sm font-extrabold text-[#175cff]">פשוט, מהיר ושקוף</span>
            <h2 className="mt-2.5 text-4xl font-black tracking-tight">איך זה עובד?</h2>
            <p className="mt-2 text-[17px] text-[#68748a]">בלי טפסים מסובכים ובלי התחייבות.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((step) => (
              <article key={step.num} className="rounded-[21px] border border-[#dce6f6] bg-white p-7">
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#edf4ff] text-xl font-black text-[#175cff]">
                  {step.num}
                </div>
                <h3 className="mt-4 text-[22px] font-bold">{step.title}</h3>
                <p className="mt-1.5 leading-relaxed text-[#68748a]">{step.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* compare */}
      <section className="py-20">
        <div className="mx-auto grid w-[min(1160px,calc(100%-32px))] items-center gap-14 md:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#c9f3ec] bg-[#e6fbf7] px-3 py-2 text-sm font-extrabold text-[#0c6f67]">
              <i className="h-2 w-2 rounded-full bg-[#22d3c5]" />
              עושים סדר בהוצאות
            </div>
            <h2 className="mt-3 text-4xl font-black leading-tight lg:text-[45px]">
              החשבונות משתנים. רוב האנשים פשוט לא בודקים.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-[#68748a]">
              מבצעים מסתיימים, מחירים מתעדכנים ושירותים לא נחוצים נשארים בחשבון. בדיקה אחת יכולה לתת לכם תמונה ברורה
              יותר.
            </p>
            <div className="mt-6 grid gap-3">
              {["בודקים מה יש לכם היום", "מאתרים שירותים וכפילויות מיותרות", "בוחנים חלופות שמתאימות לצרכים שלכם"].map(
                (item) => (
                  <div key={item} className="flex items-center gap-2.5 font-bold">
                    <b className="grid h-[25px] w-[25px] place-items-center rounded-lg bg-[#e6fbf5] text-[#15a87b]">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </b>
                    {item}
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="rounded-[27px] bg-[linear-gradient(145deg,#111f42,#174b9b)] p-8 text-white shadow-[0_26px_55px_rgba(17,31,66,0.25)]">
            <div className="mb-6 flex items-center justify-between">
              <strong>תמונת מצב חודשית</strong>
              <span className="text-[#a9badb]">דוגמה</span>
            </div>
            {bills.map((bill) => (
              <div
                key={bill.label}
                className="flex items-center justify-between border-b border-white/10 py-4 last:border-0"
              >
                <span>{bill.label}</span>
                <strong className="text-lg">{bill.amount}</strong>
              </div>
            ))}
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-white/[0.09] p-5">
              <span>סה״כ הוצאות תקשורת</span>
              <b className="text-2xl text-[#75eee2]">₪447</b>
            </div>
          </div>
        </div>
      </section>

      {/* faq */}
      <section className="bg-[#f4f8ff] py-20">
        <div className="mx-auto w-[min(1160px,calc(100%-32px))]">
          <div className="mx-auto mb-10 max-w-[680px] text-center">
            <span className="text-sm font-extrabold text-[#175cff]">שאלות נפוצות</span>
            <h2 className="mt-2.5 text-4xl font-black tracking-tight">כל מה שחשוב לדעת</h2>
          </div>
          <div className="mx-auto max-w-[860px]">
            {faqs.map((faq) => (
              <details key={faq.q} className="group border-b border-[#dce6f6] px-0.5 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-extrabold">
                  {faq.q}
                  <ChevronDown className="h-5 w-5 text-[#175cff] transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 leading-relaxed text-[#68748a]">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* bottom cta */}
      <section className="py-20">
        <div className="mx-auto flex w-[min(1160px,calc(100%-32px))] flex-col items-center justify-between gap-6 rounded-[28px] bg-[linear-gradient(135deg,#175cff,#1245bd)] p-10 text-white shadow-[0_25px_55px_rgba(23,92,255,0.24)] sm:flex-row sm:text-right">
          <div>
            <h2 className="text-3xl font-black">מוכנים לבדוק אם אפשר לחסוך?</h2>
            <p className="mt-1.5 text-[#dbe6ff]">הבדיקה אורכת פחות מדקה וללא התחייבות.</p>
          </div>
          <a
            href="#check"
            className="whitespace-nowrap rounded-2xl bg-white px-6 py-4 font-black text-[#175cff] transition-transform hover:scale-[1.03]"
          >
            התחלת בדיקה ללא עלות
          </a>
        </div>
      </section>

      {/* footer */}
      <footer className="bg-[#101b37] py-10 text-[#c8d3eb]">
        <div className="mx-auto grid w-[min(1160px,calc(100%-32px))] items-center gap-8 text-center md:grid-cols-[1fr_2fr_1fr] md:text-right">
          <div className="flex items-center justify-center gap-3 md:justify-start">
            <span className="grid h-[46px] w-[46px] place-items-center rounded-2xl bg-gradient-to-br from-[#175cff] to-[#22d3c5] text-2xl font-black text-white">
              S
            </span>
            <span className="leading-none">
              <strong className="block text-2xl text-white">Save</strong>
              <small className="text-[#aebbd4]">חיסכון חכם מתחיל בבדיקה</small>
            </span>
          </div>
          <p className="text-xs leading-relaxed">
            הפרטים נמסרים מרצון לצורך יצירת קשר ובדיקת חיסכון בשירותי תקשורת. לפני פרסום יש להוסיף מדיניות פרטיות, תנאי
            שימוש ופרטי בעל העסק.
          </p>
          <small className="md:text-left">© 2026 Save</small>
        </div>
      </footer>
    </main>
  )
}
