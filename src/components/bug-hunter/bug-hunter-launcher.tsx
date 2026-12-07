"use client"

import dynamic from "next/dynamic"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

// The game is only downloaded when someone opens it
const BugHunterGame = dynamic(() => import("./bug-hunter-game").then((m) => m.BugHunterGame), { ssr: false })

export function BugHunterLauncher() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group mx-auto mt-4 flex items-center gap-2 rounded-full border border-dashed border-slate-300 bg-white/40 px-4 py-2 text-xs text-slate-500 backdrop-blur transition hover:border-indigo-400 hover:text-indigo-600"
      >
        <span aria-hidden className="inline-block group-hover:animate-bounce">
          🐛
        </span>
        ¿Tienes un minuto? Caza unos bugs
      </button>

      {/* Portal: ancestors with animated transform/filter (e.g. .reveal) become the
          containing block of `position: fixed`, so the modal must live in <body> */}
      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Minijuego Bug Hunter"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false)
            }}
          >
            <div className="h-[100dvh] w-full overflow-hidden animate-in zoom-in-95 duration-200 sm:h-[min(720px,90dvh)] sm:max-w-md sm:rounded-2xl sm:shadow-2xl sm:ring-1 sm:ring-white/10">
              <BugHunterGame onClose={() => setOpen(false)} />
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
