import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faHouse,
  faMagnifyingGlass,
  faLocationDot,
  faBed,
  faBath,
  faArrowRight,
  faXmark,
  faBuilding,
  faCalendarDays,
  faKey,
  faPlus,
  faBars,
} from "@fortawesome/free-solid-svg-icons"

import { formatPrice, properties } from "../data/properties"

const homes = properties.slice(0, 20)

const propertyTypes = [
  "All types",
  ...new Set(homes.map((home) => home.type).filter(Boolean)),
]

const navigationLinks = [
  { label: "Properties", href: "#homes" },
  { label: "How it works", href: "#how-it-works" },
  { label: "For agents", href: "#agents" },
]

function Logo({ onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="StayFinder home"
      className="inline-flex shrink-0 items-center gap-2"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-800 text-lg text-white">
        <FontAwesomeIcon icon={faHouse} aria-hidden="true" />
      </span>

      <span className="text-xl font-black tracking-tight text-stone-950 sm:text-2xl">
        Stay<span className="text-emerald-700">Finder</span>
      </span>
    </Link>
  )
}

function PropertyImage({ home, className = "" }) {
  const [failedImage, setFailedImage] = useState("")

  const image = home.image || home.images?.[0] || ""

  if (!image || failedImage === image) {
    return (
      <div
        className={`grid w-full place-items-center bg-emerald-100 text-emerald-700 ${className}`}
      >
        <FontAwesomeIcon
          icon={faBuilding}
          className="text-4xl"
          aria-label="Property photo unavailable"
        />
      </div>
    )
  }

  return (
    <img
      src={image}
      alt={home.title}
      loading="lazy"
      onError={() => setFailedImage(image)}
      className={`w-full object-cover ${className}`}
    />
  )
}

function HomeCard({ home, onView }) {
  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-lg">
      <button
        type="button"
        onClick={() => onView(home)}
        aria-label={`View ${home.title}`}
        className="relative block w-full overflow-hidden text-left"
      >
        <PropertyImage
          home={home}
          className="h-52 transition duration-500 group-hover:scale-105 sm:h-56"
        />

        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 shadow">
          {home.type}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xl font-extrabold text-emerald-900">
          {formatPrice(home.price)}

          <span className="text-sm font-medium text-stone-500">
            {" "}/ {home.period || "year"}
          </span>
        </p>

        <h3 className="mt-2 text-lg font-bold text-stone-900">
          {home.title}
        </h3>

        <p className="mt-2 flex items-start gap-2 text-sm text-stone-600">
          <FontAwesomeIcon
            icon={faLocationDot}
            className="mt-0.5 text-emerald-700"
            aria-hidden="true"
          />
          {home.location}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-stone-100 pt-4 text-sm text-stone-600">
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faBed} aria-hidden="true" />
            {home.bedrooms}{" "}
            {Number(home.bedrooms) === 1 ? "bed" : "beds"}
          </span>

          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon icon={faBath} aria-hidden="true" />
            {home.bathrooms}{" "}
            {Number(home.bathrooms) === 1 ? "bath" : "baths"}
          </span>
        </div>

        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => onView(home)}
            className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
          >
            View home
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  )
}

