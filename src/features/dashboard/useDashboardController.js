import { useEffect, useMemo, useState } from "react"
import { properties } from "../../data/properties"
import {
  createListing as createFirestoreListing,
  deleteListing as deleteFirestoreListing,
  subscribeToListings,
  updateListing as updateFirestoreListing,
} from "../listings/services/listingService"
import {
  createRentalApplication,
  createViewingRequest,
  deleteRequest as deleteFirestoreRequest,
  subscribeToMyRequests,
  updateRequestStatus,
} from "../requests/services/requestService"
import {
  addConversationMessage,
  findOrCreateConversation,
  subscribeToConversations,
} from "../messaging/services/firestoreMessagingService"

const agentListingsKey = "stayfinder:agentListings"
const viewingRequestsKey = "stayfinder:viewingRequests"
const applicationsKey = "stayfinder:applications"

const sampleHomes = properties.slice(0, 20)

function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]")
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch (error) {
    console.error(`Could not save ${key}:`, error)
  }
}

function mergeById(...lists) {
  const itemsById = new Map()

  for (const list of lists) {
    for (const item of list) {
      itemsById.set(String(item.id), item)
    }
  }

  return [...itemsById.values()]
}

export function sameEmail(first, second) {
  return (
    (first || "").trim().toLowerCase() ===
    (second || "").trim().toLowerCase()
  )
}

function isOwnedBySession(home, session, userEmail) {
  return (
    (session?.uid && home.ownerId === session.uid) ||
    sameEmail(home.ownerEmail, userEmail)
  )
}

function isRequestParticipant(request, session, userEmail) {
  return (
    (session?.uid &&
      (request.seekerId === session.uid || request.ownerId === session.uid)) ||
    sameEmail(request.seekerEmail, userEmail) ||
    sameEmail(request.ownerEmail, userEmail)
  )
}

