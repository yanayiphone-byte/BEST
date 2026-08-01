"use client"

import { useRouter } from "next/navigation"
import React, { useState } from "react"

type Props = {
  href: string
  external?: boolean
  className?: string
  children: React.ReactNode
}

export function TransitionLink({ href, external, className, children }: Props) {
  const router = useRouter()
  const [leaving, setLeaving] = useState(false)

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    setLeaving(true)
    setTimeout(() => {
      if (external) window.location.href = href
      else router.push(href)
    }, 300)
  }

  return (
    <>
      <a href={href} onClick={handleClick} className={className}>
        {children}
      </a>
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-0 z-50 bg-white transition-opacity duration-300 ${
          leaving ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  )
}
