import { useState } from "react"
import { motion } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faHeart } from "@fortawesome/free-solid-svg-icons"
import { formatPrice } from "../../data/properties"

export default function PropertyCard({
  property,
  role,
  onSave,
  isSaved = false,
  onView,
}) {
  const [imageError, setImageError] = useState(false)

  function openProperty() {
    onView?.(property)
  }

  function handleCardKeyDown(event) {
    // Let the heart and View home controls handle their own keyboard input.
    if (event.target !== event.currentTarget) return

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      openProperty()
    }
  }

  function handleSave(event) {
    event.stopPropagation()
    onSave?.(property.id)
  }

  function handleViewButton(event) {
    event.stopPropagation()
    openProperty()
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22 }}
      onClick={openProperty}
      onKeyDown={handleCardKeyDown}
      tabIndex={0}
      aria-label={`Open details for ${property.title}`}
      className="h-full cursor-pointer overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm outline-none transition focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2"
    >
      <div className="relative overflow-hidden">
        {imageError ? (
          <div className="flex h-72 w-full items-center justify-center bg-emerald-50 text-sm font-semibold text-emerald-800">
            Property photo unavailable
          </div>
        ) : (
          <img
            src={property.image}
            alt={property.title}
            onError={() => setImageError(true)}
            loading="lazy"
            className="h-72 w-full object-cover transition duration-500 hover:scale-105"
          />
        )}

        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-900 shadow">
          {property.tag || "Available"}
        </span>

        {role === "seeker" && (
          <button
            type="button"
            onClick={handleSave}
            aria-label={isSaved ? "Remove saved home" : "Save home"}
            aria-pressed={isSaved}
            className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white text-lg shadow transition hover:scale-110 ${
              isSaved ? "text-rose-600" : "text-stone-700 hover:text-rose-600"
            }`}
          >
            <FontAwesomeIcon icon={faHeart} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex min-h-44 flex-col p-5">
        <p className="text-lg font-extrabold text-emerald-900">
          {formatPrice(property.price)}
          <span className="text-sm font-medium text-stone-500">
            {" "}
            / {property.period || "month"}
          </span>
        </p>

        <h2 className="mt-2 text-lg font-bold text-stone-800">
          {property.title}
        </h2>

        <p className="mt-1 text-sm text-stone-500">{property.location}</p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-stone-100 pt-4 text-sm text-stone-600">
          <span>{property.bedrooms} bedrooms</span>
          <span>{property.bathrooms} bathrooms</span>

          <button
            type="button"
            onClick={handleViewButton}
            className="shrink-0 font-bold text-emerald-800 hover:text-emerald-600"
          >
            View home
          </button>
        </div>
      </div>
    </motion.article>
  )
}