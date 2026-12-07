"use client"

import { useEffect, useRef } from "react"

type Dot = { x: number; y: number; vx: number; vy: number; r: number }

const LINK_DISTANCE = 130
const POINTER_RADIUS = 160

/**
 * Subtle animated constellation. Dots drift slowly, link to nearby dots and
 * gently move away from the pointer (mouse or finger).
 */
export function ConstellationBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const pointer = { x: -9999, y: -9999 }
    let dots: Dot[] = []
    let width = 0
    let height = 0
    let raf = 0

    const createDots = () => {
      const count = Math.min(80, Math.round((width * height) / 14000))
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.4 + 0.6,
      }))
    }

    const resize = () => {
      const widthChanged = window.innerWidth !== width
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Mobile browsers fire resize when the address bar hides: only rebuild on width changes
      if (widthChanged || dots.length === 0) createDots()
      if (reduceMotion) draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      for (const d of dots) {
        if (!reduceMotion) {
          d.x += d.vx
          d.y += d.vy
          if (d.x < -10) d.x = width + 10
          if (d.x > width + 10) d.x = -10
          if (d.y < -10) d.y = height + 10
          if (d.y > height + 10) d.y = -10

          const dx = d.x - pointer.x
          const dy = d.y - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist > 0 && dist < 110) {
            d.x += (dx / dist) * 0.6
            d.y += (dy / dist) * 0.6
          }
        }
      }

      ctx.lineWidth = 1
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i]
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j]
          const dist = Math.hypot(a.x - b.x, a.y - b.y)
          if (dist < LINK_DISTANCE) {
            ctx.strokeStyle = `rgba(99, 102, 241, ${(1 - dist / LINK_DISTANCE) * 0.18})`
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }

        const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y)
        if (pd < POINTER_RADIUS) {
          ctx.strokeStyle = `rgba(236, 72, 153, ${(1 - pd / POINTER_RADIUS) * 0.3})`
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }
      }

      ctx.fillStyle = "rgba(100, 116, 139, 0.5)"
      for (const d of dots) {
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduceMotion) raf = requestAnimationFrame(draw)
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    const onPointerEnd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        pointer.x = -9999
        pointer.y = -9999
      }
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }

    resize()
    if (!reduceMotion) raf = requestAnimationFrame(draw)

    window.addEventListener("resize", resize)
    window.addEventListener("pointermove", onPointerMove, { passive: true })
    window.addEventListener("pointerup", onPointerEnd)
    window.addEventListener("pointercancel", onPointerEnd)
    document.documentElement.addEventListener("mouseleave", onLeave)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerEnd)
      window.removeEventListener("pointercancel", onPointerEnd)
      document.documentElement.removeEventListener("mouseleave", onLeave)
    }
  }, [])

  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="blob absolute -left-24 -top-32 h-80 w-80 rounded-full bg-indigo-300/40 blur-3xl" />
        <div
          className="blob absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-pink-300/30 blur-3xl"
          style={{ animationDelay: "-6s" }}
        />
        <div
          className="blob absolute -bottom-24 left-1/4 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl"
          style={{ animationDelay: "-12s" }}
        />
      </div>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />
    </>
  )
}