function HomeDetails({ home, onClose }) {
  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") {
        onClose()
      }
    }

    window.addEventListener("keydown", handleKey)

    return () => {
      window.removeEventListener("keydown", handleKey)
    }
  }, [onClose])

  if (!home) return null

  const propertyId = encodeURIComponent(home.id)

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/70 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="home-title"
        className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
      >
        <div className="relative">
          <PropertyImage home={home} className="h-56 sm:h-80" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close property details"
            className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white text-stone-900 shadow"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>

          <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-900">
            {home.type}
          </span>
        </div>

        <div className="p-5 sm:p-7">
          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <FontAwesomeIcon icon={faLocationDot} />
            {home.location}
          </p>

          <h2
            id="home-title"
            className="mt-2 text-2xl font-black text-stone-950 sm:text-3xl"
          >
            {home.title}
          </h2>

          <p className="mt-3 text-2xl font-black text-emerald-900">
            {formatPrice(home.price)}

            <span className="text-sm font-medium text-stone-500">
              {" "}/ {home.period || "year"}
            </span>
          </p>

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-stone-600">
            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faBed} />
              {home.bedrooms} bedrooms
            </span>

            <span className="inline-flex items-center gap-2">
              <FontAwesomeIcon icon={faBath} />
              {home.bathrooms} bathrooms
            </span>
          </div>

          <h3 className="mt-6 font-bold text-stone-900">
            About this home
          </h3>

          <p className="mt-2 leading-7 text-stone-600">
            {home.description}
          </p>

          <p className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
            This is a sample listing. Its details do not confirm
            that a real property is available.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={`/signup?role=seeker&propertyId=${propertyId}`}
              className="rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white hover:bg-emerald-700"
            >
              Sign up to continue
            </Link>

            <Link
              to={`/login?propertyId=${propertyId}`}
              className="rounded-xl border border-stone-300 px-5 py-3 font-bold text-stone-700 hover:bg-stone-50"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function LandingPage() {
  const [location, setLocation] = useState("")
  const [type, setType] = useState("All types")
  const [budget, setBudget] = useState("")
  const [selectedHome, setSelectedHome] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const filteredHomes = useMemo(() => {
    const search = location.trim().toLowerCase()

    return homes.filter((home) => {
      const matchesLocation =
        !search ||
        `${home.title || ""} ${home.location || ""} ${home.area || ""} ${home.state || ""}`
          .toLowerCase()
          .includes(search)

      const matchesType =
        type === "All types" || home.type === type

      const matchesBudget =
        !budget || Number(home.price) <= Number(budget)

      return matchesLocation && matchesType && matchesBudget
    })
  }, [location, type, budget])

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false)
      }
    }

    window.addEventListener("keydown", handleEscape)

    return () => {
      window.removeEventListener("keydown", handleEscape)
    }
  }, [])

  function showHomes() {
    document.getElementById("homes")?.scrollIntoView({
      behavior: "smooth",
    })
  }

  function searchHomes(event) {
    event.preventDefault()
    setMenuOpen(false)
    showHomes()
  }

  function clearFilters() {
    setLocation("")
    setType("All types")
    setBudget("")
  }

  function searchArea(area) {
    setLocation(area)
    setType("All types")
    setBudget("")
    showHomes()
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900">

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10"
        >
          <Logo onClick={closeMenu} />

          {/* Desktop navigation */}
          <div className="hidden items-center gap-7 text-sm font-medium text-stone-600 lg:flex">
            {navigationLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition hover:text-emerald-800"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Desktop account buttons */}
          <div className="hidden items-center gap-4 lg:flex">
            <Link
              to="/login"
              className="text-sm font-semibold text-stone-700 hover:text-emerald-800"
            >
              Sign in
            </Link>

            <Link
              to="/signup?role=seeker"
              className="rounded-full bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Sign up
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-stone-200 bg-white text-lg text-emerald-800 transition hover:bg-emerald-50 lg:hidden"
          >
            <FontAwesomeIcon
              icon={menuOpen ? faXmark : faBars}
              aria-hidden="true"
            />
          </button>
        </nav>

        {/* Mobile dropdown */}
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          hidden={!menuOpen}
          className={`border-t border-stone-200 bg-white px-4 py-4 shadow-lg lg:hidden ${
            menuOpen ? "block" : "hidden"
          }`}
        >
          <div className="mx-auto max-w-7xl space-y-1">
            {navigationLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className="block rounded-xl px-4 py-3 text-sm font-semibold text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800"
              >
                {item.label}
              </a>
            ))}

            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-stone-200 pt-4">
              <Link
                to="/login"
                onClick={closeMenu}
                className="rounded-xl border border-emerald-800 px-4 py-3 text-center text-sm font-bold text-emerald-800"
              >
                Sign in
              </Link>

              <Link
                to="/signup?role=seeker"
                onClick={closeMenu}
                className="rounded-xl bg-emerald-800 px-4 py-3 text-center text-sm font-bold text-white"
              >
                Sign up
              </Link>
            </div>
          </div>
        </nav>
      </header>

      {/* Full screen hero */}
      <section className="relative isolate flex min-h-[calc(100dvh-4rem)] items-center justify-center overflow-hidden bg-emerald-950">

        {/* Skyline background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/images/lagos-skyline.jpg')",
          }}
        />

        {/* Green overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              "linear-gradient(180deg, rgba(0, 47, 34, 0.42) 0%, rgba(0, 54, 39, 0.48) 50%, rgba(0, 40, 29, 0.70) 100%)",
          }}
        />

        <div className="mx-auto w-full max-w-6xl px-5 py-12 text-center sm:px-8 lg:py-20">
          <p className="inline-flex rounded-lg border border-white/40 bg-emerald-950/35 px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-white sm:text-sm">
            Find a home in Nigeria
          </p>

          <h1 className="mx-auto mt-7 max-w-4xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Find the perfect place to
            <span className="mt-1 block">
              call <span className="text-emerald-300">home</span>
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white sm:text-lg sm:leading-8">
            Discover homes across Nigeria. Search by location,
            compare prices and connect with landlords and agents.
          </p>

          {/* Search form */}
          <form
            onSubmit={searchHomes}
            className="mx-auto mt-9 grid max-w-4xl gap-2 rounded-2xl border border-white/60 bg-white p-3 text-left shadow-xl sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.8fr_1fr] lg:items-center"
          >
            <label className="min-w-0">
              <span className="sr-only">Property type</span>

              <select
                value={type}
                onChange={(event) => setType(event.target.value)}
                className="h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm font-semibold text-stone-800 outline-none focus:border-emerald-700"
              >
                {propertyTypes.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label className="min-w-0">
              <span className="sr-only">Maximum rent in naira</span>

              <input
                type="number"
                min="1"
                step="any"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                placeholder="Max rent ₦"
                className="h-12 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 text-sm text-stone-800 outline-none focus:border-emerald-700"
              />
            </label>

            <label className="flex min-w-0 items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 px-3 focus-within:border-emerald-700 sm:col-span-2 lg:col-span-1">
              <FontAwesomeIcon
                icon={faLocationDot}
                className="text-emerald-700"
                aria-hidden="true"
              />

              <span className="sr-only">Location</span>

              <input
                type="search"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="City, state or area..."
                className="h-12 min-w-0 flex-1 bg-transparent text-sm text-stone-800 outline-none"
              />
            </label>

            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-bold text-white transition hover:bg-emerald-700 sm:col-span-2 lg:col-span-1"
            >
              <FontAwesomeIcon icon={faMagnifyingGlass} />
              Search
            </button>
          </form>

          {/* Popular searches */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-white">
            <span className="mr-1 font-medium">
              Popular searches
            </span>

            {["Lagos", "Abuja", "Lekki"].map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => searchArea(area)}
                className="rounded-full border border-white/35 bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
              >
                {area}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Property listings */}
      <section
        id="homes"
        className="mx-auto max-w-7xl scroll-mt-20 px-5 py-12 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
              Property listings
            </p>

            <h2 className="mt-2 text-2xl font-black text-stone-950 sm:text-3xl">
              Explore homes
            </h2>
          </div>

          {(location || budget || type !== "All types") && (
            <button
              type="button"
              onClick={clearFilters}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-100"
            >
              Clear filters
            </button>
          )}
        </div>

        <p className="mt-3 text-sm text-stone-500">
          {filteredHomes.length} sample{" "}
          {filteredHomes.length === 1 ? "home" : "homes"} found
        </p>

        {filteredHomes.length > 0 ? (
          <div className="mt-6 grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHomes.map((home) => (
              <HomeCard
                key={home.id}
                home={home}
                onView={setSelectedHome}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
            <h3 className="text-lg font-bold">
              No homes found
            </h3>

            <p className="mt-2 text-sm text-stone-600">
              Try another location, property type or budget.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-xl bg-emerald-800 px-5 py-2.5 font-bold text-white hover:bg-emerald-700"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-y border-stone-200 bg-white"
      >
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black sm:text-3xl">
            How StayFinder works
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: faMagnifyingGlass,
                title: "Find a home",
                text: "Search by location, type and budget.",
              },
              {
                icon: faKey,
                title: "Connect",
                text: "Message landlords and agents about a home.",
              },
              {
                icon: faCalendarDays,
                title: "Request a viewing",
                text: "Arrange a viewing or apply to rent.",
              },
            ].map((step) => (
              <article
                key={step.title}
                className="rounded-2xl border border-stone-200 bg-stone-50 p-5"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
                  <FontAwesomeIcon icon={step.icon} />
                </span>

                <h3 className="mt-4 text-lg font-bold">
                  {step.title}
                </h3>

                <p className="mt-1 text-sm leading-6 text-stone-600">
                  {step.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Agent section */}
      <section
        id="agents"
        className="mx-auto max-w-7xl scroll-mt-20 px-5 py-12 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-emerald-950 p-6 text-white sm:p-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-black">
              List your property
            </h2>

            <p className="mt-2 text-sm text-emerald-100">
              Create an agent account to publish properties
              and manage viewing requests.
            </p>
          </div>

          <Link
            to="/signup?role=agent"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 font-bold text-emerald-950 transition hover:bg-emerald-50"
          >
            <FontAwesomeIcon icon={faPlus} />
            Create agent account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-6 lg:px-8">
          <Logo />

          <div className="flex flex-wrap gap-4 text-sm font-semibold text-stone-600">
            <a href="#homes" className="hover:text-emerald-800">
              Properties
            </a>

            <Link to="/login" className="hover:text-emerald-800">
              Sign in
            </Link>

            <Link
              to="/signup?role=seeker"
              className="hover:text-emerald-800"
            >
              Sign up
            </Link>
          </div>
        </div>
      </footer>

      {/* Property details */}
      {selectedHome && (
        <HomeDetails
          home={selectedHome}
          onClose={() => setSelectedHome(null)}
        />
      )}
    </main>
  )
}