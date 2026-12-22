import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faBuilding,
  faCalendarDays,
  faFileLines,
  faPlus,
} from "@fortawesome/free-solid-svg-icons"
import PropertyCard from "../../components/property/PropertyCard"
import { SummaryCard } from "./DashboardPages"

function getListingTime(listing) {
  const value = listing.createdAt

  if (typeof value?.toDate === "function") {
    return value.toDate().getTime()
  }

  if (typeof value === "number") {
    return value
  }

  const time = new Date(value || 0).getTime()
  return Number.isNaN(time) ? 0 : time
}

export default function AgentDashboard({
  displayName,
  myListings = [],
  otherHomes = [],
  savedIds = [],
  viewingRequestsCount,
  applicationsCount,
  onAddProperty,
  onReviewApplications,
  onReviewViewings,
  onView,
  onEdit,
  onDelete,
  onSave,
}) {
  const recentListings = [...myListings]
    .sort((first, second) => getListingTime(second) - getListingTime(first))
    .slice(0, 3)

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-emerald-950 px-5 py-6 text-white md:px-7 md:py-7">
        <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
          Landlord / agent dashboard
        </p>

        <h1 className="mt-2 text-2xl font-black md:text-3xl">
          Manage your properties
          {displayName ? `, ${displayName.trim().split(/\s+/)[0]}` : ""}
        </h1>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          label="My listings"
          value={myListings.length}
          note="Your published properties"
          icon={<FontAwesomeIcon icon={faBuilding} aria-hidden="true" />}
        />
        <SummaryCard
          label="Viewing requests"
          value={viewingRequestsCount}
          note="Requests for your homes"
          icon={<FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />}
        />
        <SummaryCard
          label="Applications"
          value={applicationsCount}
          note="Applications to review"
          icon={<FontAwesomeIcon icon={faFileLines} aria-hidden="true" />}
        />
      </section>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onAddProperty}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
        >
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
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

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-black text-stone-900">Recent listings</h2>
          <p className="mt-1 text-sm text-stone-600">
            Your three most recently added properties.
          </p>
        </div>

        {recentListings.length ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {recentListings.map((home) => (
              <div
                key={home.id}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
              >
                <div className="flex items-center justify-between gap-3 border-b border-stone-100 bg-stone-50 px-4 py-2">
                  <span className="text-xs font-medium text-stone-500">
                    Your listing
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onEdit?.(home)}
                      className="text-sm font-semibold text-emerald-800 hover:text-emerald-600"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete?.(home.id)}
                      className="text-sm font-semibold text-red-700 hover:text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <PropertyCard
                  property={home}
                  role="agent"
                  onView={onView}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
            <h3 className="font-bold text-stone-800">No listings yet</h3>
            <p className="mt-1 text-sm text-stone-600">
              Add a property to see it here.
            </p>
          </div>
        )}

        {myListings.length > 3 && (
          <p className="mt-3 text-sm text-stone-500">
            You have {myListings.length} listings in total. Open{" "}
            <span className="font-semibold text-emerald-800">My listings</span>{" "}
            in the sidebar to see and manage them all.
          </p>
        )}
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-black text-stone-900">
            Homes from other listers
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Browse and save other available properties.
          </p>
        </div>

        {otherHomes.length ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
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
          <p className="rounded-2xl bg-white p-5 text-stone-600">
            No other listings are available yet.
          </p>
        )}
      </section>
    </div>
  )
}