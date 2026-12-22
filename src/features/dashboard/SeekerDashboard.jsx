import { motion } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faCalendarDays,
  faFileLines,
  faHeart,
} from "@fortawesome/free-solid-svg-icons"
import PropertyCard from "../../components/property/PropertyCard"
import { SummaryCard } from "./DashboardPages"

export default function SeekerDashboard({
  displayName,
  search,
  onSearchChange,
  onSearchSubmit,
  savedIds,
  viewingsCount,
  applicationsCount,
  featuredHomes,
  onSave,
  onView,
  onFindHomes,
}) {
  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-emerald-950 px-5 py-6 text-white md:px-7 md:py-7"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
          Seeker dashboard
        </p>

        <h1 className="mt-2 text-2xl font-black md:text-3xl">
Find your next home{displayName ? `, ${displayName.trim().split(/\s+/)[0]}` : ""}        </h1>

        <form
          onSubmit={onSearchSubmit}
          className="mt-5 flex max-w-3xl flex-col gap-2 rounded-xl bg-white p-2 sm:flex-row"
        >
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by area, city, or property name"
            aria-label="Search homes"
            className="min-w-0 flex-1 rounded-lg px-3 py-2.5 text-stone-800 outline-none"
          />

          <button
            type="submit"
            className="rounded-lg bg-emerald-700 px-5 py-2.5 font-bold text-white hover:bg-emerald-600"
          >
            Find a home
          </button>
        </form>
      </motion.section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          label="Saved homes"
          value={savedIds.length}
          note="Homes to revisit"
          icon={<FontAwesomeIcon icon={faHeart} aria-hidden="true" />}
        />
        <SummaryCard
          label="Viewing requests"
          value={viewingsCount}
          note="Your requested viewings"
          icon={<FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />}
        />
        <SummaryCard
          label="Applications"
          value={applicationsCount}
          note="Rental applications"
          icon={<FontAwesomeIcon icon={faFileLines} aria-hidden="true" />}
        />
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="text-xl font-black text-stone-900">Homes to explore</h2>

          <button
            type="button"
            onClick={onFindHomes}
            className="text-sm font-bold text-emerald-800 hover:text-emerald-600"
          >
            See all
          </button>
        </div>

        {featuredHomes.length ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {featuredHomes.map((home) => (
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
          <p className="rounded-2xl bg-white p-5 text-stone-600">
            No homes are available yet.
          </p>
        )}
      </section>
    </div>
  )
}