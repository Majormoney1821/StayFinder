function StatusPill({ status }) {
  const style =
    status === "Approved" || status === "Confirmed"
      ? "bg-emerald-100 text-emerald-800"
      : status === "Declined"
        ? "bg-stone-200 text-stone-700"
        : status === "Under review"
          ? "bg-amber-100 text-amber-800"
          : "bg-sky-50 text-sky-800"

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${style}`}>
      {status}
    </span>
  )
}

export default function AgentRequests({
  kind,
  requests = [],
  onUpdateStatus,
}) {
  const isApplication = kind === "application"
  const heading = isApplication ? "Applications" : "Viewing requests"

  function changeStatus(requestId, status) {
    onUpdateStatus?.(requestId, status)
  }

  return (
    <section>
      <p className="text-sm font-bold uppercase tracking-widest text-emerald-800">
        Landlord / agent workspace
      </p>

      <h1 className="mt-2 text-3xl font-black text-stone-900">{heading}</h1>

      <p className="mt-2 text-stone-600">
        Review requests for the properties listed from your account.
      </p>

      {requests.length ? (
        <div className="mt-6 space-y-4">
          {requests.map((request) => {
            const isFinished = ["Approved", "Declined", "Confirmed"].includes(
              request.status,
            )

            return (
              <article
                key={request.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      {request.propertyTitle}
                    </h2>

                    <p className="mt-1 text-sm text-stone-600">
                      Seeker: {request.seekerName || "StayFinder seeker"}
                      {request.seekerEmail ? ` · ${request.seekerEmail}` : ""}
                    </p>
                  </div>

                  <StatusPill status={request.status || "Requested"} />
                </div>

                {isApplication ? (
                  <div className="mt-4 space-y-1 text-sm text-stone-600">
                    <p>
                      Preferred move-in: {request.moveInDate || "Not provided"}
                    </p>
                    {request.message && <p>Message: {request.message}</p>}
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-stone-600">
                    Requested viewing date: {request.date || "Not provided"}
                  </p>
                )}

                {!isFinished && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {isApplication && request.status === "Submitted" && (
                      <button
                        type="button"
                        onClick={() =>
                          changeStatus(request.id, "Under review")
                        }
                        className="rounded-xl border border-emerald-800 px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
                      >
                        Mark under review
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        changeStatus(
                          request.id,
                          isApplication ? "Approved" : "Confirmed",
                        )
                      }
                      className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                    >
                      {isApplication ? "Approve application" : "Confirm viewing"}
                    </button>

                    <button
                      type="button"
                      onClick={() => changeStatus(request.id, "Declined")}
                      className="rounded-xl border border-stone-300 px-4 py-2 text-sm font-bold text-stone-700 hover:bg-stone-100"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-stone-800">
            No {isApplication ? "applications" : "viewing requests"} yet
          </h2>

          <p className="mt-2 text-stone-500">
            Requests for your published listings will appear here.
          </p>
        </div>
      )}
    </section>
  )
}