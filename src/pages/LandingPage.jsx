import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { motion } from "framer-motion"
import { useTheme } from "../context/ThemeContext"
import { formatPrice, properties } from "../data/properties"

const homes = properties.slice(0, 20)
const featuredHome = homes[6] || homes[0]
const heroImage = featuredHome?.image || ""

const benefits = [
  {
    number: "01",
    title: "Explore homes by area",
    text: "Browse sample homes and apartments across Lagos, Abuja, and other Nigerian cities.",
    icon: "⌕",
  },
  {
    number: "02",
    title: "Save places you like",
    text: "Create a seeker account to keep your favorite homes together.",
    icon: "♡",
  },
  {
    number: "03",
    title: "Request a viewing",
    text: "Continue from a sample listing to the viewing and application demo.",
    icon: "→",
  },
]

function Logo() {
  return (
    <Link
      to="/"
      aria-label="StayFinder home"
      className="whitespace-nowrap text-2xl font-black tracking-tight"
    >
      <span className="text-stone-950">Stay</span>
      <span className="text-emerald-700">Finder</span>
    </Link>
  )
}

function HomeDetails({ home, onClose }) {
  if (!home) return null

  const signupPath = `/signup?role=seeker&propertyId=${encodeURIComponent(home.id)}`
  const loginPath = `/login?propertyId=${encodeURIComponent(home.id)}`

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/70 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-details-title"
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
      >
        <div className="relative">
          <img
            src={home.image}
            alt={home.title}
            className="h-64 w-full object-cover sm:h-80"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close home details"
            className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-2xl text-stone-900 shadow transition hover:bg-stone-100"
          >
            ×
          </button>

          <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-900 shadow">
            {home.type}
          </span>
        </div>

        <div className="grid gap-7 p-5 sm:p-8 md:grid-cols-[1fr_280px]">
          <div>
            <p className="text-sm font-bold text-emerald-800">{home.location}</p>

            <h2
              id="home-details-title"
              className="mt-2 text-2xl font-black text-stone-950 sm:text-3xl"
            >
              {home.title}
            </h2>

            <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-stone-700">
              <span className="rounded-xl bg-stone-100 px-4 py-2">
                {home.bedrooms} bedrooms
              </span>
              <span className="rounded-xl bg-stone-100 px-4 py-2">
                {home.bathrooms} bathrooms
              </span>
              <span className="rounded-xl bg-stone-100 px-4 py-2">
                For rent
              </span>
            </div>

            <h3 className="mt-7 text-lg font-black">About this home</h3>
            <p className="mt-2 leading-7 text-stone-600">{home.description}</p>

            <p className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
              This is a sample StayFinder listing. The photo, location, price,
              and property details are examples. They do not confirm that a
              real property is available.
            </p>
          </div>

          <aside className="h-fit rounded-2xl border border-stone-200 p-5">
            <p className="text-sm font-semibold text-stone-500">Sample rent</p>
            <p className="mt-1 text-2xl font-black text-emerald-900">
              {formatPrice(home.price)}
            </p>
            <p className="text-sm text-stone-500">per year</p>

            <Link
              to={signupPath}
              className="mt-5 inline-flex w-full justify-center rounded-xl bg-emerald-800 px-4 py-3 text-center font-bold text-white transition hover:bg-emerald-700"
            >
              Sign up to continue
            </Link>

            <p className="mt-3 text-center text-xs leading-5 text-stone-500">
              Your selected sample home is included with the sign-up link.
            </p>

            <div className="mt-4 border-t border-stone-200 pt-4 text-center text-sm">
              <span className="text-stone-500">Already have an account?</span>{" "}
              <Link
                to={loginPath}
                className="font-bold text-emerald-800 hover:text-emerald-600"
              >
                Sign in
              </Link>
            </div>
          </aside>
        </div>
      </motion.section>
    </div>
  )
}

function PropertyCard({ home, onView, index }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.35, delay: (index % 3) * 0.07 }}
      className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <button
        type="button"
        onClick={() => onView(home)}
        aria-label={`View details for ${home.title}`}
        className="relative block w-full overflow-hidden text-left"
      >
        <img
          src={home.image}
          alt={home.title}
          loading="lazy"
          className="h-64 w-full object-cover transition duration-500 hover:scale-[1.03] sm:h-72"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 shadow">
          {home.type}
        </span>
      </button>

      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-black text-emerald-900">
            {formatPrice(home.price)}
            <span className="font-medium text-stone-500"> / year</span>
          </p>
          <span className="text-xs font-semibold text-stone-500">
            {home.bedrooms} bd · {home.bathrooms} ba
          </span>
        </div>

        <h3 className="mt-2 text-lg font-black text-stone-900">{home.title}</h3>
        <p className="mt-1 text-sm text-stone-500">{home.location}</p>
        <p className="mt-2 text-xs text-stone-400">{home.photoNote}</p>

        <button
          type="button"
          onClick={() => onView(home)}
          className="mt-4 font-bold text-emerald-800 transition hover:text-emerald-600"
        >
          View home details →
        </button>
      </div>
    </motion.article>
  )
}

