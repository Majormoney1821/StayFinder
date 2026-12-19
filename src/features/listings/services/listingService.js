import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore"
import { db } from "../../../firebase/config"

const LISTINGS_COLLECTION = "listings"

const editableFields = [
  "title",
  "type",
  "address",
  "area",
  "state",
  "country",
  "location",
  "price",
  "period",
  "bedrooms",
  "bathrooms",
  "images",
  "image",
  "description",
  "amenities",
  "tag",
  "status",
  "listingStatus",
]

function toPlainListing(documentSnapshot) {
  const data = documentSnapshot.data()

  return {
    ...data,
    id: documentSnapshot.id,
    createdAt:
      typeof data.createdAt?.toDate === "function"
        ? data.createdAt.toDate().toISOString()
        : data.createdAt || "",
    updatedAt:
      typeof data.updatedAt?.toDate === "function"
        ? data.updatedAt.toDate().toISOString()
        : data.updatedAt || "",
  }
}

export function subscribeToListings(onListings, onError) {
  const listingsQuery = query(
    collection(db, LISTINGS_COLLECTION),
    orderBy("createdAt", "desc"),
  )

  return onSnapshot(
    listingsQuery,
    (snapshot) => {
      onListings(snapshot.docs.map(toPlainListing))
    },
    (error) => {
      console.error("Could not load Firestore listings:", error)
      onError?.(error)
    },
  )
}

export async function createListing(listing, session) {
  if (!session?.uid) {
    throw new Error(
      "Your account is missing its Firebase user ID. Sign out and sign in again.",
    )
  }

  const listingRef = doc(collection(db, LISTINGS_COLLECTION))
  const images = Array.isArray(listing.images)
    ? [...new Set(listing.images.map((image) => image.trim()).filter(Boolean))]
    : []

  const timestamp = new Date().toISOString()

  const payload = {
    id: listingRef.id,
    title: listing.title?.trim() || "",
    type: listing.type || "Apartment",
    address: listing.address?.trim() || "",
    area: listing.area?.trim() || "",
    state: listing.state || "",
    country: listing.country || "Nigeria",
    location: listing.location || "",
    price: Number(listing.price) || 0,
    period: listing.period || "year",
    bedrooms: Number(listing.bedrooms) || 1,
    bathrooms: Number(listing.bathrooms) || 1,
    images,
    image: images[0] || listing.image || "",
    description: listing.description?.trim() || "",
    amenities: Array.isArray(listing.amenities) ? listing.amenities : [],
    tag: "Available",
    status: "Available",
    listingStatus: "Available",
    ownerId: session.uid,
    ownerEmail: (session.email || "").trim().toLowerCase(),
    ownerName:
      session.name?.trim() ||
      session.email?.split("@")[0] ||
      "StayFinder agent",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  await setDoc(listingRef, payload)

  return {
    ...payload,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export async function updateListing(listingId, updates) {
  if (!listingId) {
    throw new Error("This listing is missing its ID.")
  }

  const safeUpdates = Object.fromEntries(
    Object.entries(updates).filter(([key]) => editableFields.includes(key)),
  )

  if (Array.isArray(safeUpdates.images)) {
    safeUpdates.images = [
      ...new Set(
        safeUpdates.images.map((image) => image.trim()).filter(Boolean),
      ),
    ]
    safeUpdates.image = safeUpdates.images[0] || ""
  }

  if (safeUpdates.price !== undefined) {
    safeUpdates.price = Number(safeUpdates.price)
  }

  if (safeUpdates.bedrooms !== undefined) {
    safeUpdates.bedrooms = Number(safeUpdates.bedrooms)
  }

  if (safeUpdates.bathrooms !== undefined) {
    safeUpdates.bathrooms = Number(safeUpdates.bathrooms)
  }

  await updateDoc(doc(db, LISTINGS_COLLECTION, String(listingId)), {
    ...safeUpdates,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteListing(listingId) {
  if (!listingId) {
    throw new Error("This listing is missing its ID.")
  }

  await deleteDoc(doc(db, LISTINGS_COLLECTION, String(listingId)))
}