import { useEffect, useMemo, useState } from "react"
import { properties as sampleProperties } from "../../data/properties"
import PropertyCard from "../../components/property/PropertyCard"

const categories = ["All homes", "Apartments", "Houses", "Studios"]

const quickFilters = [
  "All homes",
  "Near me",
  "New listings",
  "Popular",
  "Available",
  "Top picks",
]

// Demo location used by the "Near me" button until device location is connected.
const demoNearbyArea = "lagos"

export default function FindHome({
  homes = sampleProperties,
  savedIds = [],
  onSave = () => {},
  initialSearch = "",
  onView = () => {},
}) {
  const [search, setSearch] = useState(initialSearch)
  const [location, setLocation] = useState("")
  const [category, setCategory] = useState("All homes")
  const [quickFilter, setQuickFilter] = useState("All homes")
  const [maxPrice, setMaxPrice] = useState("")
  const [bedrooms, setBedrooms] = useState("")

  useEffect(() => {
    setSearch(initialSearch)
  }, [initialSearch])

  const filteredHomes = useMemo(() => {
    const searchText = search.trim().toLowerCase()
    const locationText = location.trim().toLowerCase()

    return homes.filter((home) => {
      const searchableText =
        `${home.title || ""} ${home.location || ""} ${home.type || ""}`.toLowerCase()

      const homeLocation = (home.location || "").toLowerCase()
      const homeType = (home.type || "").toLowerCase()
      const homeTag = (home.tag || "").toLowerCase()

      const matchesSearch =
        !searchText || searchableText.includes(searchText)

      const matchesLocation =
        !locationText || homeLocation.includes(locationText)

      const matchesCategory =
        category === "All homes" ||
        (category === "Apartments" && homeType === "apartment") ||
        (category === "Houses" && homeType === "house") ||
        (category === "Studios" && homeType === "studio")

      const matchesPrice =
        !maxPrice || Number(home.price) <= Number(maxPrice)

      const matchesBedrooms =
        !bedrooms || Number(home.bedrooms) >= Number(bedrooms)

      const matchesQuickFilter =
        quickFilter === "All homes" ||
        (quickFilter === "Near me" && homeLocation.includes(demoNearbyArea)) ||
        (quickFilter === "New listings" && homeTag.includes("new")) ||
        (quickFilter === "Popular" && homeTag.includes("popular")) ||
        (quickFilter === "Available" && homeTag.includes("available")) ||
        (quickFilter === "Top picks" &&
          (homeTag.includes("popular") || homeTag.includes("new")))

      return (
        matchesSearch &&
        matchesLocation &&
        matchesCategory &&
        matchesPrice &&
        matchesBedrooms &&
        matchesQuickFilter
      )
    })
  }, [homes, search, location, category, maxPrice, bedrooms, quickFilter])

  function clearFilters() {
    setSearch("")
    setLocation("")
    setCategory("All homes")
    setQuickFilter("All homes")
    setMaxPrice("")
    setBedrooms("")
  }

  return (
    <div className="space-y-7">
      <section className="rounded-3xl bg-emerald-950 p-7 text-white md:p-10">
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-200">
          Discover your next place
        </p>

        <h1 className="mt-2 text-3xl font-black md:text-4xl">Find a home</h1>

        <p className="mt-2 max-w-2xl text-emerald-100">
          Search sample homes across Nigeria, compare your options, and save
          places you like.
        </p>

        <label className="mt-6 block">
          <span className="sr-only">Search homes</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by area, city, or property name"
            className="w-full rounded-xl bg-white px-4 py-3 text-stone-900 outline-none ring-2 ring-transparent focus:ring-emerald-300"
          />
        </label>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold text-stone-900">
          Quick filters
        </h2>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {quickFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={quickFilter === filter}
              onClick={() => setQuickFilter(filter)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                quickFilter === filter
                  ? "bg-emerald-800 text-white"
                  : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-emerald-50"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {quickFilter === "Near me" && (
          <p className="mt-2 text-xs text-stone-500">
            Demo filter: showing sample listings in Lagos. Device location is
            not connected yet.
          </p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold text-stone-900">
          Property category
        </h2>

        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                category === item
                  ? "bg-emerald-800 text-white"
                  : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-emerald-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold text-stone-600">
          Location
          <input
            type="search"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="e.g. Lekki, Lagos"
            className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-emerald-700"
          />
        </label>

        <label className="text-sm font-semibold text-stone-600">
          Maximum yearly rent
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Any price in ₦"
            className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-emerald-700"
          />
        </label>

        <label className="text-sm font-semibold text-stone-600">
          Minimum bedrooms
          <select
            value={bedrooms}
            onChange={(event) => setBedrooms(event.target.value)}
            className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-emerald-700"
          >
            <option value="">Any number</option>
            <option value="1">1 or more</option>
            <option value="2">2 or more</option>
            <option value="3">3 or more</option>
            <option value="4">4 or more</option>
          </select>
        </label>

        <div className="flex items-end justify-between gap-2 pb-2">
          <p className="text-sm font-semibold text-emerald-900">
            {filteredHomes.length} homes found
          </p>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-emerald-800 hover:underline"
          >
            Clear filters
          </button>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <p className="text-sm font-bold text-emerald-800">
            {quickFilter === "All homes"
              ? "AVAILABLE TO EXPLORE"
              : quickFilter.toUpperCase()}
          </p>

          <h2 className="text-2xl font-black text-stone-900">
            {quickFilter === "Near me" ? "Homes near Lagos" : "Homes for you"}
          </h2>
        </div>

        {filteredHomes.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
            {filteredHomes.map((home) => (
              <PropertyCard
                key={home.id}
                property={home}
                role="seeker"
                onSave={onSave}
                isSaved={savedIds.includes(home.id)}
                onView={onView}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white p-8 text-center">
            <p className="font-semibold text-stone-800">No homes found</p>
            <p className="mt-1 text-stone-500">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white hover:bg-emerald-700"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  )
}