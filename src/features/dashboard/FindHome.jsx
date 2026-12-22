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
    <div className="space-y-5">
      <section className="rounded-2xl bg-emerald-950 px-5 py-6 text-white md:px-7 md:py-7">
        <h1 className="text-2xl font-black md:text-3xl">Find a home</h1>
        <p className="mt-1 text-sm text-emerald-100">
          Search homes and narrow down your options.
        </p>

        <label className="mt-4 block">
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

      <section className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-stone-900">Filters</h2>

          <div className="flex items-center gap-3">
            <p className="text-sm font-semibold text-emerald-900">
              {filteredHomes.length} {filteredHomes.length === 1 ? "home" : "homes"}
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-emerald-800 hover:underline"
            >
              Clear all
            </button>
          </div>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-stone-600">Quick filters</p>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {quickFilters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={quickFilter === filter}
                onClick={() => setQuickFilter(filter)}
                className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  quickFilter === filter
                    ? "bg-emerald-800 text-white"
                    : "bg-stone-50 text-stone-700 ring-1 ring-stone-200 hover:bg-emerald-50"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {quickFilter === "Near me" && (
            <p className="mt-1 text-xs text-stone-500">
              This demo filter shows sample listings in Lagos.
            </p>
          )}
        </div>

        <div className="mt-4">
          <p className="mb-2 text-sm font-semibold text-stone-600">
            Property type
          </p>

          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  category === item
                    ? "bg-emerald-800 text-white"
                    : "bg-stone-50 text-stone-700 ring-1 ring-stone-200 hover:bg-emerald-50"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 border-t border-stone-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-sm font-semibold text-stone-700">
            Location
            <input
              type="search"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="e.g. Lekki, Lagos"
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="text-sm font-semibold text-stone-700">
            Maximum rent (₦)
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(event) => setMaxPrice(event.target.value)}
              placeholder="Any price"
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />
          </label>

          <label className="text-sm font-semibold text-stone-700">
            Minimum bedrooms
            <select
              value={bedrooms}
              onChange={(event) => setBedrooms(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            >
              <option value="">Any number</option>
              <option value="1">1 or more</option>
              <option value="2">2 or more</option>
              <option value="3">3 or more</option>
              <option value="4">4 or more</option>
            </select>
          </label>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-black text-stone-900">
            {quickFilter === "Near me" ? "Homes near Lagos" : "Available homes"}
          </h2>
        </div>

        {filteredHomes.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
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
          <div className="rounded-2xl bg-white p-6 text-center">
            <p className="font-semibold text-stone-800">No homes found</p>
            <p className="mt-1 text-sm text-stone-500">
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