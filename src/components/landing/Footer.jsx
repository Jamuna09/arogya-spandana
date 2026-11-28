import Logo from '../Logo.jsx'
import ApiStatusBadge from '../ApiStatusBadge.jsx'

export default function Footer() {
  return (
    <footer className="border-t border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-ink/65 sm:px-6 md:flex-row md:items-center md:justify-between">
        <Logo />
        <div className="flex flex-wrap items-center gap-3">
          <span></span>
          <ApiStatusBadge />
        </div>
      </div>
    </footer>
  )
}
