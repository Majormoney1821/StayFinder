const CONVERSATIONS_KEY = "stayfinder:conversations"

function normalizeEmail(email) {
  return (email || "").trim().toLowerCase()
}

export function readConversations() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONVERSATIONS_KEY) || "[]")
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function saveConversations(conversations) {
  try {
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations))
  } catch (error) {
    console.error("Could not save StayFinder conversations:", error)
  }
}

export function findOrCreateConversation({
  home,
  ownerEmail,
  seekerEmail,
  seekerName,
  initialMessage = "",
}) {
  if (!home?.id || !ownerEmail || !seekerEmail) {
    throw new Error("A property, lister email, and seeker email are required.")
  }

  const conversations = readConversations()
  const now = new Date().toISOString()
  const normalizedOwnerEmail = normalizeEmail(ownerEmail)
  const normalizedSeekerEmail = normalizeEmail(seekerEmail)

  let conversation = conversations.find(
    (item) =>
      String(item.propertyId) === String(home.id) &&
      normalizeEmail(item.ownerEmail) === normalizedOwnerEmail &&
      normalizeEmail(item.seekerEmail) === normalizedSeekerEmail,
  )

  if (!conversation) {
    conversation = {
      id: `conversation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      propertyId: home.id,
      propertyTitle: home.title || "StayFinder property",
      propertyImage: home.image || home.images?.[0] || "",
      ownerEmail,
      ownerName: home.ownerName || "Property lister",
      seekerEmail,
      seekerName: seekerName || "StayFinder seeker",
      messages: [],
      createdAt: now,
      updatedAt: now,
    }

    conversations.unshift(conversation)
  } else {
    // Refresh details and move the opened conversation to the top.
    conversation = {
      ...conversation,
      propertyTitle: home.title || conversation.propertyTitle,
      propertyImage:
        home.image || home.images?.[0] || conversation.propertyImage || "",
      ownerName: home.ownerName || conversation.ownerName,
      seekerName: seekerName || conversation.seekerName,
      updatedAt: now,
    }

    const index = conversations.findIndex(
      (item) => item.id === conversation.id,
    )
    conversations[index] = conversation
    conversations.splice(index, 1)
    conversations.unshift(conversation)
  }

  const messageText = (initialMessage || "").trim()

  if (messageText) {
    conversation.messages = [
      ...(conversation.messages || []),
      {
        id: `message-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        senderEmail: seekerEmail,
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
  senderEmail,
  senderName,
  text,
}) {
  const trimmedText = (text || "").trim()
  const conversations = readConversations()

  if (!trimmedText) return conversations

  const now = new Date().toISOString()
  const updated = conversations.map((conversation) => {
    if (conversation.id !== conversationId) return conversation

    return {
      ...conversation,
      messages: [
        ...(conversation.messages || []),
        {
          id: `message-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          senderEmail,
          senderName: senderName || "StayFinder user",
          text: trimmedText,
          createdAt: now,
        },
      ],
      updatedAt: now,
    }
  })

  // Keep the most recently messaged conversation at the top.
  updated.sort(
    (first, second) =>
      new Date(second.updatedAt || 0) - new Date(first.updatedAt || 0),
  )

  saveConversations(updated)
  return updated
}