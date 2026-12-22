import { useEffect, useState } from "react"
import PropertyCard from "../../components/property/PropertyCard"
import { formatPrice } from "../../data/properties"

export function SummaryCard({ label, value, note, icon }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-stone-500">{label}</p>
          <p className="mt-1 text-2xl font-black text-stone-900">{value}</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-base text-emerald-800">
          {icon}
        </span>
      </div>
      <p className="mt-2 truncate text-xs text-stone-500">{note}</p>
    </div>
  )
}

export function PropertyDetails({
  home,
  onBack,
  onRequestViewing,
  onApply,
  onStartConversation,
  allowActions = true,
}) {
  const galleryImages =
    Array.isArray(home.images) && home.images.length > 0
      ? home.images.filter(Boolean)
      : home.image
        ? [home.image]
        : []

  const imageSignature = galleryImages.join("|")
  const [activeImage, setActiveImage] = useState(galleryImages[0] || "")
  const [activeImageSize, setActiveImageSize] = useState(null)
  const [viewingDate, setViewingDate] = useState("")
  const [moveInDate, setMoveInDate] = useState("")
  const [applicationMessage, setApplicationMessage] = useState("")
  const [directMessage, setDirectMessage] = useState("")
  const [notice, setNotice] = useState("")

  useEffect(() => {
    setActiveImage(galleryImages[0] || "")
    setActiveImageSize(null)
  }, [home.id, imageSignature])

  const location =
    home.location ||
    [home.area, home.state, home.country].filter(Boolean).join(", ")

  function handleMainImageLoad(event) {
    const image = event.currentTarget

    if (image.naturalWidth > 0 && image.naturalHeight > 0) {
      setActiveImageSize({
        ratio: image.naturalWidth / image.naturalHeight,
      })
    }
  }

  function selectImage(image) {
    setActiveImage(image)
    setActiveImageSize(null)
  }

  function submitViewing(event) {
    event.preventDefault()

    if (!viewingDate) {
      setNotice("Choose a preferred date for your viewing.")
      return
    }

    onRequestViewing?.(home, viewingDate)
    setNotice("Viewing request sent.")
  }

  function submitApplication(event) {
    event.preventDefault()

    if (!moveInDate) {
      setNotice("Choose your preferred move-in date.")
      return
    }

    onApply?.(home, {
      moveInDate,
      message: applicationMessage,
    })

    setNotice("Rental application submitted.")
    setApplicationMessage("")
  }

  function submitDirectMessage(event) {
    event.preventDefault()

    if (!directMessage.trim()) {
      setNotice("Write a message before sending it.")
      return
    }

    onStartConversation?.(home, directMessage.trim())
    setDirectMessage("")
    setNotice("Your message was sent to the lister.")
  }

  const imageAspectRatio = activeImageSize
    ? Math.min(Math.max(activeImageSize.ratio, 0.8), 1.8)
    : 1.5

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="font-semibold text-emerald-800 hover:text-emerald-600"
      >
        ← Back
      </button>

      <section className="overflow-hidden rounded-3xl border border-stone-200 bg-white">
        {activeImage ? (
          <div className="flex w-full items-center justify-center bg-stone-100 p-3 sm:p-5">
            <div
              className="flex w-full max-w-5xl items-center justify-center overflow-hidden rounded-xl"
              style={{
                aspectRatio: imageAspectRatio,
                maxHeight: "min(70vh, 620px)",
              }}
            >
              <img
                key={activeImage}
                src={activeImage}
                alt={home.title}
                onLoad={handleMainImageLoad}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        ) : (
          <div className="grid h-64 place-items-center bg-emerald-50 font-semibold text-emerald-800 sm:h-80 md:h-[420px]">
            No property photos added
          </div>
        )}

        {galleryImages.length > 1 && (
          <div className="border-b border-stone-200 bg-white p-4">
            <p className="mb-3 text-sm font-semibold text-stone-600">
              Photos of this home ({galleryImages.length})
            </p>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {galleryImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => selectImage(image)}
                  aria-label={`Show property photo ${index + 1}`}
                  aria-pressed={activeImage === image}
                  className={`shrink-0 overflow-hidden rounded-xl border-2 ${
                    activeImage === image
                      ? "border-emerald-700"
                      : "border-transparent"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${home.title}, photo ${index + 1}`}
                    className="h-20 w-28 object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-8 p-6 md:grid-cols-[1fr_320px] md:p-9">
          <div>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-800">
              {home.tag || "Available"}
            </span>

            <h1 className="mt-4 text-3xl font-black text-stone-900">
              {home.title}
            </h1>
            <p className="mt-2 text-stone-600">{location}</p>

            {home.address && (
              <p className="mt-2 text-sm text-stone-500">
                Address: {home.address}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {[
                home.type,
                home.bedrooms != null ? `${home.bedrooms} bedrooms` : "",
                home.bathrooms != null ? `${home.bathrooms} bathrooms` : "",
              ]
                .filter(Boolean)
                .map((item) => (
                  <span
                    key={item}
                    className="rounded-xl bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-700"
                  >
                    {item}
                  </span>
                ))}
            </div>

            <h2 className="mt-8 text-xl font-extrabold text-stone-900">
              About this home
            </h2>
            <p className="mt-2 leading-7 text-stone-600">
              {home.description ||
                `Explore this ${home.type?.toLowerCase() || "property"} in ${location}. Contact the listing agent to learn more.`}
            </p>

            {home.amenities?.length > 0 && (
              <>
                <h2 className="mt-8 text-xl font-extrabold text-stone-900">
                  Amenities
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {home.amenities.map((amenity) => (
                    <span
                      key={amenity}
                      className="rounded-full bg-emerald-50 px-3 py-2 text-sm text-emerald-900"
                    >
                      {amenity}
                    </span>
                  ))}
                </div>
              </>
            )}

            {home.ownerName && (
              <div className="mt-8 rounded-2xl bg-stone-50 p-5">
                <p className="text-sm font-semibold text-stone-500">
                  Listed by
                </p>
                <p className="mt-1 font-bold text-stone-900">
                  {home.ownerName}
                </p>
              </div>
            )}
          </div>

          <aside className="h-fit space-y-5 rounded-2xl bg-stone-50 p-5">
            <div>
              <p className="text-2xl font-black text-emerald-900">
                {formatPrice(home.price)}
                <span className="text-sm font-medium text-stone-500">
                  {" "}
                  / {home.period || "year"}
                </span>
              </p>
              <p className="mt-1 text-sm text-stone-500">
                Contact the lister to confirm availability.
              </p>
            </div>

            {allowActions ? (
              <>
                <form onSubmit={submitViewing} className="space-y-3">
                  <label className="block text-sm font-semibold text-stone-700">
                    Preferred viewing date
                    <input
                      type="date"
                      value={viewingDate}
                      onChange={(event) => setViewingDate(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-xl border border-emerald-800 px-4 py-3 font-bold text-emerald-800 hover:bg-emerald-50"
                  >
                    Request a viewing
                  </button>
                </form>

                <form
                  onSubmit={submitApplication}
                  className="space-y-3 border-t border-stone-200 pt-5"
                >
                  <label className="block text-sm font-semibold text-stone-700">
                    Preferred move-in date
                    <input
                      type="date"
                      value={moveInDate}
                      onChange={(event) => setMoveInDate(event.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm font-semibold text-stone-700">
                    Message with application
                    <textarea
                      value={applicationMessage}
                      onChange={(event) =>
                        setApplicationMessage(event.target.value)
                      }
                      rows="3"
                      placeholder="Introduce yourself or share details for your application"
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                    />
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-800 px-4 py-3 font-bold text-white hover:bg-emerald-700"
                  >
                    Apply to rent
                  </button>
                </form>

                {home.ownerEmail && (
                  <form
                    onSubmit={submitDirectMessage}
                    className="space-y-3 border-t border-stone-200 pt-5"
                  >
                    <h2 className="font-bold text-stone-900">
                      Message the lister
                    </h2>
                    <label className="block text-sm font-semibold text-stone-700">
                      Your message
                      <textarea
                        value={directMessage}
                        onChange={(event) =>
                          setDirectMessage(event.target.value)
                        }
                        rows="3"
                        maxLength={1000}
                        placeholder="Ask a question about this home"
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2"
                      />
                    </label>
                    <button
                      type="submit"
                      className="w-full rounded-xl border border-emerald-800 px-4 py-3 font-bold text-emerald-800 hover:bg-emerald-50"
                    >
                      Send message
                    </button>
                  </form>
                )}

                {notice && (
                  <p
                    role="status"
                    className="rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-900"
                  >
                    {notice}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-stone-600">
                This is your listing preview.
              </p>
            )}
          </aside>
        </div>
      </section>
    </div>
  )
}

export function SavedHomesPage({ homes, savedIds, onSave, onView }) {
  const savedHomes = homes.filter((home) => savedIds.includes(home.id))

  return (
    <section>
      <h1 className="text-3xl font-black text-stone-900">Saved homes</h1>
      <p className="mt-2 text-stone-600">
        Homes you save with the heart button appear here.
      </p>

      {savedHomes.length ? (
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {savedHomes.map((home) => (
            <PropertyCard
              key={home.id}
              property={home}
              role="seeker"
              onSave={onSave}
              isSaved
              onView={onView}
            />
          ))}
        </div>
      ) : (
        <div className="mt-7 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <p className="text-4xl text-emerald-700" aria-hidden="true">
            ♡
          </p>
          <h2 className="mt-3 text-xl font-bold text-stone-800">
            No saved homes yet
          </h2>
          <p className="mt-2 text-stone-500">
            Select the heart on a listing to save a home here.
          </p>
        </div>
      )}
    </section>
  )
}

export function AgentRequests({
  kind,
  requests = [],
  onUpdateStatus,
  onMessage,
  onDelete,
}) {
  const isApplication = kind === "application"
  const heading = isApplication ? "Applications" : "Viewing requests"

  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">
        Landlord / agent workspace
      </p>
      <h1 className="mt-2 text-3xl font-black text-stone-900">{heading}</h1>
      <p className="mt-2 text-stone-600">
        Review requests and message seekers.
      </p>

      {requests.length > 0 ? (
        <div className="mt-6 space-y-4">
          {requests.map((request) => (
            <article
              key={request.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">
                    {request.propertyTitle}
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Seeker: {request.seekerName || "StayFinder seeker"}
                    {request.seekerEmail ? ` · ${request.seekerEmail}` : ""}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                  {request.status || "Requested"}
                </span>
              </div>

              {isApplication ? (
                <div className="mt-4 space-y-1 text-sm text-stone-600">
                  <p>
                    Preferred move-in: {request.moveInDate || "Not provided"}
                  </p>
                  {request.message && (
                    <p>Application message: {request.message}</p>
                  )}
                </div>
              ) : (
                <p className="mt-4 text-sm text-stone-600">
                  Requested viewing date: {request.date || "Not provided"}
                </p>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onMessage?.(request)}
                  className="rounded-xl border border-emerald-800 px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
                >
                  Message seeker
                </button>

                {request.status !== "Approved" &&
                  request.status !== "Declined" &&
                  request.status !== "Confirmed" && (
                    <>
                      {isApplication && request.status === "Submitted" && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStatus?.(request.id, "Under review")
                          }
                          className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-100"
                        >
                          Mark under review
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStatus?.(
                            request.id,
                            isApplication ? "Approved" : "Confirmed",
                          )
                        }
                        className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                      >
                        {isApplication
                          ? "Approve application"
                          : "Confirm viewing"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStatus?.(request.id, "Declined")
                        }
                        className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-100"
                      >
                        Decline
                      </button>
                    </>
                  )}

                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Delete this request? This cannot be undone.",
                      )
                    ) {
                      onDelete?.(request.id)
                    }
                  }}
                  aria-label={`Delete request for ${request.propertyTitle}`}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-stone-800">
            No {isApplication ? "applications" : "viewing requests"} yet
          </h2>
          <p className="mt-2 text-stone-500">
            Requests for your published listings will appear here.
          </p>
        </div>
      )}
    </section>
  )
}