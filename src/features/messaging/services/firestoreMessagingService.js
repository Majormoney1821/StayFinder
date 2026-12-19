const CONVERSATIONS_KEY = "stayfinder:conversations"
const listeners = new Set()

function normalizeEmail(email) {
  return (email || "").trim().toLowerCase()
}

function readConversations() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || "[]")
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function notifyListeners() {
  const conversations = readConversations()
  listeners.forEach((listener) => listener(conversations))
}

function saveConversations(conversations) {
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations))
  notifyListeners()
}

export function subscribeToConversations(_userId, onConversations, onError) {
  function notify() {
    try {
      onConversations(readConversations())
    } catch (error) {
      onError?.(error)
    }
  }

  listeners.add(notify)

  function handleStorage(event) {
    if (event.key === CONVERSATIONS_KEY || event.key === null) {
      notify()
    }
  }

  window.addEventListener("storage", handleStorage)
  notify()

  return () => {
    listeners.delete(notify)
    window.removeEventListener("storage", handleStorage)
  }
}

export function findOrCreateConversation({
  home,
  ownerId = home?.ownerId || "",
  ownerEmail = home?.ownerEmail,
  seekerId = "",
  seekerEmail,
  seekerName,
  initialMessage = "",
}) {
  if (!home?.id || !ownerEmail || !seekerEmail) {
    throw new Error("A property and both account email addresses are required.")
  }

  const cleanOwnerEmail = normalizeEmail(ownerEmail)
  const cleanSeekerEmail = normalizeEmail(seekerEmail)

  if (cleanOwnerEmail === cleanSeekerEmail) {
    throw new Error("You cannot message yourself about your own listing.")
  }

  const conversations = readConversations()
  const now = new Date().toISOString()

  let conversation = conversations.find(
    (item) =>
      String(item.propertyId) === String(home.id) &&
      normalizeEmail(item.ownerEmail) === cleanOwnerEmail &&
      normalizeEmail(item.seekerEmail) === cleanSeekerEmail,
  )

  if (!conversation) {
    conversation = {
      id: `conversation-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      propertyId: home.id,
      propertyTitle: home.title || "StayFinder property",
      propertyImage: home.image || home.images?.[0] || "",
      ownerId,
      ownerEmail: cleanOwnerEmail,
      ownerName: home.ownerName || "Property lister",
      seekerId,
      seekerEmail: cleanSeekerEmail,
      seekerName: seekerName || "StayFinder seeker",
      participants: [ownerId, seekerId].filter(Boolean),
      messages: [],
      createdAt: now,
      updatedAt: now,
    }

    conversations.unshift(conversation)
  }

  const messageText = (initialMessage || "").trim()

  if (messageText) {
    conversation.messages = [
      ...(conversation.messages || []),
      {
        id: `message-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}`,
        senderId: seekerId,
        senderEmail: cleanSeekerEmail,
        senderName: seekerName || "StayFinder seeker",
        text: messageText,
        createdAt: now,
      },
    ]
    conversation.updatedAt = now
  }

  saveConversations(conversations)
  return conversation
}

export function addConversationMessage({
  conversationId,
  senderId,
  senderEmail,
  senderName,
  text,
}) {
  const cleanText = (text || "").trim()
  const conversations = readConversations()

  if (!cleanText) return conversations

  const now = new Date().toISOString()
  let found = false

  const updatedConversations = conversations.map((conversation) => {
    if (String(conversation.id) !== String(conversationId)) {
      return conversation
    }

    found = true

    return {
      ...conversation,
      messages: [
        ...(Array.isArray(conversation.messages) ? conversation.messages : []),
        {
          id: `message-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,
          senderId: senderId || "",
          senderEmail: normalizeEmail(senderEmail),
          senderName: senderName || "StayFinder user",
          text: cleanText,
          createdAt: now,
        },
      ],
      updatedAt: now,
    }
  })

  if (!found) {
    throw new Error("This conversation was not found in this browser.")
  }

  updatedConversations.sort(
    (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0),
  )

  saveConversations(updatedConversations)
  return updatedConversations
}
