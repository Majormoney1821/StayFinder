import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore"
import { db } from "../../../firebase/config"

const allowedCollections = ["viewings", "applications"]

function normalizeEmail(email) {
  return (email || "").trim().toLowerCase()
}

function toPlainRequest(documentSnapshot) {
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

function ensureCollectionName(collectionName) {
  if (!allowedCollections.includes(collectionName)) {
    throw new Error("Unknown request type.")
  }
}

function ensureRequestParticipants(home, session) {
  if (!session?.uid) {
    throw new Error(
      "Your account is missing its Firebase user ID. Sign in again.",
    )
  }

  if (!home?.ownerId || !home?.ownerEmail) {
    throw new Error(
      "This home does not have a linked StayFinder agent account yet.",
    )
  }

  if (home.ownerId === session.uid) {
    throw new Error("You cannot send a request for your own listing.")
  }
}

export function subscribeToMyRequests(
  collectionName,
  userId,
  onRequests,
  onError,
) {
  ensureCollectionName(collectionName)

  if (!userId) {
    onRequests([])
    return () => {}
  }

  let ownerRequests = []
  let seekerRequests = []

  function publishCombinedRequests() {
    const requestsById = new Map()

    for (const request of [...ownerRequests, ...seekerRequests]) {
      requestsById.set(request.id, request)
    }

    const combined = [...requestsById.values()].sort((first, second) =>
      String(second.createdAt).localeCompare(String(first.createdAt)),
    )

    onRequests(combined)
  }

  const requestsRef = collection(db, collectionName)

  const unsubscribeOwner = onSnapshot(
    query(requestsRef, where("ownerId", "==", userId)),
    (snapshot) => {
      ownerRequests = snapshot.docs.map(toPlainRequest)
      publishCombinedRequests()
    },
    (error) => {
      console.error(`Could not load ${collectionName} as listing owner:`, error)
      onError?.(error)
    },
  )

  const unsubscribeSeeker = onSnapshot(
    query(requestsRef, where("seekerId", "==", userId)),
    (snapshot) => {
      seekerRequests = snapshot.docs.map(toPlainRequest)
      publishCombinedRequests()
    },
    (error) => {
      console.error(`Could not load ${collectionName} as seeker:`, error)
      onError?.(error)
    },
  )

  return () => {
    unsubscribeOwner()
    unsubscribeSeeker()
  }
}

export async function createViewingRequest(home, date, session) {
  ensureRequestParticipants(home, session)

  const requestRef = doc(collection(db, "viewings"))

  const requestData = {
    id: requestRef.id,
    propertyId: String(home.id),
    propertyTitle: home.title || "StayFinder property",
    ownerId: home.ownerId,
    ownerEmail: normalizeEmail(home.ownerEmail),
    seekerId: session.uid,
    seekerEmail: normalizeEmail(session.email),
    seekerName:
      session.name?.trim() ||
      session.email?.split("@")[0] ||
      "StayFinder seeker",
    date,
    status: "Requested",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  await setDoc(requestRef, requestData)

  return {
    ...requestData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export async function createRentalApplication(home, details, session) {
  ensureRequestParticipants(home, session)

  const requestRef = doc(collection(db, "applications"))

  const requestData = {
    id: requestRef.id,
    propertyId: String(home.id),
    propertyTitle: home.title || "StayFinder property",
    ownerId: home.ownerId,
    ownerEmail: normalizeEmail(home.ownerEmail),
    seekerId: session.uid,
    seekerEmail: normalizeEmail(session.email),
    seekerName:
      session.name?.trim() ||
      session.email?.split("@")[0] ||
      "StayFinder seeker",
    moveInDate: details?.moveInDate || "",
    message: details?.message?.trim() || "",
    status: "Submitted",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  await setDoc(requestRef, requestData)

  return {
    ...requestData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export async function updateRequestStatus(collectionName, requestId, status) {
  ensureCollectionName(collectionName)

  if (!requestId) {
    throw new Error("This request is missing its ID.")
  }

  await updateDoc(doc(db, collectionName, String(requestId)), {
    status,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteRequest(collectionName, requestId) {
  ensureCollectionName(collectionName)

  if (!requestId) {
    throw new Error("This request is missing its ID.")
  }

  await deleteDoc(doc(db, collectionName, String(requestId)))
}