import { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faBars,
  faBuilding,
  faCalendarDays,
  faEnvelope,
  faFileLines,
  faHeart,
  faHouse,
  faMagnifyingGlass,
  faMoon,
  faPlus,
  faRightFromBracket,
  faSun,
} from "@fortawesome/free-solid-svg-icons"

const seekerLinks = [
  { label: "Home", icon: faHouse },
  { label: "Find a home", icon: faMagnifyingGlass },
  { label: "Saved homes", icon: faHeart },
  { label: "My viewings", icon: faCalendarDays },
  { label: "My applications", icon: faFileLines },
  { label: "Messages", icon: faEnvelope },
]

const agentLinks = [
  { label: "Home", icon: faHouse },
  { label: "My listings", icon: faBuilding },
  { label: "Add a property", icon: faPlus },
  { label: "Applications", icon: faFileLines },
  { label: "Viewing requests", icon: faCalendarDays },
  { label: "Messages", icon: faEnvelope },
]

export default function DashboardSidebar({
  role,
  activePage,
  onNavigate,
  theme = "light",
  onToggleTheme,
  displayName = "StayFinder user",
  email = "",
  onSignOut,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const links = role === "seeker" ? seekerLinks : agentLinks
  const isDark = theme === "dark"
  const mutedText = isDark ? "text-stone-400" : "text-stone-500"

  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "S"

  const mobilePrimaryLinks =
    role === "seeker"
      ? [
          links.find((link) => link.label === "Home"),
          links.find((link) => link.label === "Find a home"),
          links.find((link) => link.label === "Saved homes"),
          links.find((link) => link.label === "Messages"),
        ]
      : [
          links.find((link) => link.label === "Home"),
          links.find((link) => link.label === "My listings"),
          links.find((link) => link.label === "Applications"),
          links.find((link) => link.label === "Messages"),
        ]

  function goToPage(page) {
    setMobileMenuOpen(false)
    onNavigate?.(page)
  }

  function renderAppearanceButton(extraClasses = "") {
    return (
      <button
        type="button"
        onClick={onToggleTheme}
        role="switch"
        aria-checked={isDark}
        aria-label={`Dark appearance ${isDark ? "on" : "off"}. Switch to ${
          isDark ? "light" : "dark"
        } appearance`}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
          isDark
            ? "text-stone-300 hover:bg-stone-800 hover:text-white"
            : "text-stone-600 hover:bg-stone-50 hover:text-stone-900"
        } ${extraClasses}`}
      >
        <span className="w-5 text-center text-base" aria-hidden="true">
          <FontAwesomeIcon icon={isDark ? faMoon : faSun} />
        </span>

        <span className="flex-1">
          <span className="block">Appearance</span>
          <span className={`mt-0.5 block text-xs font-normal ${mutedText}`}>
            {isDark ? "Dark mode" : "Light mode"}
          </span>
        </span>

        <span
          aria-hidden="true"
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
            isDark ? "bg-emerald-700" : "bg-stone-300"
          }`}
        >
          <span
            className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${
              isDark ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </span>
      </button>
    )
  }

  function renderProfileButton() {
    return (
      <button
        type="button"
        onClick={() => goToPage("Profile")}
        aria-current={activePage === "Profile" ? "page" : undefined}
        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
          activePage === "Profile"
            ? isDark
              ? "bg-stone-800"
              : "bg-emerald-50"
            : isDark
              ? "hover:bg-stone-800"
              : "hover:bg-stone-50"
        }`}
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-800 text-xs font-black text-white">
          {initials}
        </span>

        <span className="min-w-0 flex-1">
          <span
            className={`block truncate text-xs font-bold ${
              isDark ? "text-white" : "text-stone-900"
            }`}
          >
            {displayName}
          </span>
          <span className={`block truncate text-[11px] ${mutedText}`}>
            {email || (role === "seeker" ? "Home seeker" : "Landlord / agent")}
          </span>
        </span>
      </button>
    )
  }

  function renderLogoutButton() {
    return (
      <button
        type="button"
        onClick={() => {
          setMobileMenuOpen(false)
          onSignOut?.()
        }}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
          isDark
            ? "text-stone-300 hover:bg-red-950/40 hover:text-red-300"
            : "text-stone-600 hover:bg-red-50 hover:text-red-700"
        }`}
      >
        <span className="w-5 text-center text-base" aria-hidden="true">
          <FontAwesomeIcon icon={faRightFromBracket} />
        </span>
        Log out
      </button>
    )
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r transition-colors md:flex ${
          isDark
            ? "border-stone-700 bg-stone-950 text-white"
            : "border-stone-200 bg-white text-stone-900"
        }`}
      >
        <div className="shrink-0 px-5 pb-5 pt-6">
          <button
            type="button"
            onClick={() => goToPage("Home")}
            aria-label="Go to StayFinder home"
            className={`text-2xl font-black tracking-tight ${
              isDark ? "text-white" : "text-stone-950"
            }`}
          >
            stay<span className="text-emerald-600">finder</span>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <p
            className={`mb-3 px-2 text-[11px] font-bold uppercase tracking-widest ${mutedText}`}
          >
            Menu
          </p>

          <nav
            className="flex flex-col gap-1.5"
            aria-label="Dashboard navigation"
          >
            {links.map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => goToPage(link.label)}
                aria-current={activePage === link.label ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold transition ${
                  activePage === link.label
                    ? "bg-emerald-800 text-white"
                    : isDark
                      ? "text-stone-300 hover:bg-stone-800 hover:text-white"
                      : "text-stone-600 hover:bg-emerald-50 hover:text-emerald-900"
                }`}
              >
                <span className="w-5 text-center" aria-hidden="true">
                  <FontAwesomeIcon icon={link.icon} />
                </span>
                {link.label}
              </button>
            ))}
          </nav>
        </div>

        <div
          className={`mt-auto shrink-0 space-y-1 border-t p-3 ${
            isDark ? "border-stone-700" : "border-stone-200"
          }`}
        >
          {renderAppearanceButton()}
          {renderLogoutButton()}
          {renderProfileButton()}
        </div>
      </aside>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile dashboard navigation"
        className={`fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t px-1 pb-[env(safe-area-inset-bottom)] md:hidden ${
          isDark
            ? "border-stone-700 bg-stone-950 text-stone-200"
            : "border-stone-200 bg-white text-stone-700"
        }`}
      >
        {mobilePrimaryLinks.filter(Boolean).map((link) => (
          <button
            key={link.label}
            type="button"
            onClick={() => goToPage(link.label)}
            aria-current={activePage === link.label ? "page" : undefined}
            className={`flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-semibold ${
              activePage === link.label
                ? "text-emerald-700"
                : isDark
                  ? "text-stone-300"
                  : "text-stone-600"
            }`}
          >
            <span className="text-base leading-none" aria-hidden="true">
              <FontAwesomeIcon icon={link.icon} />
            </span>
            <span className="max-w-full truncate">{link.label}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-controls="stayfinder-mobile-more-menu"
          className={`flex flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-semibold ${
            mobileMenuOpen
              ? "text-emerald-700"
              : isDark
                ? "text-stone-300"
                : "text-stone-600"
          }`}
        >
          <span className="text-base leading-none" aria-hidden="true">
            <FontAwesomeIcon icon={faBars} />
          </span>
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
            className="absolute inset-0 bg-black/40"
          />

          <section
            id="stayfinder-mobile-more-menu"
            className={`absolute inset-x-0 bottom-0 space-y-2 rounded-t-3xl p-4 pb-[calc(env(safe-area-inset-bottom)+5rem)] shadow-2xl ${
              isDark ? "bg-stone-900 text-white" : "bg-white text-stone-900"
            }`}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-stone-300" />

            <p
              className={`px-2 pb-1 text-xs font-bold uppercase tracking-widest ${mutedText}`}
            >
              More pages
            </p>

            {links
              .filter(
                (link) =>
                  !mobilePrimaryLinks.some(
                    (primaryLink) => primaryLink?.label === link.label,
                  ),
              )
              .map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => goToPage(link.label)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${
                    activePage === link.label
                      ? "bg-emerald-800 text-white"
                      : isDark
                        ? "text-stone-300 hover:bg-stone-800"
                        : "text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <span className="w-5 text-center" aria-hidden="true">
                    <FontAwesomeIcon icon={link.icon} />
                  </span>
                  {link.label}
                </button>
              ))}

            <div
              className={`my-2 border-t ${
                isDark ? "border-stone-700" : "border-stone-200"
              }`}
            />

            {renderAppearanceButton()}
            {renderLogoutButton()}
            {renderProfileButton()}
          </section>
        </div>
      )}
    </>
  )
}