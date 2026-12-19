import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react"

function normalizeEmail(email) {
  return (email || "").trim().toLowerCase()
}

function formatMessageTime(dateValue) {
  if (!dateValue) return ""

  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ""

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

function formatConversationTime(dateValue) {
  if (!dateValue) return ""

  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ""

  const now = new Date()
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()

  if (isToday) {
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }).format(date)
  }

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(date)
}

function getOtherPerson(conversation, currentEmail) {
  const isCurrentUserSeeker =
    normalizeEmail(conversation.seekerEmail) === normalizeEmail(currentEmail)

  return isCurrentUserSeeker
    ? conversation.ownerName || "Property lister"
    : conversation.seekerName || "StayFinder seeker"
}

function getParticipantRole(email, conversation) {
  const normalizedEmail = normalizeEmail(email)

  if (
    normalizedEmail &&
    normalizedEmail === normalizeEmail(conversation.ownerEmail)
  ) {
    return "Agent"
  }

  if (
    normalizedEmail &&
    normalizedEmail === normalizeEmail(conversation.seekerEmail)
  ) {
    return "Seeker"
  }

  return "Participant"
}

function isMyMessage(message, currentEmail) {
  return normalizeEmail(message.senderEmail) === normalizeEmail(currentEmail)
}

function getMessageLabel(message, conversation, currentEmail) {
  const role = getParticipantRole(message.senderEmail, conversation)

  if (isMyMessage(message, currentEmail)) {
    return `You · ${role}`
  }

  const senderName =
    message.senderName ||
    (role === "Agent"
      ? conversation.ownerName
      : role === "Seeker"
        ? conversation.seekerName
        : "StayFinder user")

  return `${role} · ${senderName}`
}

function getLatestMessagePreview(message, conversation, currentEmail) {
  if (!message?.text) return "Start the conversation"

  const role = getParticipantRole(message.senderEmail, conversation)
  const sender = isMyMessage(message, currentEmail) ? "You" : role

  return `${sender}: ${message.text}`
}

