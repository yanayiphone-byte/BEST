import { ShieldCheck } from "lucide-react"

const steps = [
  {
    num: 1,
    title: "מחברים או מעלים חשבוניות",
    desc: "אפשר לחבר בנק, חברות ועסקים",
  },
  {
    num: 2,
    title: "אנחנו בודקים ומשווים",
    desc: "המערכת שלנו מוצאת עבורך הצעות טובות יותר",
  },
  {
    num: 3,
    title: "אתה בוחר – ואנחנו דואגים להכל",
    desc: "מעבר פשוט, מהיר וללא כאב ראש",
  },
]

export function HowItWorks() {
  return (
    <div
      id="how"
      className="rounded-[21px] border border-[#dce6f6] bg-white p-7 shadow-[0_18px_50px_rgba(36,73,131,0.08)]"
    >
      <h2 className="mb-6 text-2xl font-black text-[#101b37]">איך זה עובד?</h2>

      <ol className="space-y-6">
        {steps.map((step) => (
          <li key={step.num} className="flex items-start gap-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-[#edf4ff] text-sm font-black text-[#175cff]">
              {step.num}
            </span>
            <div>
              <p className="font-bold leading-snug text-[#101b37]">{step.title}</p>
              <p className="mt-1 text-sm text-[#68748a]">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="my-6 h-px w-full bg-[#dce6f6]" />

      <div className="flex items-start gap-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#e4f9f2] text-[#15a87b]">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <div>
          <p className="font-bold text-[#101b37]">השירות שלנו בחינם</p>
          <p className="mt-1 text-sm text-[#68748a]">
            אנחנו מקבלים עמלה רק כשאתה חוסך
          </p>
        </div>
      </div>
    </div>
  )
}
