"use client"

import Link from "next/link"
import { TransitionLink } from "./transition-link"

const navLinks = [
  { label: "ראשי", href: "#hero", active: true },
  { label: "איך זה עובד?", href: "#how" },
  { label: "כמה אפשר לחסוך?", href: "#savings" },
  { label: "בדיקה", href: "#check" },
  { label: "אודות", href: "#about" },
]

export function Navbar() {
  return (
    <header className="w-full bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-5">
        {/* Logo */}
        <a href="#hero" className="flex items-center gap-3">
          <span className="grid h-[46px] w-[46px] place-items-center rounded-2xl bg-gradient-to-br from-[#175cff] to-[#22d3c5] text-2xl font-black text-white shadow-[0_12px_28px_rgba(23,92,255,0.25)]">
            S
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-2xl font-black text-[#101b37]">Save</span>
            <span className="mt-1 text-[11px] font-medium text-[#68748a]">
              בודקים. חוסכים. חיים טוב יותר
            </span>
          </span>
        </a>

        {/* Links */}
        <ul className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className={`relative pb-1 text-[15px] font-medium transition-colors hover:text-[#101b37] ${
                  link.active ? "text-[#101b37]" : "text-[#68748a]"
                }`}
              >
                {link.label}
                {link.active && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#175cff]" />
                )}
              </a>
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="hidden rounded-xl border border-[#dce6f6] px-6 py-2.5 text-sm font-semibold text-[#101b37] transition-colors hover:bg-[#f4f8ff] sm:block"
          >
            התחברות
          </button>
          <TransitionLink
            href={process.env.NEXT_PUBLIC_EXTERNAL_HTML || "/index-1.html"}
            external={Boolean(process.env.NEXT_PUBLIC_EXTERNAL_HTML)}
            className="rounded-xl bg-[#175cff] px-6 py-2.5 text-sm font-bold text-white shadow-[0_12px_28px_rgba(23,92,255,0.25)] transition-colors hover:bg-[#1245bd]"
          >
            בדיקת חיסכון חינם
          </TransitionLink>
        </div>
      </nav>
    </header>
  )
}
