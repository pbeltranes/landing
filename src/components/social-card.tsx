"use client"

import Link from "next/link"
import { useRef, type CSSProperties, type PointerEvent } from "react"
import { ArrowUpRight, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

type SocialCardProps = {
  href: string
  title: string
  subtitle: string
  ariaLabel: string
  icon: LucideIcon
  iconClassName?: string
  /** Color of the glow that follows the pointer */
  glow: string
  /** Entrance animation delay in ms */
  delay?: number
}

export function SocialCard({
  href,
  title,
  subtitle,
  ariaLabel,
  icon: Icon,
  iconClassName,
  glow,
  delay = 0,
}: SocialCardProps) {
  const ref = useRef<HTMLAnchorElement>(null)

  const handlePointerMove = (e: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty("--x", `${e.clientX - rect.left}px`)
    el.style.setProperty("--y", `${e.clientY - rect.top}px`)
  }

  return (
    <Link
      ref={ref}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
      style={{ "--delay": `${delay}ms`, "--glow": glow } as CSSProperties}
      className="reveal group relative mb-4 block overflow-hidden rounded-xl border border-white/70 bg-white/70 shadow-sm backdrop-blur-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 active:scale-[0.99]"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-active:opacity-100"
        style={{
          background: "radial-gradient(220px circle at var(--x, 50%) var(--y, 50%), var(--glow), transparent 70%)",
        }}
      />
      <div className="relative flex items-center p-4">
        <Icon
          aria-hidden
          className={cn(
            "mr-4 h-6 w-6 shrink-0 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110",
            iconClassName,
          )}
        />
        <div className="flex-1">
          <h2 className="font-semibold text-gray-900">{title}</h2>
          <p className="text-sm text-gray-500">{subtitle}</p>
        </div>
        <ArrowUpRight
          aria-hidden
          className="ml-3 h-4 w-4 shrink-0 text-gray-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gray-700"
        />
      </div>
    </Link>
  )
}
