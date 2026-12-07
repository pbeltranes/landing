"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"

type Phase = "ready" | "playing" | "over"
type Bug = { baseX: number; x: number; y: number; vy: number; amp: number; phase: number; t: number; size: number; hp: number; big: boolean }
type Shot = { x: number; y: number }
type Spark = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string }
type Coffee = { x: number; y: number; vy: number }
type Star = { x: number; y: number; speed: number; size: number }

const BEST_KEY = "bug-hunter-best"
const EMOJI_FONT = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", system-ui, sans-serif'

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function BugHunterGame({ onClose }: { onClose: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const startRef = useRef<() => void>(() => {})
  const [phase, setPhase] = useState<Phase>("ready")
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)

  useEffect(() => {
    setBest(Number(localStorage.getItem(BEST_KEY)) || 0)
  }, [])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!container || !canvas || !ctx) return

    let w = 0
    let h = 0
    let bg: CanvasGradient | null = null
    let currentPhase: Phase = "ready"

    const ship = { x: 0, y: 0, targetX: 0, invuln: 0 }
    let bugs: Bug[] = []
    let shots: Shot[] = []
    let sparks: Spark[] = []
    let coffees: Coffee[] = []
    const stars: Star[] = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.02 + Math.random() * 0.08,
      size: Math.random() * 1.5 + 0.3,
    }))

    let lives = 3
    let points = 0
    let fireCd = 0
    let spawnCd = 0
    let coffeeCd = 0
    let rapid = 0
    let elapsed = 0
    let shake = 0
    const keys = new Set<string>()

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const rect = container.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, "#020617")
      bg.addColorStop(1, "#1e1b4b")
      ship.y = h - 64
      ship.x = clamp(ship.x || w / 2, 20, w - 20)
      ship.targetX = ship.x
    }

    const reset = () => {
      bugs = []
      shots = []
      sparks = []
      coffees = []
      lives = 3
      points = 0
      rapid = 0
      fireCd = 0
      spawnCd = 0.8
      coffeeCd = 8 + Math.random() * 6
      ship.x = ship.targetX = w / 2
      ship.invuln = 0
      setScore(0)
    }

    startRef.current = () => {
      reset()
      currentPhase = "playing"
      setPhase("playing")
    }

    const burst = (x: number, y: number, color: string, n = 14) => {
      for (let i = 0; i < n; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = 60 + Math.random() * 180
        const life = 0.4 + Math.random() * 0.4
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life, maxLife: life, color })
      }
    }

    const endGame = () => {
      currentPhase = "over"
      setPhase("over")
      const prev = Number(localStorage.getItem(BEST_KEY)) || 0
      if (points > prev) localStorage.setItem(BEST_KEY, String(points))
      setBest(Math.max(prev, points))
    }

    const loseLife = () => {
      lives--
      shake = 0.35
      ship.invuln = 1.2
      navigator.vibrate?.(60)
      if (lives <= 0) {
        burst(ship.x, ship.y, "#f472b6", 40)
        endGame()
      }
    }

    const spawnBug = () => {
      const difficulty = Math.min(1, points / 60)
      const big = points > 12 && Math.random() < 0.2
      const size = big ? 36 : 26
      const vy = (lerp(55, 120, difficulty) + Math.random() * 30) * (big ? 0.7 : 1)
      const baseX = size + Math.random() * Math.max(1, w - size * 2)
      bugs.push({ baseX, x: baseX, y: -size, vy, amp: 10 + Math.random() * 30, phase: Math.random() * Math.PI * 2, t: 0, size, hp: big ? 3 : 1, big })
      spawnCd = lerp(0.95, 0.38, difficulty) * (0.7 + Math.random() * 0.6)
    }

    const update = (dt: number) => {
      elapsed += dt
      const playing = currentPhase === "playing"

      for (const s of stars) {
        s.y += s.speed * dt * (playing ? 1.6 : 0.6)
        if (s.y > 1) {
          s.y = 0
          s.x = Math.random()
        }
      }

      for (const p of sparks) {
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.vx *= 0.96
        p.vy *= 0.96
        p.life -= dt
      }
      sparks = sparks.filter((p) => p.life > 0)
      shake = Math.max(0, shake - dt)

      if (!playing) return

      // Movement
      const speed = 460
      if (keys.has("left")) ship.targetX -= speed * dt
      if (keys.has("right")) ship.targetX += speed * dt
      ship.targetX = clamp(ship.targetX, 20, w - 20)
      ship.x += (ship.targetX - ship.x) * Math.min(1, dt * 14)
      ship.invuln = Math.max(0, ship.invuln - dt)
      rapid = Math.max(0, rapid - dt)

      // Auto fire
      fireCd -= dt
      if (fireCd <= 0) {
        if (rapid > 0) {
          shots.push({ x: ship.x - 7, y: ship.y - 14 }, { x: ship.x + 7, y: ship.y - 14 })
        } else {
          shots.push({ x: ship.x, y: ship.y - 18 })
        }
        fireCd = rapid > 0 ? 0.12 : 0.3
      }
      for (const s of shots) s.y -= 640 * dt
      shots = shots.filter((s) => s.y > -20)

      // Bugs
      spawnCd -= dt
      if (spawnCd <= 0) spawnBug()

      const survivors: Bug[] = []
      for (const b of bugs) {
        b.t += dt
        b.y += b.vy * dt
        b.x = clamp(b.baseX + Math.sin(b.t * 2 + b.phase) * b.amp, b.size / 2, w - b.size / 2)

        if (b.y > h + 20) {
          if (currentPhase === "playing") loseLife()
          continue
        }
        if (ship.invuln === 0 && Math.hypot(b.x - ship.x, b.y - ship.y) < b.size * 0.5 + 14) {
          burst(b.x, b.y, "#f87171", 20)
          if (currentPhase === "playing") loseLife()
          continue
        }

        let dead = false
        for (const s of shots) {
          if (s.y < -10) continue
          if (Math.hypot(s.x - b.x, s.y - b.y) < b.size * 0.6) {
            burst(s.x, s.y, "#a5b4fc", 5)
            s.y = -999 // consume the shot
            b.hp--
            if (b.hp <= 0) {
              dead = true
              points += b.big ? 3 : 1
              setScore(points)
              burst(b.x, b.y, b.big ? "#fbbf24" : "#34d399", b.big ? 30 : 16)
              break
            }
          }
        }
        if (!dead) survivors.push(b)
      }
      bugs = survivors

      // Coffee power-up
      coffeeCd -= dt
      if (coffeeCd <= 0) {
        coffees.push({ x: 30 + Math.random() * Math.max(1, w - 60), y: -20, vy: 90 })
        coffeeCd = 12 + Math.random() * 8
      }
      coffees = coffees.filter((c) => {
        c.y += c.vy * dt
        if (Math.hypot(c.x - ship.x, c.y - ship.y) < 32) {
          rapid = 6
          burst(c.x, c.y, "#fbbf24", 22)
          navigator.vibrate?.(30)
          return false
        }
        return c.y < h + 30
      })
    }

    const drawShip = () => {
      if (currentPhase === "over") return
      if (ship.invuln > 0 && Math.floor(elapsed * 12) % 2 === 0) return
      const { x, y } = ship

      // Thruster
      const flame = 10 + Math.random() * 8
      ctx.fillStyle = rapid > 0 ? "#fbbf24" : "#fb923c"
      ctx.beginPath()
      ctx.moveTo(x - 5, y + 8)
      ctx.lineTo(x, y + 8 + flame)
      ctx.lineTo(x + 5, y + 8)
      ctx.closePath()
      ctx.fill()

      const grad = ctx.createLinearGradient(x, y - 18, x, y + 12)
      grad.addColorStop(0, "#c7d2fe")
      grad.addColorStop(1, "#ec4899")
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(x, y - 18)
      ctx.lineTo(x + 15, y + 12)
      ctx.lineTo(x, y + 5)
      ctx.lineTo(x - 15, y + 12)
      ctx.closePath()
      ctx.fill()
    }

    const draw = () => {
      ctx.save()
      if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 18, (Math.random() - 0.5) * shake * 18)

      ctx.fillStyle = bg ?? "#020617"
      ctx.fillRect(-20, -20, w + 40, h + 40)

      for (const s of stars) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.25 + s.size * 0.3})`
        ctx.fillRect(s.x * w, s.y * h, s.size, s.size * (currentPhase === "playing" ? 2.5 : 1))
      }

      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      ctx.font = `24px ${EMOJI_FONT}`
      for (const c of coffees) ctx.fillText("☕", c.x, c.y)

      for (const b of bugs) {
        ctx.font = `${b.size}px ${EMOJI_FONT}`
        ctx.fillText(b.big ? "🪲" : "🐛", b.x, b.y)
      }

      for (const s of shots) {
        ctx.fillStyle = rapid > 0 ? "#fbbf24" : "#a5b4fc"
        ctx.fillRect(s.x - 1.5, s.y - 8, 3, 12)
      }

      drawShip()

      for (const p of sparks) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife)
        ctx.fillStyle = p.color
        ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3)
      }
      ctx.globalAlpha = 1

      if (currentPhase === "playing") {
        ctx.textBaseline = "top"
        ctx.textAlign = "left"
        ctx.fillStyle = "#fff"
        ctx.font = "600 16px ui-monospace, SFMono-Regular, Menlo, monospace"
        ctx.fillText(String(points).padStart(3, "0"), 16, 20)

        ctx.textAlign = "center"
        ctx.font = `16px ${EMOJI_FONT}`
        ctx.fillText("❤️".repeat(Math.max(0, lives)), w / 2, 20)

        if (rapid > 0) {
          ctx.textAlign = "left"
          ctx.font = `600 13px ui-monospace, SFMono-Regular, Menlo, monospace`
          ctx.fillStyle = "#fbbf24"
          ctx.fillText(`☕ ${rapid.toFixed(1)}s`, 16, 44)
        }
      }

      ctx.restore()
    }

    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      update(dt)
      draw()
      raf = requestAnimationFrame(frame)
    }

    const keyToDir = (key: string) => {
      if (key === "ArrowLeft" || key === "a" || key === "A") return "left"
      if (key === "ArrowRight" || key === "d" || key === "D") return "right"
      return null
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const dir = keyToDir(e.key)
      if (dir) {
        e.preventDefault()
        keys.add(dir)
      } else if ((e.key === "Enter" || e.key === " ") && currentPhase !== "playing") {
        e.preventDefault()
        startRef.current()
      }
    }
    const onKeyUp = (e: KeyboardEvent) => {
      const dir = keyToDir(e.key)
      if (dir) keys.delete(dir)
    }
    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      ship.targetX = clamp(e.clientX - rect.left, 20, w - 20)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(container)
    resize()
    raf = requestAnimationFrame(frame)

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    canvas.addEventListener("pointerdown", onPointer)
    canvas.addEventListener("pointermove", onPointer)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
      canvas.removeEventListener("pointerdown", onPointer)
      canvas.removeEventListener("pointermove", onPointer)
    }
  }, [])

  return (
    <div ref={containerRef} className="relative h-full w-full touch-none select-none overflow-hidden bg-slate-950">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {phase !== "playing" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-950/40 p-6 text-center text-white animate-in fade-in duration-300">
          {phase === "ready" ? (
            <>
              <p className="text-5xl" aria-hidden>
                🐛
              </p>
              <h2 className="text-2xl font-bold tracking-tight">Bug Hunter</h2>
              <p className="max-w-xs text-sm leading-relaxed text-slate-300">
                Los bugs van directo a producción. Elimínalos antes de que lleguen. Atrapa el ☕ para disparar más rápido.
              </p>
              <p className="text-xs text-slate-400">Muévete arrastrando el dedo, con el mouse o con ← →. Disparo automático.</p>
            </>
          ) : (
            <>
              <p className="text-5xl" aria-hidden>
                💥
              </p>
              <h2 className="text-2xl font-bold tracking-tight">Deploy fallido</h2>
              <p className="text-sm text-slate-300">
                Puntaje: <span className="font-mono font-semibold text-white">{score}</span>
                {" · "}
                Récord: <span className="font-mono font-semibold text-white">{best}</span>
              </p>
              {score > 0 && score >= best && <p className="text-sm font-semibold text-amber-300">¡Nuevo récord! 🏆</p>}
            </>
          )}
          <button
            type="button"
            onClick={() => startRef.current()}
            className="mt-2 rounded-full bg-white px-7 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-indigo-500/30 transition hover:scale-105 active:scale-95"
          >
            {phase === "ready" ? "Jugar" : "Otra vez"}
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar juego"
        className="absolute right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-10 rounded-full bg-white/10 p-2 text-white backdrop-blur transition hover:bg-white/20"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>
    </div>
  )
}
