import { useState } from "react"

const states = [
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
  "Federal Capital Territory (Abuja)",
]

const emptyForm = {
  title: "",
  type: "Apartment",
  address: "",
  area: "",
  state: "Lagos",
  price: "",
  period: "year",
  bedrooms: "1",
  bathrooms: "1",
  images: [""],
  description: "",
}

const inputClass =
  "mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"

export default function ListingForm({ onPublish = async () => false }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validImages = form.images.map((url) => url.trim()).filter(Boolean)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError("")
    setMessage("")
  }

  function updateImage(index, value) {
    setForm((current) => ({
      ...current,
      images: current.images.map((image, imageIndex) =>
        imageIndex === index ? value : image,
      ),
    }))
    setError("")
    setMessage("")
  }

  function addImageField() {
    if (form.images.length >= 6) return

    setForm((current) => ({
      ...current,
      images: [...current.images, ""],
    }))
  }

  function removeImageField(index) {
    setForm((current) => ({
      ...current,
      images: current.images.filter((_, imageIndex) => imageIndex !== index),
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")
    setMessage("")

    const images = [...new Set(validImages)]
    const price = Number(form.price)

    if (
      !form.title.trim() ||
      !form.address.trim() ||
      !form.area.trim() ||
      !form.price ||
      !form.description.trim()
    ) {
      setError(
        "Complete the title, address, area, rent, and description fields.",
      )
      return
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a rent amount greater than zero.")
      return
    }

    if (images.length === 0) {
      setError("Add at least one photo URL for your property.")
      return
    }

    const location = `${form.area.trim()}, ${form.state}, Nigeria`

    const listing = {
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
      images,
      image: images[0],
      description: form.description.trim(),
      amenities: [],
      tag: "Available",
      status: "Available",
      listingStatus: "Available",
    }

    setIsSubmitting(true)

    try {
      const saved = await onPublish(listing)

      if (!saved) {
        setError("The listing was not saved. Please try again.")
        return
      }

      setForm(emptyForm)
      setMessage("Your listing has been saved to My listings.")
    } catch (publishError) {
      console.error("Could not publish the listing:", publishError)
      setError(publishError.message || "The listing could not be saved.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-3xl">
      <div className="mb-6">
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">
          Landlord / agent
        </p>
        <h1 className="mt-2 text-3xl font-black text-stone-900">
          Add a property
        </h1>
        <p className="mt-2 text-stone-600">
          Add the rent period, Nigerian address, and clear photos so seekers can
          understand your listing.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm md:p-8"
      >
        <label className="block text-sm font-semibold text-stone-700">
          Listing title
          <input
            name="title"
            value={form.title}
            onChange={updateField}
            placeholder="e.g. Bright two-bedroom apartment"
            maxLength={80}
            required
            className={inputClass}
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-stone-700">
            Property type
            <select
              name="type"
              value={form.type}
              onChange={updateField}
              className={inputClass}
            >
              <option>Apartment</option>
              <option>House</option>
              <option>Studio</option>
              <option>Townhouse</option>
            </select>
          </label>

          <label className="block text-sm font-semibold text-stone-700">
            State or territory
            <select
              name="state"
              value={form.state}
              onChange={updateField}
              className={inputClass}
            >
              {states.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm font-semibold text-stone-700">
          Full address or estate name
          <input
            name="address"
            value={form.address}
            onChange={updateField}
            placeholder="e.g. 12 Admiralty Way, Lekki Phase 1"
            maxLength={160}
            required
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-semibold text-stone-700">
          Area or city
          <input
            name="area"
            value={form.area}
            onChange={updateField}
            placeholder="e.g. Lekki, Lagos"
            maxLength={100}
            required
            className={inputClass}
          />
          <span className="mt-1 block text-xs font-normal text-stone-500">
            The listing location will show as area, state, Nigeria.
          </span>
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-stone-700">
            Rent amount (NGN ₦)
            <input
              name="price"
              type="number"
              min="1"
              step="1"
              value={form.price}
              onChange={updateField}
              placeholder="e.g. 3200000"
              required
              className={inputClass}
            />
          </label>

          <label className="block text-sm font-semibold text-stone-700">
            Rent period
            <select
              name="period"
              value={form.period}
              onChange={updateField}
              className={inputClass}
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
              className={inputClass}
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
              className={inputClass}
            >
              {[1, 2, 3, 4, 5, 6].map((count) => (
                <option key={count} value={count}>
                  {count}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-stone-700">
            Property photo links
          </legend>
          <p className="text-xs text-stone-500">
            Add up to six direct image links. The first photo is used on the
            listing card; seekers can browse all photos in View home.
          </p>

          {form.images.map((image, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                type="url"
                value={image}
                onChange={(event) => updateImage(index, event.target.value)}
                placeholder={`Photo ${index + 1} URL`}
                required={index === 0}
                className={inputClass}
                aria-label={`Property photo URL ${index + 1}`}
              />

              {form.images.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeImageField(index)}
                  aria-label={`Remove photo ${index + 1}`}
                  className="mt-1 rounded-xl border border-stone-300 px-3 py-3 text-sm font-bold text-stone-600 hover:bg-stone-50"
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          {form.images.length < 6 && (
            <button
              type="button"
              onClick={addImageField}
              className="rounded-xl border border-emerald-800 px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
            >
              + Add another photo link
            </button>
          )}

          {validImages.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {validImages.map((image, index) => (
                <img
                  key={`${image}-${index}`}
                  src={image}
                  alt={`Property preview ${index + 1}`}
                  className="h-32 w-full rounded-xl object-cover"
                />
              ))}
            </div>
          )}
        </fieldset>

        <label className="block text-sm font-semibold text-stone-700">
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={updateField}
            rows={5}
            minLength={20}
            maxLength={1000}
            placeholder="Describe the home, its features, and anything a seeker should know."
            required
            className={inputClass}
          />
          <span className="mt-1 block text-xs font-normal text-stone-500">
            {form.description.length}/1000 characters
          </span>
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {message && (
          <p
            role="status"
            className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Saving listing…" : "Publish listing"}
        </button>
      </form>
    </section>
  )
}