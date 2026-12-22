import { useState } from "react"
import { motion } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faLocationDot,
  faBed,
  faBath,
  faHeart,
  faArrowRight,
  faBuilding,
} from "@fortawesome/free-solid-svg-icons"
import { formatPrice } from "../../data/properties"

export default function PropertyCard({
  property,
  role,
  onSave,
  isSaved = false,
  onView,
}) {
  const [failedImage, setFailedImage] = useState("")

  const image = property.image || property.images?.[0] || ""
  const showImage = image && failedImage !== image

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.22 }}
className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-sm transition-shadow hover:shadow-lg"    >
      {/* Property photo */}
      <div className="relative overflow-hidden">
        <button
          type="button"
          onClick={() => onView?.(property)}
          aria-label={`View ${property.title}`}
          className="block w-full overflow-hidden text-left"
        >
          {showImage ? (
            <img
              key={image}
              src={image}
              alt={property.title}
              loading="lazy"
              onError={() => setFailedImage(image)}
              className="h-52 w-full object-cover transition duration-500 hover:scale-105 sm:h-56"
            />
          ) : (
            <div className="grid h-52 w-full place-items-center bg-emerald-50 text-emerald-700 sm:h-56">
              <div className="text-center">
                <FontAwesomeIcon
                  icon={faBuilding}
                  className="text-4xl"
                />
                <p className="mt-2 text-sm">
                  Photo unavailable
                </p>
              </div>
            </div>
          )}
        </button>

        {/* Property type */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 shadow-sm">
          {property.type || "Property"}
        </span>

        {/* Save home for seekers */}
        {role === "seeker" && onSave && (
          <button
            type="button"
            onClick={() => onSave(property.id)}
            aria-label={isSaved ? "Remove saved home" : "Save home"}
            aria-pressed={isSaved}
            className={`absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full bg-white shadow-md transition hover:scale-110 ${
              isSaved
                ? "text-rose-600"
                : "text-stone-500 hover:text-rose-600"
            }`}
          >
            <FontAwesomeIcon icon={faHeart} />
          </button>
        )}
      </div>

      {/* Property information */}
      <div className="flex flex-1 flex-col p-5">
        {/* Price */}
        <p className="text-xl font-extrabold text-emerald-900">
          {formatPrice(property.price)}
          <span className="text-sm font-medium text-stone-500">
            {" "} / {property.period || "year"}
          </span>
        </p>

        {/* Property name */}
        <h3 className="mt-2 text-lg font-bold leading-snug text-stone-950">
          {property.title}
        </h3>

        {/* Location */}
        <p className="mt-2 flex items-start gap-2 text-sm text-stone-600">
          <FontAwesomeIcon
            icon={faLocationDot}
            className="mt-0.5 text-emerald-700"
          />
          <span>{property.location}</span>
        </p>

        {/* Bedrooms and bathrooms */}
        <div className="mt-4 flex flex-wrap items-center gap-5 border-t border-stone-100 pt-4 text-sm text-stone-600">
          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon
              icon={faBed}
              className="text-stone-500"
            />
            {property.bedrooms}{" "}
            {Number(property.bedrooms) === 1 ? "bed" : "beds"}
          </span>

          <span className="inline-flex items-center gap-2">
            <FontAwesomeIcon
              icon={faBath}
              className="text-stone-500"
            />
            {property.bathrooms}{" "}
            {Number(property.bathrooms) === 1 ? "bath" : "baths"}
          </span>
        </div>

        {/* View home */}
        <div className="mt-auto pt-5">
          <button
            type="button"
            onClick={() => onView?.(property)}
            className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            View home
            <FontAwesomeIcon icon={faArrowRight} />
          </button>
        </div>
      </div>
    </motion.article>
  )
}