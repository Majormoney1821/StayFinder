import { useState } from "react"
import PropertyCard from "../../components/property/PropertyCard"

const fieldClass =
  "mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"

const nigerianStates = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "Federal Capital Territory",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
]

function getInitialImages(home) {
  if (Array.isArray(home.images) && home.images.length > 0) {
    return home.images.slice(0, 6)
  }

  return home.image ? [home.image] : [""]
}

function getInitialAddress(home) {
  if (home.address || home.area || home.state) {
    return {
      address: home.address || "",
      area: home.area || "",
      state: home.state || "",
    }
  }

  // For older listings, try to read area and state from the existing location.
  const parts = (home.location || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)

  return {
    address: "",
    area: parts[0] || "",
    state: parts[1]?.toLowerCase() === "nigeria" ? "" : parts[1] || "",
  }
}

function EditListingForm({ home, onCancel, onSave }) {
  const initialAddress = getInitialAddress(home)

  const [form, setForm] = useState({
    title: home.title || "",
    type: home.type || "Apartment",
    address: initialAddress.address,
    area: initialAddress.area,
    state: initialAddress.state,
    price: String(home.price ?? ""),
    period: home.period === "month" ? "month" : "year",
    bedrooms: String(home.bedrooms ?? 1),
    bathrooms: String(home.bathrooms ?? 1),
    description: home.description || "",
  })
  const [images, setImages] = useState(getInitialImages(home))
  const [error, setError] = useState("")

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function updateImage(index, value) {
    setImages((current) =>
      current.map((image, imageIndex) =>
        imageIndex === index ? value : image,
      ),
    )
  }

  function addImageField() {
    if (images.length < 6) {
      setImages((current) => [...current, ""])
    }
  }

  function removeImageField(index) {
    setImages((current) => {
      const nextImages = current.filter(
        (_, imageIndex) => imageIndex !== index,
      )
      return nextImages.length ? nextImages : [""]
    })
  }

  function submitEdit(event) {
    event.preventDefault()
    setError("")

    const validImages = images.map((image) => image.trim()).filter(Boolean)

    if (
      !form.title.trim() ||
      !form.address.trim() ||
      !form.area.trim() ||
      !form.state ||
      !form.price ||
      validImages.length === 0 ||
      !form.description.trim()
    ) {
      setError(
        "Complete the title, Nigerian address, rent, at least one photo URL, and description.",
      )
      return
    }

    const invalidImage = validImages.find((image) => {
      try {
        const url = new URL(image)
        return !["http:", "https:"].includes(url.protocol)
      } catch {
        return true
      }
    })

    if (invalidImage) {
      setError("Each photo must use a valid https:// or http:// image URL.")
      return
    }

    const price = Number(form.price)

    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a rent amount greater than zero.")
      return
    }

    const location = `${form.area.trim()}, ${form.state}, Nigeria`

    onSave(home.id, {
      title: form.title.trim(),
      type: form.type,
      address: form.address.trim(),
      area: form.area.trim(),
      state: form.state,
      country: "Nigeria",
      location,
      price,
      period: form.period,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      image: validImages[0],
      images: validImages,
      description: form.description.trim(),
      tag: home.tag || "Available",
      status: home.status || "Available",
      listingStatus: home.listingStatus || "Available",
    })
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/70 p-3 backdrop-blur-sm sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-listing-title"
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl md:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">
              Landlord / agent
            </p>
            <h2
              id="edit-listing-title"
              className="mt-2 text-2xl font-black text-stone-900"
            >
              Edit listing
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Update the property details seekers see.
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Close edit form"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-stone-100 text-2xl text-stone-700 hover:bg-stone-200"
          >
            ×
          </button>
        </div>

        <form onSubmit={submitEdit} className="mt-6 space-y-5">
          <label className="block text-sm font-semibold text-stone-700">
            Listing title
            <input
              name="title"
              value={form.title}
              onChange={updateField}
              placeholder="e.g. Bright two-bedroom apartment"
              maxLength={80}
              required
              className={fieldClass}
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block text-sm font-semibold text-stone-700">
              Property type
              <select
                name="type"
                value={form.type}
                onChange={updateField}
                className={fieldClass}
              >
                <option>Apartment</option>
                <option>House</option>
                <option>Studio</option>
                <option>Townhouse</option>
              </select>
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Street address
              <input
                name="address"
                value={form.address}
                onChange={updateField}
                placeholder="e.g. 12 Admiralty Way"
                required
                className={fieldClass}
              />
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Area or city
              <input
                name="area"
                value={form.area}
                onChange={updateField}
                placeholder="e.g. Lekki Phase 1"
                required
                className={fieldClass}
              />
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              State
              <select
                name="state"
                value={form.state}
                onChange={updateField}
                required
                className={fieldClass}
              >
                <option value="">Select a state</option>
                {nigerianStates.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Country
              <input
                value="Nigeria"
                readOnly
                className={`${fieldClass} cursor-not-allowed bg-stone-100`}
              />
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Rent amount (NGN ₦)
              <input
                name="price"
                type="number"
                min="1"
                step="1000"
                value={form.price}
                onChange={updateField}
                placeholder="e.g. 3200000"
                required
                className={fieldClass}
              />
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Rent payment period
              <select
                name="period"
                value={form.period}
                onChange={updateField}
                className={fieldClass}
              >
                <option value="month">Per month</option>
                <option value="year">Per year</option>
              </select>
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Bedrooms
              <select
                name="bedrooms"
                value={form.bedrooms}
                onChange={updateField}
                className={fieldClass}
              >
                {[1, 2, 3, 4, 5, 6].map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Bathrooms
              <select
                name="bathrooms"
                value={form.bathrooms}
                onChange={updateField}
                className={fieldClass}
              >
                {[1, 2, 3, 4, 5, 6].map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-stone-800">
                  Property photo URLs
                </h3>
                <p className="mt-1 text-xs text-stone-500">
                  Add up to six direct image links. The first photo is used on
                  the listing card.
                </p>
              </div>

              <button
                type="button"
                onClick={addImageField}
                disabled={images.length >= 6}
                className="shrink-0 rounded-xl border border-emerald-800 px-3 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add photo
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {images.map((image, index) => (
                <div key={index} className="flex items-center gap-2">
                  <label className="sr-only" htmlFor={`edit-image-${index}`}>
                    Photo URL {index + 1}
                  </label>
                  <input
                    id={`edit-image-${index}`}
                    type="url"
                    value={image}
                    onChange={(event) => updateImage(index, event.target.value)}
                    placeholder="https://example.com/property-photo.jpg"
                    className={fieldClass}
                  />
                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeImageField(index)}
                      aria-label={`Remove photo ${index + 1}`}
                      className="mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-red-200 text-xl text-red-700 hover:bg-red-50"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <label className="block text-sm font-semibold text-stone-700">
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              rows={5}
              minLength={20}
              maxLength={1000}
              placeholder="Describe the home and nearby amenities."
              required
              className={fieldClass}
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-stone-300 px-5 py-3 font-bold text-stone-700 hover:bg-stone-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white hover:bg-emerald-700"
            >
              Save changes
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export function MyListingsPage({ homes = [], onView, onEdit, onDelete }) {
  const [editingHome, setEditingHome] = useState(null)

  function handleDelete(home) {
    const confirmed = window.confirm(
      `Delete "${home.title}"? This will remove it from your listings and seeker search.`,
    )

    if (confirmed) {
      onDelete?.(home.id)
    }
  }

  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">
        Landlord / agent workspace
      </p>
      <h1 className="mt-2 text-3xl font-black text-stone-900">My listings</h1>
      <p className="mt-2 text-stone-600">
        Edit or delete your properties. Your published listings also appear in
        seeker search.
      </p>

      {homes.length > 0 ? (
        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {homes.map((home) => (
            <div
              key={home.id}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              <div className="flex items-center justify-end gap-2 border-b border-stone-100 bg-stone-50 px-3 py-2">
                <button
                  type="button"
                  onClick={() => setEditingHome(home)}
                  aria-label={`Edit ${home.title}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-800 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-1"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4"
                  >
                    <path
                      d="M11.7 4.1 15.9 8.3M4 16l3.2-.7L15.7 6.8a1.8 1.8 0 0 0-2.5-2.5L4.7 12.8 4 16Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(home)}
                  aria-label={`Delete ${home.title}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4"
                  >
                    <path
                      d="M4.5 6h11M8 6V4.5h4V6m2.5 0-.6 9.5h-7.8L5.5 6m3 3v3.5m3-3v3.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Delete
                </button>
              </div>

              <PropertyCard property={home} role="agent" onView={onView} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-7 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-stone-800">No listings yet</h2>
          <p className="mt-2 text-stone-500">
            Choose “Add a property” to publish your first home.
          </p>
        </div>
      )}

      {editingHome && (
        <EditListingForm
          key={editingHome.id}
          home={editingHome}
          onCancel={() => setEditingHome(null)}
          onSave={(id, updates) => {
            onEdit?.(id, updates)
            setEditingHome(null)
          }}
        />
      )}
    </section>
  )
}