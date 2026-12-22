import { useLayoutEffect, useRef, useState } from "react"
import { signOut as firebaseSignOut } from "firebase/auth"
import { useNavigate } from "react-router-dom"
import { auth } from "../../firebase/config"
import DashboardSidebar from "../../components/layout/DashboardSidebar"
import TopBar from "../../components/layout/TopBar"
import FindHome from "./FindHome"
import ListingForm from "../listings/ListingForm"
import AgentDashboard from "./AgentDashboard"
import SeekerDashboard from "./SeekerDashboard"
import { useTheme } from "../../context/ThemeContext"
import {
  AgentRequests,
  PropertyDetails,
  SavedHomesPage,
} from "./DashboardPages"
import { MyListingsPage } from "./ListingManagement"
import MessagesPage from "../messaging/pages/MessagesPage"
import useDashboardController from "./useDashboardController"

function readSession() {
  try {
    return JSON.parse(localStorage.getItem("stayfinderSession") || "null")
  } catch {
    return null
  }
}

function ProfilePage({ session, displayName, role }) {
  const accountType =
    role === "agent" ? "Landlord / Agent" : "Home seeker"

  return (
    <section className="mx-auto max-w-3xl">
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">
        Your account
      </p>
      <h1 className="mt-2 text-3xl font-black text-stone-900">Profile</h1>
      <p className="mt-2 text-stone-600">
        Review the account details associated with your StayFinder account.
      </p>

      <div className="mt-7 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="bg-emerald-950 px-6 py-8 text-white sm:px-8">
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-emerald-700 text-2xl font-black uppercase">
              {displayName?.charAt(0) || "S"}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-emerald-200">
                StayFinder profile
              </p>
              <h2 className="mt-1 truncate text-2xl font-black">
                {displayName}
              </h2>
            </div>
          </div>
        </div>

        <dl className="divide-y divide-stone-100 p-6 sm:p-8">
          <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
            <dt className="text-sm font-semibold text-stone-500">Full name</dt>
            <dd className="font-semibold text-stone-900">
              {session?.name || displayName}
            </dd>
          </div>

          <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
            <dt className="text-sm font-semibold text-stone-500">
              Email address
            </dt>
            <dd className="break-all font-semibold text-stone-900">
              {session?.email || "No email provided"}
            </dd>
          </div>

          <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
            <dt className="text-sm font-semibold text-stone-500">
              Account type
            </dt>
            <dd className="font-semibold text-stone-900">{accountType}</dd>
          </div>

          <div className="grid gap-1 py-4 sm:grid-cols-[160px_1fr] sm:gap-4">
            <dt className="text-sm font-semibold text-stone-500">
              Profile storage
            </dt>
            <dd className="font-semibold text-stone-900">
              Firebase Authentication and Firestore
            </dd>
          </div>
        </dl>

        <p className="mx-6 mb-6 rounded-2xl bg-emerald-50 p-4 text-sm leading-6 text-emerald-950 sm:mx-8 sm:mb-8">
          Your account sign-in uses Firebase Authentication, and your profile
          details are saved in Firestore.
        </p>
      </div>
    </section>
  )
}

function RequestHistoryPage({
  title,
  items,
  emptyMessage,
  getDetails,
  onDelete,
}) {
  return (
    <section>
      <h1 className="text-3xl font-black text-stone-900">{title}</h1>

      <div className="mt-6 space-y-3">
        {items.length ? (
          items.map((item) => (
            <article
              key={item.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm"
            >
              <div>
                <h2 className="font-bold text-stone-900">
                  {item.propertyTitle}
                </h2>
                <p className="mt-1 text-sm text-stone-600">
                  {getDetails(item)}
                </p>
                <p className="mt-2 text-sm font-semibold text-emerald-800">
                  Status: {item.status}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "Delete this request? This cannot be undone.",
                    )
                  ) {
                    onDelete?.(item.id)
                  }
                }}
                aria-label={`Delete request for ${item.propertyTitle}`}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Delete
              </button>
            </article>
          ))
        ) : (
          <p className="rounded-2xl bg-white p-6 text-stone-600">
            {emptyMessage}
          </p>
        )}
      </div>
    </section>
  )
}

