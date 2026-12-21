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

export default function AgentDashboard({
  displayName,
  myListings,
  otherHomes,
  savedIds,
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
  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-emerald-950 p-8 text-white">
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-200">
          Landlord / agent dashboard
        </p>

        <h1 className="mt-2 text-3xl font-black">
          Welcome back, {displayName}
        </h1>

        <p className="mt-2 text-emerald-100">
          Manage your properties and explore homes listed by other StayFinder
          users.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SummaryCard
          label="My listings"
          value={myListings.length}
          note="Properties posted by your account"
          icon={<FontAwesomeIcon icon={faBuilding} aria-hidden="true" />}
        />
        <SummaryCard
          label="Viewing requests"
          value={viewingRequestsCount}
          note="Requests for your properties"
          icon={<FontAwesomeIcon icon={faCalendarDays} aria-hidden="true" />}
        />
        <SummaryCard
          label="Applications"
          value={applicationsCount}
          note="Applications waiting for your review"
          icon={<FontAwesomeIcon icon={faFileLines} aria-hidden="true" />}
        />
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onAddProperty}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white hover:bg-emerald-700"
        >
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
          Add a property
        </button>

        <button
          type="button"
          onClick={onReviewApplications}
          className="rounded-xl border border-emerald-800 px-5 py-3 font-bold text-emerald-900 hover:bg-emerald-50"
        >
          Review applications
        </button>

        <button
          type="button"
          onClick={onReviewViewings}
          className="rounded-xl border border-emerald-800 px-5 py-3 font-bold text-emerald-900 hover:bg-emerald-50"
        >
          Review viewing requests
        </button>
      </div>

      <MyListingsPage
        homes={myListings}
        onView={onView}
        onEdit={onEdit}
        onDelete={onDelete}
      />

      <section>
        <div className="mb-5">
          <p className="text-sm font-bold uppercase tracking-wider text-emerald-800">
            Explore StayFinder
          </p>
          <h2 className="mt-1 text-2xl font-black text-stone-900">
            Homes from other listers
          </h2>
          <p className="mt-2 text-stone-600">
            Browse other available properties and save homes you like.
          </p>
        </div>

        {otherHomes.length ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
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
          <p className="rounded-2xl bg-white p-6 text-stone-600">
            No other listings are available yet.
          </p>
        )}
      </section>
    </div>
  )
}