"use client"
import type { CSSProperties } from "react"
import { Button } from "@/components/ui/button"
import { Instagram, Linkedin, Github, Mail, Globe } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import type { Person, WithContext } from "schema-dts"
import { ConstellationBackground } from "@/components/effects/constellation-background"
import { SocialCard } from "@/components/social-card"
import { BugHunterLauncher } from "@/components/bug-hunter/bug-hunter-launcher"

const links = [
  {
    href: "https://instagram.com/paul.beltrans",
    title: "Instagram",
    subtitle: "@paul.beltrans",
    ariaLabel: "Visitar perfil de Instagram de paul.beltrans",
    icon: Instagram,
    iconClassName: "text-pink-500",
    glow: "rgba(236, 72, 153, 0.15)",
  },
  {
    href: "https://www.linkedin.com/in/paul-beltran-espinosa/",
    title: "LinkedIn",
    subtitle: "Perfil profesional",
    ariaLabel: "Visitar perfil profesional de LinkedIn",
    icon: Linkedin,
    iconClassName: "text-blue-600",
    glow: "rgba(37, 99, 235, 0.15)",
  },
  {
    href: "https://github.com/pbeltranes",
    title: "GitHub",
    subtitle: "Mis proyectos",
    ariaLabel: "Ver repositorios de código en GitHub de pbeltranes",
    icon: Github,
    iconClassName: "text-gray-800",
    glow: "rgba(15, 23, 42, 0.1)",
  },
  {
    href: "https://triqa.xyz",
    title: "Triqa",
    subtitle: "Agentes de IA para WhatsApp que convierten conversaciones en ventas, reservas y soporte resuelto.",
    ariaLabel: "Visitar Triqa, agentes de IA para WhatsApp",
    icon: Globe,
    iconClassName: "text-green-600",
    glow: "rgba(22, 163, 74, 0.15)",
  },
]

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties

export default function Component() {
  // JSON-LD Structured Data
  const jsonLd: WithContext<Person> = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Paul Beltrán",
    jobTitle: "Software Engineer",
    description:
      "Software Engineer apasionado por crear experiencias digitales increíbles. Me especializo Tecnologias ligadas a Javascript/Typescript",
    url: "https://paulbeltran.com",
    image: "https://paulbeltran.com/profile.jpg",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Santiago",
      addressCountry: "Chile",
    },
    sameAs: [
      "https://instagram.com/paul.beltrans",
      "https://www.linkedin.com/in/paul-beltran-espinosa/",
      "https://github.com/pbeltranes",
      "https://triqa.xyz",
    ],
    knowsAbout: ["React", "Next.js", "JavaScript", "TypeScript", "UI/UX Design", "Frontend Development"],
    alumniOf: "Universidad Diego Portales",
    worksFor: {
      "@type": "Organization",
      name: "forEach",
    },
  }

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="relative isolate min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
        <ConstellationBackground />

        <div className="max-w-md mx-auto">
          {/* Profile Section with semantic HTML */}
          <header className="text-center mb-8">
            <div className="reveal relative w-32 h-32 mx-auto mb-6">
              <div aria-hidden className="avatar-ring absolute -inset-1.5 rounded-full opacity-80 blur-[2px]" />
              <Image
                src="/profile.jpg?height=128&width=128&text=Profile"
                alt="Foto de perfil de Paul Beltrán, Software Engineer"
                width={128}
                height={128}
                className="relative rounded-full object-cover border-4 border-white shadow-lg"
                priority
              />
            </div>

            <h1 className="reveal text-shimmer text-2xl font-bold mb-2" style={delay(80)}>
              Paul Beltrán
            </h1>

            <p className="reveal text-gray-600 text-sm mb-4 leading-relaxed" style={delay(160)}>
              Soy Software Engineer con pasión en el desarrollo web y emprendimiento. Me especializo en JavaScript/Typescript y
              tecnologías modernas del ecosistema web. Me gusta el café por si tienes alguna duda o quieres hablar de proyectos.
            </p>

            <address className="reveal flex items-center justify-center text-sm text-gray-500 not-italic" style={delay(240)}>
              <span>📍 Santiago, Chile</span>
            </address>
          </header>

          {/* Social Links with semantic navigation */}
          <nav className="mb-8" aria-label="Enlaces a redes sociales">
            {links.map((link, i) => (
              <SocialCard key={link.href} {...link} delay={320 + i * 90} />
            ))}
          </nav>

          {/* Contact Section */}
          <section className="reveal text-center mb-8" style={delay(320 + links.length * 90)}>
            <Link href="mailto:me@paulbeltran.com" aria-label="Enviar email a Paul">
              <Button className="w-full transition hover:shadow-lg hover:shadow-indigo-500/20" size="lg">
                <Mail className="w-4 h-4 mr-2" aria-hidden="true" />
                Contactar
              </Button>
            </Link>
            <BugHunterLauncher />
          </section>

          {/* Footer */}
          <footer className="text-center text-xs text-gray-400">
            <p>© {new Date().getFullYear()} Paul. Hecho con ❤️</p>
          </footer>
        </div>
      </div>
    </>
  )
}