export default function useDashboardController(session) {
  const userEmail = session?.email || ""
  const displayName =
    session?.name?.trim() || userEmail.split("@")[0] || "there"

  // Preserve older listings and requests saved in this browser.
  const [legacyAgentListings, setLegacyAgentListings] = useState(() =>
    readList(agentListingsKey),
  )
  const [legacyViewings, setLegacyViewings] = useState(() =>
    readList(viewingRequestsKey),
  )
  const [legacyApplications, setLegacyApplications] = useState(() =>
    readList(applicationsKey),
  )

  const [firestoreListings, setFirestoreListings] = useState([])
  const [firestoreViewings, setFirestoreViewings] = useState([])
  const [firestoreApplications, setFirestoreApplications] = useState([])
  const [conversations, setConversations] = useState([])

  const savedStorageKey = `stayfinder:saved:${userEmail || "demo"}`
  const [savedIds, setSavedIds] = useState(() => readList(savedStorageKey))

  useEffect(() => {
    if (!session?.uid) {
      setFirestoreListings([])
      return undefined
    }

    return subscribeToListings(setFirestoreListings, (error) => {
      console.error("StayFinder could not load property listings:", error)
    })
  }, [session?.uid])

  useEffect(() => {
    if (!session?.uid) {
      setFirestoreViewings([])
      setFirestoreApplications([])
      return undefined
    }

    const unsubscribeViewings = subscribeToMyRequests(
      "viewings",
      session.uid,
      setFirestoreViewings,
      (error) => {
        console.error("StayFinder could not load viewing requests:", error)
      },
    )

    const unsubscribeApplications = subscribeToMyRequests(
      "applications",
      session.uid,
      setFirestoreApplications,
      (error) => {
        console.error("StayFinder could not load applications:", error)
      },
    )

    return () => {
      unsubscribeViewings()
      unsubscribeApplications()
    }
  }, [session?.uid])

  useEffect(() => {
    if (!session?.uid) {
      setConversations([])
      return undefined
    }

    return subscribeToConversations(
      session.uid,
      setConversations,
      (error) => {
        console.error("StayFinder could not load conversations:", error)
      },
    )
  }, [session?.uid])

  const allHomes = useMemo(
    () => mergeById(firestoreListings, legacyAgentListings, sampleHomes),
    [firestoreListings, legacyAgentListings],
  )

  const allViewings = useMemo(
    () => mergeById(firestoreViewings, legacyViewings),
    [firestoreViewings, legacyViewings],
  )

  const allApplications = useMemo(
    () => mergeById(firestoreApplications, legacyApplications),
    [firestoreApplications, legacyApplications],
  )

  const featuredHomes = allHomes.slice(0, 6)

  const myListings = allHomes.filter((home) =>
    isOwnedBySession(home, session, userEmail),
  )

  const otherHomes = allHomes.filter(
    (home) => !isOwnedBySession(home, session, userEmail),
  )

  const myViewings = allViewings.filter(
    (item) =>
      item.seekerId === session?.uid ||
      sameEmail(item.seekerEmail, userEmail),
  )

  const myApplications = allApplications.filter(
    (item) =>
      item.seekerId === session?.uid ||
      sameEmail(item.seekerEmail, userEmail),
  )

  const myViewingRequests = allViewings.filter(
    (item) =>
      item.ownerId === session?.uid ||
      sameEmail(item.ownerEmail, userEmail),
  )

  const myApplicationRequests = allApplications.filter(
    (item) =>
      item.ownerId === session?.uid ||
      sameEmail(item.ownerEmail, userEmail),
  )

  async function openSeekerConversation(home, initialMessage = "") {
    if (!home?.ownerEmail || !home?.ownerId) {
      window.alert(
        "Messaging is available for homes posted by a StayFinder landlord or agent.",
      )
      return null
    }

    if (
      home.ownerId === session?.uid ||
      sameEmail(home.ownerEmail, userEmail)
    ) {
      window.alert("You cannot message yourself about your own listing.")
      return null
    }

    try {
      return await findOrCreateConversation({
        home,
        ownerId: home.ownerId,
        ownerEmail: home.ownerEmail,
        seekerId: session?.uid,
        seekerEmail: userEmail,
        seekerName: displayName,
        initialMessage,
      })
    } catch (error) {
      console.error("Could not open the Firestore conversation:", error)
      window.alert(
        `The conversation could not be opened. ${error.message || "Please try again."}`,
      )
      return null
    }
  }

  async function openAgentRequestConversation(request) {
    if (!request?.ownerId || !request?.seekerId) {
      window.alert(
        "This request does not have the Firebase account details needed to start a conversation.",
      )
      return null
    }

    if (request.ownerId !== session?.uid) {
      window.alert("You can only message seekers about your own listings.")
      return null
    }

    const home =
      allHomes.find(
        (item) => String(item.id) === String(request.propertyId),
      ) || {
        id: request.propertyId,
        title: request.propertyTitle || "StayFinder property",
        image: "",
        images: [],
        ownerId: request.ownerId,
        ownerEmail: request.ownerEmail,
        ownerName: "Property lister",
      }

    try {
      return await findOrCreateConversation({
        home,
        ownerId: request.ownerId,
        ownerEmail: request.ownerEmail,
        seekerId: request.seekerId,
        seekerEmail: request.seekerEmail,
        seekerName: request.seekerName || "StayFinder seeker",
      })
    } catch (error) {
      console.error("Could not open the agent conversation:", error)
      window.alert(
        `The conversation could not be opened. ${error.message || "Please try again."}`,
      )
      return null
    }
  }

  async function sendConversationMessage(conversationId, text) {
    try {
      return await addConversationMessage({
        conversationId,
        senderId: session?.uid,
        senderEmail: userEmail,
        senderName: displayName,
        text,
      })
    } catch (error) {
      console.error("Could not send the Firestore message:", error)
      window.alert(
        `Your message could not be sent. ${error.message || "Please try again."}`,
      )
      return null
    }
  }

  function toggleSavedHome(id) {
    setSavedIds((current) => {
      const alreadySaved = current.some(
        (savedId) => String(savedId) === String(id),
      )

      const next = alreadySaved
        ? current.filter((savedId) => String(savedId) !== String(id))
        : [...current, id]

      saveList(savedStorageKey, next)
      return next
    })
  }

  async function publishListing(listing) {
    try {
      return await createFirestoreListing(listing, session)
    } catch (error) {
      console.error("Could not publish the Firestore listing:", error)
      window.alert(
        `Your listing could not be published. ${error.message || "Please try again."}`,
      )
      return null
    }
  }

  async function editListing(id, updates) {
    const remoteListing = firestoreListings.find(
      (home) => String(home.id) === String(id),
    )

    if (remoteListing) {
      if (remoteListing.ownerId !== session?.uid) {
        window.alert("You can only edit listings posted by your account.")
        return false
      }

      try {
        await updateFirestoreListing(id, updates)
        return true
      } catch (error) {
        console.error("Could not update the Firestore listing:", error)
        window.alert(
          `The listing could not be updated. ${error.message || "Please try again."}`,
        )
        return false
      }
    }

    const belongsToCurrentAgent = legacyAgentListings.some(
      (home) =>
        String(home.id) === String(id) &&
        sameEmail(home.ownerEmail, userEmail),
    )

    if (!belongsToCurrentAgent) {
      window.alert("You can only edit listings posted by your account.")
      return false
    }

    setLegacyAgentListings((current) => {
      const next = current.map((home) => {
        if (
          String(home.id) !== String(id) ||
          !sameEmail(home.ownerEmail, userEmail)
        ) {
          return home
        }

        return {
          ...home,
          ...updates,
          id: home.id,
          ownerEmail: home.ownerEmail,
          ownerName: home.ownerName,
          createdAt: home.createdAt,
          updatedAt: new Date().toISOString(),
        }
      })

      saveList(agentListingsKey, next)
      return next
    })

    return true
  }

  async function deleteListing(id) {
    const remoteListing = firestoreListings.find(
      (home) => String(home.id) === String(id),
    )

    if (remoteListing) {
      if (remoteListing.ownerId !== session?.uid) {
        window.alert("You can only delete listings posted by your account.")
        return false
      }

      try {
        await deleteFirestoreListing(id)
        return true
      } catch (error) {
        console.error("Could not delete the Firestore listing:", error)
        window.alert(
          `The listing could not be deleted. ${error.message || "Please try again."}`,
        )
        return false
      }
    }

    const belongsToCurrentAgent = legacyAgentListings.some(
      (home) =>
        String(home.id) === String(id) &&
        sameEmail(home.ownerEmail, userEmail),
    )

    if (!belongsToCurrentAgent) {
      window.alert("You can only delete listings posted by your account.")
      return false
    }

    setLegacyAgentListings((current) => {
      const next = current.filter(
        (home) =>
          !(
            String(home.id) === String(id) &&
            sameEmail(home.ownerEmail, userEmail)
          ),
      )

      saveList(agentListingsKey, next)
      return next
    })

    return true
  }

  async function deleteRequest(collectionName, requestId) {
    const isViewing = collectionName === "viewings"
    const isApplication = collectionName === "applications"

    if (!isViewing && !isApplication) {
      window.alert("Unknown request type.")
      return false
    }

    const firestoreRequests = isViewing
      ? firestoreViewings
      : firestoreApplications
    const legacyRequests = isViewing ? legacyViewings : legacyApplications
    const legacyKey = isViewing ? viewingRequestsKey : applicationsKey

    const firestoreRequest = firestoreRequests.find(
      (item) => String(item.id) === String(requestId),
    )

    if (firestoreRequest) {
      if (!isRequestParticipant(firestoreRequest, session, userEmail)) {
        window.alert("You can only delete requests you are involved in.")
        return false
      }

      try {
        await deleteFirestoreRequest(collectionName, requestId)
        return true
      } catch (error) {
        console.error(`Could not delete the Firestore ${collectionName}:`, error)
        window.alert(
          `The request could not be deleted. ${error.message || "Please try again."}`,
        )
        return false
      }
    }

    const legacyRequest = legacyRequests.find(
      (item) => String(item.id) === String(requestId),
    )

    if (!legacyRequest) {
      window.alert("This request could not be found.")
      return false
    }

    if (!isRequestParticipant(legacyRequest, session, userEmail)) {
      window.alert("You can only delete requests you are involved in.")
      return false
    }

    if (isViewing) {
      setLegacyViewings((current) => {
        const next = current.filter(
          (item) => String(item.id) !== String(requestId),
        )
        saveList(legacyKey, next)
        return next
      })
    } else {
      setLegacyApplications((current) => {
        const next = current.filter(
          (item) => String(item.id) !== String(requestId),
        )
        saveList(legacyKey, next)
        return next
      })
    }

    return true
  }

  async function saveViewing(home, date) {
    if (!home?.ownerEmail || !home?.ownerId) {
      window.alert(
        "Viewing requests are available for homes posted by a StayFinder landlord or agent.",
      )
      return false
    }

    if (
      home.ownerId === session?.uid ||
      sameEmail(home.ownerEmail, userEmail)
    ) {
      window.alert("You cannot request a viewing for your own listing.")
      return false
    }

    try {
      await createViewingRequest(home, date, session)

      await openSeekerConversation(
        home,
        `Hello, I would like to arrange a viewing for "${home.title}" on ${date}.`,
      )

      return true
    } catch (error) {
      console.error("Could not save the viewing request:", error)
      window.alert(
        `The viewing request could not be saved. ${error.message || "Please try again."}`,
      )
      return false
    }
  }

  async function submitApplication(home, details) {
    if (!home?.ownerEmail || !home?.ownerId) {
      window.alert(
        "Applications are available for homes posted by a StayFinder landlord or agent.",
      )
      return false
    }

    if (
      home.ownerId === session?.uid ||
      sameEmail(home.ownerEmail, userEmail)
    ) {
      window.alert("You cannot apply to rent your own listing.")
      return false
    }

    const alreadyApplied = allApplications.some(
      (item) =>
        String(item.propertyId) === String(home.id) &&
        (item.seekerId === session?.uid ||
          sameEmail(item.seekerEmail, userEmail)) &&
        !["Declined", "Withdrawn"].includes(item.status),
    )

    if (alreadyApplied) {
      window.alert("You have already applied for this home.")
      return false
    }

    try {
      await createRentalApplication(home, details, session)

      const firstMessage = details?.message?.trim()
        ? `I submitted an application for "${home.title}" with a preferred move-in date of ${details.moveInDate}. ${details.message.trim()}`
        : `Hello, I submitted an application for "${home.title}". My preferred move-in date is ${details?.moveInDate}.`

      await openSeekerConversation(home, firstMessage)
      return true
    } catch (error) {
      console.error("Could not save the rental application:", error)
      window.alert(
        `The application could not be saved. ${error.message || "Please try again."}`,
      )
      return false
    }
  }

  async function updateApplicationStatus(id, status) {
    const isFirestoreRequest = firestoreApplications.some(
      (item) => String(item.id) === String(id),
    )

    if (isFirestoreRequest) {
      try {
        await updateRequestStatus("applications", id, status)
        return true
      } catch (error) {
        console.error("Could not update the Firestore application:", error)
        window.alert(
          `The application status could not be updated. ${error.message || "Please try again."}`,
        )
        return false
      }
    }

    const isLegacyRequest = legacyApplications.some(
      (item) =>
        String(item.id) === String(id) &&
        sameEmail(item.ownerEmail, userEmail),
    )

    if (!isLegacyRequest) return false

    setLegacyApplications((current) => {
      const next = current.map((item) =>
        String(item.id) === String(id) &&
        sameEmail(item.ownerEmail, userEmail)
          ? { ...item, status, updatedAt: new Date().toISOString() }
          : item,
      )

      saveList(applicationsKey, next)
      return next
    })

    return true
  }

  async function updateViewingStatus(id, status) {
    const isFirestoreRequest = firestoreViewings.some(
      (item) => String(item.id) === String(id),
    )

    if (isFirestoreRequest) {
      try {
        await updateRequestStatus("viewings", id, status)
        return true
      } catch (error) {
        console.error("Could not update the Firestore viewing:", error)
        window.alert(
          `The viewing status could not be updated. ${error.message || "Please try again."}`,
        )
        return false
      }
    }

    const isLegacyRequest = legacyViewings.some(
      (item) =>
        String(item.id) === String(id) &&
        sameEmail(item.ownerEmail, userEmail),
    )

    if (!isLegacyRequest) return false

    setLegacyViewings((current) => {
      const next = current.map((item) =>
        String(item.id) === String(id) &&
        sameEmail(item.ownerEmail, userEmail)
          ? { ...item, status, updatedAt: new Date().toISOString() }
          : item,
      )

      saveList(viewingRequestsKey, next)
      return next
    })

    return true
  }

  return {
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
    deleteViewingRequest: (id) => deleteRequest("viewings", id),
    deleteRentalApplication: (id) => deleteRequest("applications", id),
    openSeekerConversation,
    openAgentRequestConversation,
    sendConversationMessage,
  }
}