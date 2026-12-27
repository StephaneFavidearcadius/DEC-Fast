import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import Link from 'next/link'

import { primaryButtonClass, secondaryButtonClass } from '@/components/layout/ui'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-[var(--canvas)] px-4 py-10 text-[var(--ink)]">
      <div className="w-full max-w-[560px] rounded-[var(--control-radius)] border border-[var(--line)] bg-[var(--surface)] p-7 text-center shadow-[var(--panel-shadow)] sm:p-10">
        <img
          src="/brand/dec-fast-logo.png"
          alt=""
          width={48}
          height={48}
          className="mx-auto block size-12 rounded-[var(--control-radius)] bg-[var(--surface)] object-contain"
        />
        <p className="mt-5 text-[11px] font-semibold tracking-[0.16em] text-[var(--brand-ink)] uppercase">Erreur 404</p>
        <h1 className="mt-2 text-[32px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[40px]">
          Cette page est introuvable
        </h1>
        <p className="mx-auto mt-3 max-w-[420px] text-[14px] leading-relaxed text-[var(--muted)]">
          Le lien est peut-être incomplet ou la page a été déplacée. Revenez à l’accueil de DEC Fast ou consultez le
          catalogue des documents.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className={primaryButtonClass}>
            Retour à l’accueil
            <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" />
          </Link>
          <Link href="/documents" className={secondaryButtonClass}>
            <HugeiconsIcon icon={Search01Icon} className="size-4" />
            Catalogue des documents
          </Link>
        </div>
        <p className="mt-6 text-[12px] text-[var(--faint)]">DEC Fast</p>
      </div>
    </div>
  )
}
