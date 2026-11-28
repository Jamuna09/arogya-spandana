import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { LANGUAGES } from '../translations/index.js'
import { useTranslation } from '../lib/useTranslation.js'

export default function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage, t } = useTranslation()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)
  const optionRefs = useRef([])

  const current = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0]

  useEffect(() => {
    if (!open) return undefined

    const handleOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('touchstart', handleOutside)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('touchstart', handleOutside)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const handleSelect = (code) => {
    setLanguage(code)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const handleButtonKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      const currentIndex = LANGUAGES.findIndex((l) => l.code === language)
      requestAnimationFrame(() => {
        optionRefs.current[currentIndex >= 0 ? currentIndex : 0]?.focus()
      })
    }
  }

  const handleOptionKeyDown = (e, idx) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      optionRefs.current[(idx + 1) % LANGUAGES.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      optionRefs.current[(idx - 1 + LANGUAGES.length) % LANGUAGES.length]?.focus()
    } else if (e.key === 'Home') {
      e.preventDefault()
      optionRefs.current[0]?.focus()
    } else if (e.key === 'End') {
      e.preventDefault()
      optionRefs.current[LANGUAGES.length - 1]?.focus()
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleButtonKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('nav.languageLabel')}
        className={`flex items-center gap-1.5 rounded-lg border border-ink/20 bg-white font-medium text-ink transition-colors hover:border-teal hover:text-teal ${
          compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-sm'
        }`}
      >
        <Globe size={compact ? 14 : 16} className="shrink-0 text-teal" aria-hidden="true" />
        <span className="whitespace-nowrap">{current.shortLabel}</span>
        <ChevronDown
          size={compact ? 13 : 14}
          className={`shrink-0 text-ink/60 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('nav.languageLabel')}
          className="absolute right-0 z-50 mt-2 w-48 origin-top-right rounded-xl border border-ink/15 bg-white p-1.5 shadow-[0_12px_28px_-10px_rgba(16,38,46,0.22)] transition-all duration-150"
        >
          {LANGUAGES.map((item, idx) => {
            const selected = item.code === language
            return (
              <li key={item.code} role="presentation">
                <button
                  ref={(el) => {
                    optionRefs.current[idx] = el
                  }}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleSelect(item.code)}
                  onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    selected
                      ? 'bg-mist font-semibold text-teal-dark'
                      : 'text-ink/80 hover:bg-paper hover:text-teal'
                  }`}
                >
                  <span>{item.label}</span>
                  {selected && <Check size={15} className="shrink-0 text-teal" aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
