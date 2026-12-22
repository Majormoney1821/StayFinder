import { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faPen,
  faTrash,
  faXmark,
  faPlus,
} from "@fortawesome/free-solid-svg-icons"

import PropertyCard from "../../components/property/PropertyCard"

const fieldClass =
  "mt-1 w-full min-w-0 rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"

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

  const parts = (home.location || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)

  return {
    address: "",
    area: parts[0] || "",
    state:
      parts[1]?.toLowerCase() === "nigeria"
        ? ""
        : parts[1] || "",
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

  const [images, setImages] = useState(() => getInitialImages(home))
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)

  function updateField(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function updateImage(index, value) {
    setImages((current) =>
      current.map((image, imageIndex) =>
        imageIndex === index ? value : image,
      ),
    )
  }

  function addImageField() {
    setImages((current) =>
      current.length < 6 ? [...current, ""] : current,
    )
  }

  function removeImageField(index) {
    setImages((current) => {
      const nextImages = current.filter(
        (_, imageIndex) => imageIndex !== index,
      )

      return nextImages.length ? nextImages : [""]
    })
  }

  async function submitEdit(event) {
    event.preventDefault()

    if (saving) return

    setError("")

    const validImages = [
      ...new Set(
        images.map((image) => image.trim()).filter(Boolean),
      ),
    ]

    if (
      !form.title.trim() ||
      !form.address.trim() ||
      !form.area.trim() ||
      !form.state ||
      !form.price ||
      !validImages.length ||
      !form.description.trim()
    ) {
      setError(
        "Complete the title, address, rent, photo URL and description.",
      )
      return
    }

    const invalidImage = validImages.some((image) => {
      try {
        const url = new URL(image)
        return !["http:", "https:"].includes(url.protocol)
      } catch {
        return true
      }
    })

    if (invalidImage) {
      setError("Enter valid HTTP or HTTPS photo links.")
      return
    }

    const price = Number(form.price)

    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a rent amount greater than zero.")
      return
    }

    const updates = {
      title: form.title.trim(),
      type: form.type,
      address: form.address.trim(),
      area: form.area.trim(),
      state: form.state,
      country: "Nigeria",
      location: `${form.area.trim()}, ${form.state}, Nigeria`,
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
    }

    try {
      setSaving(true)
      await onSave(home.id, updates)
    } catch (saveError) {
      setError(saveError.message || "Could not save your changes.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/70 p-3 sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-listing-title"
        className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl md:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="edit-listing-title"
              className="text-2xl font-black text-stone-900"
            >
              Edit listing
            </h2>

            <p className="mt-1 text-sm text-stone-600">
              Update your property details.
            </p>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            aria-label="Close edit form"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-stone-100 text-stone-700 hover:bg-stone-200"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>

        <form onSubmit={submitEdit} className="mt-6 space-y-5">
          <label className="block text-sm font-semibold text-stone-700">
            Listing title

            <input
              name="title"
              value={form.title}
              onChange={updateField}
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
                {[
                  ...new Set([
                    "Apartment",
                    "House",
                    "Studio",
                    "Townhouse",
                    form.type,
                  ]),
                ].map((type) => (
                  <option key={type}>{type}</option>
                ))}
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
                className={`${fieldClass} bg-stone-100`}
              />
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Rent amount (₦)

              <input
                name="price"
                type="number"
                min="1"
                step="any"
                value={form.price}
                onChange={updateField}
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
                {[...new Set([1, 2, 3, 4, 5, 6, Number(form.bedrooms)])]
                  .sort((a, b) => a - b)
                  .map((count) => (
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
                {[...new Set([1, 2, 3, 4, 5, 6, Number(form.bathrooms)])]
                  .sort((a, b) => a - b)
                  .map((count) => (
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
                  Add up to six photos. The first appears on the card.
                </p>
              </div>

              <button
                type="button"
                onClick={addImageField}
                disabled={images.length >= 6}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-700 px-3 py-2 text-sm font-bold text-emerald-800 disabled:opacity-50"
              >
                <FontAwesomeIcon icon={faPlus} />
                Add photo
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {images.map((image, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="url"
                    value={image}
                    onChange={(event) =>
                      updateImage(index, event.target.value)
                    }
                    aria-label={`Photo URL ${index + 1}`}
                    placeholder="https://example.com/photo.jpg"
                    className={fieldClass}
                  />

                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeImageField(index)}
                      aria-label={`Remove photo ${index + 1}`}
                      className="mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-red-200 text-red-700 hover:bg-red-50"
                    >
                      <FontAwesomeIcon icon={faXmark} />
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
              disabled={saving}
              className="rounded-xl border border-stone-300 px-5 py-3 font-bold text-stone-700 hover:bg-stone-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}

export function MyListingsPage({
  homes = [],
  onView,
  onEdit,
  onDelete,
  title = "My listings",
  description = "Manage your published properties.",
}) {
  const [editingHome, setEditingHome] = useState(null)
  const [deleteError, setDeleteError] = useState("")
  const [deletingId, setDeletingId] = useState(null)

  async function handleDelete(home) {
    if (!onDelete || deletingId !== null) return

    const confirmed = window.confirm(
      `Delete "${home.title}"? This removes it from your listings and seeker search.`,
    )

    if (!confirmed) return

    setDeleteError("")

    try {
      setDeletingId(home.id)
      await onDelete(home.id)
    } catch (error) {
      setDeleteError(error.message || "Could not delete this listing.")
    } finally {
      setDeletingId(null)
    }
  }

  async function handleSave(id, updates) {
    if (!onEdit) {
      throw new Error("Editing is unavailable.")
    }

    await onEdit(id, updates)
    setEditingHome(null)
  }

  return (
    <section className="min-w-0">
      <h2 className="text-2xl font-black text-stone-900">
        {title}
      </h2>

      <p className="mt-2 text-sm text-stone-600">
        {description}
      </p>

      {deleteError && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {deleteError}
        </p>
      )}

      {homes.length > 0 ? (
        <div className="mt-5 grid min-w-0 grid-cols-1 items-start gap-6 md:grid-cols-2 2xl:grid-cols-3">
          {homes.map((home) => (
            <div
              key={home.id}
              className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              <div className="flex items-center justify-end gap-2 border-b border-stone-100 bg-stone-50 px-3 py-2">
                <button
                  type="button"
                  onClick={() => setEditingHome(home)}
                  aria-label={`Edit ${home.title}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-emerald-700 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
                >
                  <FontAwesomeIcon icon={faPen} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(home)}
                  disabled={deletingId !== null}
                  aria-label={`Delete ${home.title}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <FontAwesomeIcon icon={faTrash} />
                  {deletingId === home.id ? "Deleting..." : "Delete"}
                </button>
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
        <div className="mt-5 rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center">
          <h3 className="text-lg font-bold text-stone-800">
            No listings yet
          </h3>

          <p className="mt-2 text-sm text-stone-500">
            Add a property to publish your first listing.
          </p>
        </div>
      )}

      {editingHome && (
        <EditListingForm
          key={editingHome.id}
          home={editingHome}
          onCancel={() => setEditingHome(null)}
          onSave={handleSave}
        />
      )}
    </section>
  )
}