export default function DashboardHome() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [session] = useState(readSession)

  const isAgent = ["agent", "landlord", "lister"].includes(
    session?.role?.toLowerCase(),
  )
  const role = isAgent ? "agent" : "seeker"
  const dashboard = useDashboardController(session)

  const {
    userEmail,
    displayName,
    allHomes,
    featuredHomes,
    myListings,
    otherHomes,
    myViewings,
    myApplications,
    myViewingRequests,
    myApplicationRequests,
    savedIds,
    conversations,
    toggleSavedHome,
    publishListing,
    editListing,
    deleteListing,
    saveViewing,
    submitApplication,
    updateApplicationStatus,
    updateViewingStatus,
    deleteViewingRequest,
    deleteRentalApplication,
    openSeekerConversation,
    openAgentRequestConversation,
    sendConversationMessage,
  } = dashboard

  const [activePage, setActivePage] = useState("Home")
  const [search, setSearch] = useState("")
  const [selectedHome, setSelectedHome] = useState(null)

  // Keep a separate scroll position for each dashboard section.
  const scrollPositionsRef = useRef({ Home: 0 })
  const activeScrollKeyRef = useRef("Home")
  const pendingScrollRef = useRef(null)
  const previousPageRef = useRef("Home")

  function getScrollKey(page, home = selectedHome) {
    if (page === "Property details" && home) {
      return `Property details:${home.id}`
    }

    return page
  }

  useLayoutEffect(() => {
    const handleScroll = () => {
      const key = activeScrollKeyRef.current
      scrollPositionsRef.current[key] = window.scrollY
    }

    window.addEventListener("scroll", handleScroll, { passive: true })

    return () => {
      window.removeEventListener("scroll", handleScroll)
    }
  }, [])

  useLayoutEffect(() => {
    const scrollKey = getScrollKey(activePage)
    const pending = pendingScrollRef.current

    const top =
      pending?.key === scrollKey
        ? pending.top
        : (scrollPositionsRef.current[scrollKey] ?? 0)

    window.scrollTo({ top, left: 0, behavior: "instant" })
    scrollPositionsRef.current[scrollKey] = top
    activeScrollKeyRef.current = scrollKey

    if (pending?.key === scrollKey) {
      pendingScrollRef.current = null
    }
  }, [activePage, selectedHome?.id])

  function goToPage(page, { restore = true, scrollKey } = {}) {
    const currentKey = activeScrollKeyRef.current
    scrollPositionsRef.current[currentKey] = window.scrollY

    const nextKey = scrollKey || getScrollKey(page)
    const savedPosition = scrollPositionsRef.current[nextKey]
    const nextTop =
      restore && typeof savedPosition === "number" ? savedPosition : 0

    pendingScrollRef.current = { key: nextKey, top: nextTop }
    activeScrollKeyRef.current = nextKey
    setActivePage(page)
  }

  async function signOut() {
    try {
      await firebaseSignOut(auth)
    } catch (error) {
      console.error("Firebase sign-out failed:", error)
    } finally {
      localStorage.removeItem("stayfinderSession")
      navigate("/", { replace: true })
    }
  }

  function navigateToPage(page) {
    setSelectedHome(null)
    goToPage(page)
  }

  function openProperty(home) {
    previousPageRef.current = activePage
    setSelectedHome(home)

    goToPage("Property details", {
      scrollKey: `Property details:${home.id}`,
    })
  }

  function returnFromProperty() {
    const previousPage =
      previousPageRef.current || (isAgent ? "Home" : "Find a home")

    setSelectedHome(null)
    goToPage(previousPage)
  }

  function openFindHomes(event) {
    event.preventDefault()
    goToPage("Find a home")
  }

  async function handleRequestViewing(home, date) {
    const saved = await saveViewing(home, date)

    if (saved) {
      goToPage("Messages")
    }
  }

  async function handleApplication(home, details) {
    const saved = await submitApplication(home, details)

    if (saved) {
      goToPage("Messages")
    }
  }

  async function handleStartConversation(home, message) {
    const conversation = await openSeekerConversation(home, message)

    if (conversation) {
      goToPage("Messages")
    }
  }

  async function handleAgentMessage(request) {
    const conversation = await openAgentRequestConversation(request)

    if (conversation) {
      goToPage("Messages")
    }
  }

  async function handleDeleteListing(id) {
    const deleted = await deleteListing(id)

    if (deleted && String(selectedHome?.id) === String(id)) {
      setSelectedHome(null)
      goToPage("My listings")
    }

    return deleted
  }

  async function handlePublishListing(listing) {
    const savedListing = await publishListing(listing)

    if (!savedListing) {
      return false
    }

    goToPage("My listings")
    return true
  }

  if (!session) {
    navigate("/")
    return null
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <DashboardSidebar
        role={role}
        activePage={activePage}
        onNavigate={navigateToPage}
        theme={theme}
        onToggleTheme={toggleTheme}
        displayName={displayName}
        email={userEmail}
        onSignOut={signOut}
      />

      <main className="min-h-screen min-w-0 md:ml-64">
        <TopBar role={role} onSignOut={signOut} />

        <div className="mx-auto max-w-7xl px-5 py-7 pb-28 md:px-8 md:pb-7">
          {activePage === "Profile" ? (
            <ProfilePage
              session={session}
              displayName={displayName}
              role={role}
            />
          ) : activePage === "Messages" ? (
            <MessagesPage
              conversations={conversations}
              currentEmail={userEmail}
              onSendMessage={sendConversationMessage}
            />
          ) : activePage === "Property details" && selectedHome ? (
            <PropertyDetails
              home={selectedHome}
              onBack={returnFromProperty}
              onRequestViewing={handleRequestViewing}
              onApply={handleApplication}
              onStartConversation={handleStartConversation}
              allowActions={!isAgent}
            />
          ) : isAgent && activePage === "Applications" ? (
            <AgentRequests
              kind="application"
              requests={myApplicationRequests}
              onUpdateStatus={updateApplicationStatus}
              onMessage={handleAgentMessage}
              onDelete={deleteRentalApplication}
            />
          ) : isAgent && activePage === "Viewing requests" ? (
            <AgentRequests
              kind="viewing"
              requests={myViewingRequests}
              onUpdateStatus={updateViewingStatus}
              onMessage={handleAgentMessage}
              onDelete={deleteViewingRequest}
            />
          ) : !isAgent && activePage === "Find a home" ? (
            <FindHome
              homes={allHomes}
              savedIds={savedIds}
              onSave={toggleSavedHome}
              initialSearch={search}
              onView={openProperty}
            />
          ) : !isAgent && activePage === "Saved homes" ? (
            <SavedHomesPage
              homes={allHomes}
              savedIds={savedIds}
              onSave={toggleSavedHome}
              onView={openProperty}
            />
          ) : isAgent && activePage === "Add a property" ? (
            <ListingForm onPublish={handlePublishListing} />
          ) : isAgent && activePage === "My listings" ? (
            <MyListingsPage
              homes={myListings}
              onView={openProperty}
              onEdit={editListing}
              onDelete={handleDeleteListing}
            />
          ) : !isAgent && activePage === "My viewings" ? (
            <RequestHistoryPage
              title="My viewings"
              items={myViewings}
              emptyMessage="You haven’t requested a viewing yet."
              getDetails={(item) => `Preferred date: ${item.date}`}
              onDelete={deleteViewingRequest}
            />
          ) : !isAgent && activePage === "My applications" ? (
            <RequestHistoryPage
              title="My applications"
              items={myApplications}
              emptyMessage="You haven’t applied to rent a home yet."
              getDetails={(item) => `Move-in date: ${item.moveInDate}`}
              onDelete={deleteRentalApplication}
            />
          ) : !isAgent ? (
            <SeekerDashboard
              displayName={displayName}
              search={search}
              onSearchChange={setSearch}
              onSearchSubmit={openFindHomes}
              savedIds={savedIds}
              viewingsCount={myViewings.length}
              applicationsCount={myApplications.length}
              featuredHomes={featuredHomes}
              onSave={toggleSavedHome}
              onView={openProperty}
              onFindHomes={() => goToPage("Find a home")}
            />
          ) : (
            <AgentDashboard
              displayName={displayName}
              myListings={myListings}
              otherHomes={otherHomes}
              savedIds={savedIds}
              viewingRequestsCount={myViewingRequests.length}
              applicationsCount={myApplicationRequests.length}
              onAddProperty={() => goToPage("Add a property")}
              onReviewApplications={() => goToPage("Applications")}
              onReviewViewings={() => goToPage("Viewing requests")}
              onView={openProperty}
              onEdit={editListing}
              onDelete={handleDeleteListing}
              onSave={toggleSavedHome}
            />
          )}
        </div>
      </main>
    </div>
  )
}