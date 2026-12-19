import { motion } from "framer-motion"
import { useTheme } from "../../context/ThemeContext"

function getAccountName() {
  try {
    const session = JSON.parse(
      localStorage.getItem("stayfinderSession") || "null",
    )
    return session?.name?.trim() || ""
  } catch {
    return ""
  }
}

export default function TopBar({ role, onSignOut }) {
  const { theme } = useTheme()
  const isDark = theme === "dark"
  const isSeeker = role === "seeker"
  const accountName = getAccountName()

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`sticky top-0 z-30 border-b px-4 py-3 transition-colors sm:px-6 md:px-8 ${
        isDark
          ? "border-stone-700 bg-stone-950/95 text-white"
          : "border-stone-200 bg-white/95 text-stone-900"
      } backdrop-blur`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`hidden text-xs font-medium sm:block sm:text-sm ${
              isDark ? "text-stone-400" : "text-stone-500"
            }`}
          >
            Welcome to StayFinder
            {accountName ? `, ${accountName}` : ""}
          </p>

          <p
            className={`text-lg font-black tracking-tight sm:hidden ${
              isDark ? "text-white" : "text-stone-950"
            }`}
            aria-label="StayFinder"
          >
            stay<span className="text-emerald-500">finder</span>
          </p>

          <h1 className="mt-0.5 truncate text-sm font-extrabold sm:text-base">
            {isSeeker ? "Find your next home" : "Manage your properties"}
          </h1>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <span
            className={`hidden rounded-full px-3 py-1.5 text-xs font-bold sm:inline-flex ${
              isDark
                ? "bg-emerald-950 text-emerald-200"
                : "bg-emerald-50 text-emerald-800"
            }`}
          >
            {isSeeker ? "Seeker account" : "Landlord / Agent account"}
          </span>

          <button
            type="button"
            onClick={onSignOut}
            className={`rounded-xl px-3 py-2 text-sm font-bold transition sm:px-4 ${
              isDark
                ? "text-stone-300 hover:bg-stone-800 hover:text-white"
                : "text-stone-600 hover:bg-stone-100 hover:text-stone-950"
            }`}
          >
            Sign out
          </button>
        </div>
      </div>
    </motion.header>
  )
}