export default function LandingPage() {
  const { theme } = useTheme()
  const isDark = theme === "dark"

  const [search, setSearch] = useState("")
  const [selectedType, setSelectedType] = useState("All homes")
  const [selectedHome, setSelectedHome] = useState(null)

  const filteredHomes = useMemo(() => {
    const searchText = search.trim().toLowerCase()

    return homes.filter((home) => {
      const matchesSearch =
        !searchText ||
        `${home.title} ${home.location} ${home.type}`
          .toLowerCase()
          .includes(searchText)

      const matchesType =
        selectedType === "All homes" || home.type === selectedType

      return matchesSearch && matchesType
    })
  }, [search, selectedType])

  function showHomes() {
    document.getElementById("homes")?.scrollIntoView({ behavior: "smooth" })
  }

  function handleHeroSearch(event) {
    event.preventDefault()
    showHomes()
  }

  function searchArea(area) {
    setSearch(area)
    showHomes()
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-stone-50 text-stone-900">
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b backdrop-blur ${
          isDark
            ? "border-stone-700 bg-stone-950/95"
            : "border-stone-200 bg-white/95"
        }`}
      >
        <nav className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-5 py-3 md:px-8">
          <Logo />

          <div
            className={`hidden items-center gap-7 text-sm font-semibold md:flex ${
              isDark ? "text-stone-200" : "text-stone-600"
            }`}
          >
            <a
              href="#homes"
              className={`transition ${
                isDark ? "hover:text-emerald-300" : "hover:text-emerald-800"
              }`}
            >
              Browse homes
            </a>
            <a
              href="#how-it-works"
              className={`transition ${
                isDark ? "hover:text-emerald-300" : "hover:text-emerald-800"
              }`}
            >
              How it works
            </a>
            <a
              href="#for-agents"
              className={`transition ${
                isDark ? "hover:text-emerald-300" : "hover:text-emerald-800"
              }`}
            >
              List a property
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              to="/login"
              className={`rounded-xl px-3 py-2.5 text-sm font-bold transition sm:px-4 ${
                isDark
                  ? "text-stone-100 hover:bg-stone-800"
                  : "text-stone-700 hover:bg-stone-100"
              }`}
            >
              Sign in
            </Link>
            <Link
              to="/signup?role=seeker"
              className="rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Sign up
            </Link>
          </div>
        </nav>
      </header>

      <div className="h-[73px]" aria-hidden="true" />

      <section className="relative isolate flex min-h-[70vh] items-center overflow-hidden bg-emerald-950">
        {heroImage && (
          <img
            src={heroImage}
            alt="Modern home in Abuja"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-emerald-950 via-emerald-950/85 to-emerald-950/25" />

        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-5 py-14 md:px-8 md:py-16 lg:grid-cols-[1.1fr_0.9fr]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-2xl text-white"
          >
            <p className="mb-4 inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white">
              Sample homes from across Nigeria
            </p>

            <h1 className="text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Your next home
              <span className="block text-emerald-300">starts here.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg">
              Browse sample apartments and homes in Lagos, Abuja, and more.
              Open a listing to explore its details before creating an account.
            </p>

            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
            >
              <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
                <span className="text-xl text-emerald-800" aria-hidden="true">
                  ⌕
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search Lagos, Abuja, Lekki..."
                  aria-label="Search homes by Nigerian city or neighborhood"
                  className="min-w-0 flex-1 bg-transparent py-3 text-sm text-stone-900 outline-none placeholder:text-stone-400"
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-emerald-800 px-6 py-3 font-bold text-white transition hover:bg-emerald-700"
              >
                Search homes
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="mr-1 font-semibold text-white/75">Popular:</span>
              {["Lekki", "Lagos", "Abuja"].map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => searchArea(area)}
                  className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 font-semibold text-white transition hover:bg-white/20"
                >
                  {area}
                </button>
              ))}
            </div>
          </motion.div>

          {featuredHome && (
            <motion.article
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/30 bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedHome(featuredHome)}
                aria-label={`View details for ${featuredHome.title}`}
                className="relative block w-full text-left"
              >
                <img
                  src={featuredHome.image}
                  alt={featuredHome.title}
                  className="h-64 w-full object-cover sm:h-72"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 shadow">
                  Suggested home
                </span>
              </button>

              <div className="p-4">
                <p className="text-sm font-bold text-emerald-800">
                  {featuredHome.location}
                </p>
                <h2 className="mt-1 text-lg font-black text-stone-950">
                  {featuredHome.title}
                </h2>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="font-black text-emerald-900">
                    {formatPrice(featuredHome.price)}
                    <span className="text-sm font-medium text-stone-500">
                      {" "} / year
                    </span>
                  </p>
                  <span className="text-xs text-stone-500">
                    {featuredHome.bedrooms} bd · {featuredHome.bathrooms} ba
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedHome(featuredHome)}
                  className="mt-3 w-full rounded-xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-100"
                >
                  View home details
                </button>
              </div>
            </motion.article>
          )}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-16">
          <div className="max-w-2xl">
            <p className="text-sm font-black uppercase tracking-[0.16em] text-emerald-800">
              Your search, made simpler
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Look around, then take the next step
            </h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {benefits.map((benefit, index) => (
              <motion.article
                key={benefit.number}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-5 transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-2xl font-bold text-emerald-900">
                    {benefit.icon}
                  </span>
                  <span className="text-sm font-black text-stone-400">
                    {benefit.number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-black">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">
                  {benefit.text}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="homes"
        className="scroll-mt-20 mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-emerald-800">
              Homes across Nigeria
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
              Find a place to call home
            </h2>
            <p className="mt-3 max-w-2xl text-stone-600">
              Browse all {homes.length} sample homes. Open a card to see its
              demo details.
            </p>
          </div>

          <Link
            to="/signup?role=seeker"
            className="font-bold text-emerald-800 transition hover:text-emerald-600"
          >
            Create a seeker account →
          </Link>
        </div>

        <div className="mt-6 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 md:grid-cols-[1fr_auto] md:items-center">
          <label className="flex items-center gap-3 rounded-xl border border-stone-200 px-4 py-3">
            <span className="text-lg text-emerald-800" aria-hidden="true">
              ⌕
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search Lagos, Abuja, Lekki, Kaduna..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400"
              aria-label="Search sample homes by location or type"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            {["All homes", "Apartment", "House", "Studio"].map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                  selectedType === type
                    ? "bg-emerald-800 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-emerald-50 hover:text-emerald-900"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-4 text-sm font-semibold text-stone-500">
          Showing {filteredHomes.length} sample{" "}
          {filteredHomes.length === 1 ? "home" : "homes"}
        </p>

        <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredHomes.map((home, index) => (
            <PropertyCard
              key={home.id}
              home={home}
              index={index}
              onView={setSelectedHome}
            />
          ))}
        </div>

        {filteredHomes.length === 0 && (
          <div className="mt-5 rounded-2xl border border-stone-200 bg-white p-8 text-center">
            <h3 className="font-bold text-stone-900">No sample homes found</h3>
            <p className="mt-2 text-sm text-stone-600">
              Try another Nigerian city, neighborhood, or property type.
            </p>
          </div>
        )}
      </section>

      <section
        id="for-agents"
        className="scroll-mt-20 px-5 pb-14 md:px-8 md:pb-16"
      >
        <div className="mx-auto max-w-7xl rounded-3xl bg-emerald-950 px-6 py-9 text-white md:px-10 md:py-11">
          <div className="grid items-center gap-6 md:grid-cols-[1fr_auto]">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-emerald-200">
                For landlords and agents
              </p>
              <h2 className="mt-2 max-w-2xl text-3xl font-black sm:text-4xl">
                Put your property in front of people searching for a home.
              </h2>
              <p className="mt-3 max-w-2xl leading-7 text-emerald-100">
                Create an agent account to post a listing and review viewing
                requests and applications.
              </p>
            </div>

            <Link
              to="/signup?role=agent"
              className="inline-flex justify-center rounded-xl bg-white px-6 py-3.5 font-bold text-emerald-950 transition hover:-translate-y-0.5 hover:bg-emerald-50"
            >
              Create an agent account
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <Logo />
            <p className="mt-1 text-sm text-stone-500">
              Find a home across Nigeria.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2.5 text-sm font-bold text-stone-700 transition hover:bg-stone-100"
            >
              Sign in
            </Link>
            <Link
              to="/signup?role=seeker"
              className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Sign up as a seeker
            </Link>
          </div>
        </div>
      </footer>

      {selectedHome && (
        <HomeDetails
          home={selectedHome}
          onClose={() => setSelectedHome(null)}
        />
      )}
    </main>
  )
}