export default function MessagesPage({
  conversations = [],
  currentEmail = "",
  onSendMessage,
}) {
  const [selectedId, setSelectedId] = useState("")
  const [draft, setDraft] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [showMobileList, setShowMobileList] = useState(false)
  const messageListRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const visibleConversations = useMemo(() => {
    const email = normalizeEmail(currentEmail)

    return conversations
      .filter(
        (conversation) =>
          normalizeEmail(conversation.ownerEmail) === email ||
          normalizeEmail(conversation.seekerEmail) === email,
      )
      .sort(
        (first, second) =>
          new Date(second.updatedAt || second.createdAt || 0) -
          new Date(first.updatedAt || first.createdAt || 0),
      )
  }, [conversations, currentEmail])

  useEffect(() => {
    if (!visibleConversations.length) {
      setSelectedId("")
      return
    }

    const selectedStillExists = visibleConversations.some(
      (conversation) => String(conversation.id) === String(selectedId),
    )

    if (!selectedStillExists) {
      setSelectedId(visibleConversations[0].id)
    }
  }, [visibleConversations, selectedId])

  const selectedConversation = visibleConversations.find(
    (conversation) => String(conversation.id) === String(selectedId),
  )

  const messageCount = selectedConversation?.messages?.length ?? 0

  useLayoutEffect(() => {
    const messageList = messageListRef.current

    if (messageList) {
      messageList.scrollTop = messageList.scrollHeight
    }
  }, [selectedConversation?.id, messageCount])

  async function submitMessage(event) {
    event.preventDefault()

    const text = draft.trim()
    if (!text || !selectedConversation || isSending) return

    setIsSending(true)

    try {
      const result = await onSendMessage?.(selectedConversation.id, text)

      if (result !== null) {
        setDraft("")
      }
    } finally {
      setIsSending(false)
    }
  }

  function chooseConversation(conversationId) {
    setSelectedId(conversationId)
    setShowMobileList(false)
  }

  return (
    <section className="flex h-[calc(100dvh-14rem)] min-h-[390px] min-w-0 flex-col gap-3 overflow-hidden">
      <header className="flex shrink-0 items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
            StayFinder inbox
          </p>
          <h1 className="mt-1 text-2xl font-black text-stone-900">Messages</h1>
        </div>

        <p className="hidden text-sm text-stone-600 sm:block">
          Talk about a home with its seeker or lister.
        </p>
      </header>

      {visibleConversations.length ? (
        <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm md:grid-cols-[300px_minmax(0,1fr)]">
          <aside
            className={`${
              showMobileList ? "flex" : "hidden"
            } min-h-0 min-w-0 flex-col border-b border-stone-200 md:flex md:border-b-0 md:border-r`}
          >
            <div className="shrink-0 border-b border-stone-100 px-4 py-3">
              <h2 className="font-bold text-stone-900">Your conversations</h2>
              <p className="mt-1 text-xs text-stone-500">
                {visibleConversations.length} conversation
                {visibleConversations.length === 1 ? "" : "s"}
              </p>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {visibleConversations.map((conversation) => {
                const messages = Array.isArray(conversation.messages)
                  ? conversation.messages
                  : []
                const latestMessage = messages[messages.length - 1]
                const latestTime =
                  latestMessage?.createdAt || conversation.updatedAt
                const isSelected =
                  String(conversation.id) === String(selectedId)

                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => chooseConversation(conversation.id)}
                    aria-pressed={isSelected}
                    className={`w-full border-b border-stone-100 px-4 py-3 text-left transition ${
                      isSelected ? "bg-emerald-50" : "hover:bg-stone-50"
                    }`}
                  >
                    <span className="flex min-w-0 items-start gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-800 text-sm font-bold text-white">
                        {getOtherPerson(conversation, currentEmail)
                          .charAt(0)
                          .toUpperCase()}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="block truncate text-sm font-bold text-stone-900">
                            {getOtherPerson(conversation, currentEmail)}
                          </span>
                          <span className="shrink-0 text-[11px] text-stone-400">
                            {formatConversationTime(latestTime)}
                          </span>
                        </span>

                        <span className="mt-0.5 block truncate text-xs font-semibold text-emerald-800">
                          {conversation.propertyTitle || "Property"}
                        </span>

                        <span className="mt-1 block truncate text-xs text-stone-500">
                          {getLatestMessagePreview(
                            latestMessage,
                            conversation,
                            currentEmail,
                          )}
                        </span>
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </aside>

          {selectedConversation ? (
            <div
              className={`${
                showMobileList ? "hidden" : "flex"
              } min-h-0 min-w-0 flex-col md:flex`}
            >
              <header className="flex shrink-0 items-center gap-3 border-b border-stone-200 px-3 py-3 sm:px-6">
                <button
                  type="button"
                  onClick={() => setShowMobileList(true)}
                  className="shrink-0 rounded-lg border border-stone-300 px-2.5 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50 md:hidden"
                >
                  All conversations
                </button>

                {selectedConversation.propertyImage ? (
                  <img
                    src={selectedConversation.propertyImage}
                    alt=""
                    className="h-10 w-12 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span className="grid h-10 w-12 shrink-0 place-items-center rounded-lg bg-emerald-50 text-xl text-emerald-800">
                    ⌂
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-sm font-bold text-stone-900">
                    {getOtherPerson(selectedConversation, currentEmail)}
                  </h2>
                  <p className="truncate text-xs text-stone-500 sm:text-sm">
                    {selectedConversation.propertyTitle || "StayFinder home"}
                  </p>
                </div>
              </header>

              <div
                ref={messageListRef}
                className="min-h-0 min-w-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto bg-stone-50 p-3 sm:p-6"
                aria-live="polite"
              >
                {(selectedConversation.messages || []).length ? (
                  selectedConversation.messages.map((message, index) => {
                    const mine = isMyMessage(message, currentEmail)

                    return (
                      <div
                        key={message.id || `${message.createdAt}-${index}`}
                        className={`flex min-w-0 ${
                          mine ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`min-w-0 max-w-[90%] break-words rounded-2xl px-3 py-3 sm:max-w-[75%] sm:px-4 ${
                            mine
                              ? "rounded-br-md bg-emerald-800 text-white"
                              : "rounded-bl-md bg-white text-stone-800 shadow-sm"
                          }`}
                        >
                          <p className="mb-1 text-xs font-bold opacity-75">
                            {getMessageLabel(
                              message,
                              selectedConversation,
                              currentEmail,
                            )}
                          </p>

                          <p className="break-words text-sm leading-6 [overflow-wrap:anywhere]">
                            {message.text}
                          </p>

                          <p className="mt-2 text-right text-[10px] opacity-70">
                            {formatMessageTime(message.createdAt)}
                          </p>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="grid h-full min-h-24 place-items-center text-center">
                    <div>
                      <p className="text-lg font-bold text-stone-800">
                        Start the conversation
                      </p>
                      <p className="mt-1 text-sm text-stone-500">
                        Send a message about this property.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <form
                onSubmit={submitMessage}
                className="flex w-full min-w-0 shrink-0 items-end gap-2 border-t border-stone-200 bg-white p-2 sm:gap-3 sm:p-4"
              >
                <label className="sr-only" htmlFor="message-reply">
                  Write a message
                </label>

                <textarea
                  id="message-reply"
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  rows={2}
                  maxLength={1000}
                  placeholder="Write a message..."
                  className="min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-800 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                />

                <button
                  type="submit"
                  disabled={!draft.trim() || isSending}
                  className="shrink-0 rounded-xl bg-emerald-800 px-3 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
                >
                  {isSending ? "Sending…" : "Send"}
                </button>
              </form>
            </div>
          ) : (
            <div className="hidden min-w-0 place-items-center p-6 text-center text-stone-500 md:grid">
              Select a conversation to view its messages.
            </div>
          )}
        </div>
      ) : (
        <div className="grid min-h-0 min-w-0 flex-1 place-items-center rounded-3xl border border-dashed border-stone-300 bg-white px-6 text-center">
          <div>
            <span className="text-4xl text-emerald-700" aria-hidden="true">
              ✉
            </span>
            <h2 className="mt-4 text-xl font-bold text-stone-900">
              No messages yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-stone-600">
              When you message a lister, request a viewing, or apply for a home,
              the conversation will appear here.
            </p>
          </div>
        </div>
      )}
    </section>
  )
}