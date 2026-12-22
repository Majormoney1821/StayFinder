import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faBuilding,
  faCalendarDays,
  faFileLines,
  faPlus,
} from "@fortawesome/free-solid-svg-icons"

import PropertyCard from "../../components/property/PropertyCard"
import { SummaryCard } from "./DashboardPages"
import { MyListingsPage } from "./ListingManagement"

function getListingTime(home) {
  const value = home.createdAt

  if (typeof value?.toDate === "function") {
    return value.toDate().getTime()
  }

  if (typeof value === "number") return value

  const time = new Date(value || 0).getTime()
  return Number.isNaN(time) ? 0 : time
}

export default function AgentDashboard({
  displayName,
  myListings = [],
  otherHomes = [],
  savedIds = [],
  viewingRequestsCount = 0,
  applicationsCount = 0,
  onAddProperty,
  onReviewApplications,
  onReviewViewings,
  onView,
  onEdit,
  onDelete,
  onSave,
}) {
  const recentListings = [...myListings]
    .sort((a, b) => getListingTime(b) - getListingTime(a))
    .slice(0, 3)

  const firstName = displayName?.trim().split(/\s+/)[0]

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-emerald-950 px-5 py-6 text-white md:px-7">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
          Landlord / agent dashboard
        </p>

        <h1 className="mt-2 text-2xl font-black md:text-3xl">
          Manage your properties{firstName ? `, ${firstName}` : ""}
        </h1>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          label="My listings"
          value={myListings.length}
          note="Your published properties"
          icon={<FontAwesomeIcon icon={faBuilding} />}
        />

        <SummaryCard
          label="Viewing requests"
          value={viewingRequestsCount}
          note="Requests for your homes"
          icon={<FontAwesomeIcon icon={faCalendarDays} />}
        />

        <SummaryCard
          label="Applications"
          value={applicationsCount}
          note="Applications to review"
          icon={<FontAwesomeIcon icon={faFileLines} />}
        />
      </section>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onAddProperty}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
        >
          <FontAwesomeIcon icon={faPlus} />
          Add a property
        </button>

        <button
          type="button"
          onClick={onReviewApplications}
          className="rounded-lg border border-emerald-800 px-4 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-50"
        >
          Review applications
        </button>

        <button
          type="button"
          onClick={onReviewViewings}
          className="rounded-lg border border-emerald-800 px-4 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-50"
        >
          Review viewing requests
        </button>
      </div>

      <MyListingsPage
        homes={recentListings}
        title="Recent listings"
        description="Your three most recently added properties."
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
      />

      <section>
        <h2 className="text-xl font-black text-stone-900">
          Homes from other listers
        </h2>

        {otherHomes.length ? (
          <div className="mt-4 grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {otherHomes.map((home) => (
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
          <p className="mt-4 rounded-2xl bg-white p-5 text-stone-600">
            No other listings are available yet.
          </p>
        )}
      </section>
    </div>
  )
}