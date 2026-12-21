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
    <div className="space-y-8">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-3xl bg-emerald-950 px-6 py-8 text-white md:px-10 md:py-10"
      >
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-200">
          Seeker dashboard
        </p>

        <h1 className="mt-3 text-3xl font-black md:text-4xl">
          Welcome back, {displayName}
        </h1>

        <p className="mt-2 max-w-2xl text-emerald-100">
          Find a place that feels right. Search listings and keep the homes you
          like close by.
        </p>

        <form
          onSubmit={onSearchSubmit}
          className="mt-6 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row"
        >
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by area, city, or property name"
            aria-label="Search homes"
            className="min-w-0 flex-1 rounded-xl px-3 py-3 text-stone-800 outline-none"
          />

          <button
            type="submit"
            className="rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-600"
          >
            Find a home
          </button>
        </form>
      </motion.section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          label="Saved homes"
          value={savedIds.length}
          note="Homes you want to revisit"
          icon={<FontAwesomeIcon icon={faHeart} aria-hidden="true" />}
        />
        <SummaryCard
          label="Viewing requests"
          value={viewingsCount}
          note="Your requested property viewings"
          icon={<FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />}
        />
        <SummaryCard
          label="Applications"
          value={applicationsCount}
          note="Rental applications in progress"
          icon={<FontAwesomeIcon icon={faFileLines} aria-hidden="true" />}
        />
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-emerald-800">
              Handpicked for you
            </p>
            <h2 className="mt-1 text-2xl font-black text-stone-900">
              Homes to explore
            </h2>
          </div>

          <button
            type="button"
            onClick={onFindHomes}
            className="font-bold text-emerald-800 hover:text-emerald-600"
          >
            See all
          </button>
        </div>

        {featuredHomes.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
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
          <p className="rounded-2xl bg-white p-6 text-stone-600">
            No homes are available yet.
          </p>
        )}
      </section>
    </div>
  )
}