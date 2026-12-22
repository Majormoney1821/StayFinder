import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import {
  faBuilding,
  faCheck,
  faEye,
  faEyeSlash,
  faHouse,
} from "@fortawesome/free-solid-svg-icons"
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth"
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore"
import { auth, db } from "../../firebase/config"

const accountTypes = [
  {
    value: "seeker",
    title: "Seeker",
    description: "I’m looking for a place to rent.",
    icon: faHouse,
  },
  {
    value: "agent",
    title: "Landlord / Agent",
    description: "I want to list or manage properties.",
    icon: faBuilding,
  },
]

function getAuthErrorMessage(error) {
  switch (error?.code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Sign in instead."
    case "auth/invalid-email":
      return "Enter a valid email address."
    case "auth/weak-password":
      return "Your password must be at least 6 characters."
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "The email or password is incorrect."
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a little and try again."
    case "auth/network-request-failed":
      return "Check your internet connection and try again."
    case "permission-denied":
      return "Firebase blocked the profile save. Check your Firestore rules."
    default:
      return error?.message || "Something went wrong. Please try again."
  }
}

function normalizeRole(role) {
  return ["agent", "landlord", "lister"].includes(role?.toLowerCase())
    ? "agent"
    : "seeker"
}

export default function DemoAuthPage({ mode }) {
  const isSignup = mode === "signup"
  const navigate = useNavigate()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [role, setRole] = useState("seeker")
  const [error, setError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError("")

    const cleanEmail = email.trim().toLowerCase()
    const cleanName = name.trim()

    if (!cleanEmail || !password) {
      setError("Enter an email and password to continue.")
      return
    }

    if (isSignup && !cleanName) {
      setError("Enter your name to create your account.")
      return
    }

    if (isSignup && password.length < 6) {
      setError("Your password must be at least 6 characters.")
      return
    }

    setIsSubmitting(true)

    try {
      let user
      let accountName
      let accountRole

      if (isSignup) {
        const credential = await createUserWithEmailAndPassword(
          auth,
          cleanEmail,
          password,
        )

        user = credential.user
        accountName = cleanName
        accountRole = normalizeRole(role)

        await updateProfile(user, {
          displayName: accountName,
        })

        await setDoc(
          doc(db, "users", user.uid),
          {
            uid: user.uid,
            name: accountName,
            email: cleanEmail,
            role: accountRole,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        )
      } else {
        const credential = await signInWithEmailAndPassword(
          auth,
          cleanEmail,
          password,
        )

        user = credential.user
        accountName = user.displayName || cleanEmail.split("@")[0]
        accountRole = "seeker"

        try {
          const profileSnapshot = await getDoc(doc(db, "users", user.uid))

          if (profileSnapshot.exists()) {
            const profile = profileSnapshot.data()
            accountName = profile.name || accountName
            accountRole = normalizeRole(profile.role)
          }
        } catch (profileError) {
          // Authentication succeeded. Use safe defaults if the profile
          // document is not readable yet.
          console.error("Could not load the user profile:", profileError)
        }
      }

      const session = {
        uid: user.uid,
        name: accountName,
        email: user.email || cleanEmail,
        role: accountRole,
      }

      // The dashboard reads this session while it is being migrated.
      localStorage.setItem("stayfinderSession", JSON.stringify(session))
      navigate("/dashboard", { replace: true })
    } catch (submitError) {
      setError(getAuthErrorMessage(submitError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-stone-50 md:grid-cols-2">
      <section className="hidden bg-emerald-950 p-12 text-white md:flex md:flex-col md:justify-between">
        <Link to="/" className="text-2xl font-black">
          stay<span className="text-emerald-300">finder</span>
        </Link>

        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-200">
            Your next chapter starts here
          </p>
          <h1 className="mt-3 text-5xl font-black leading-tight">
            Find a place that feels like home.
          </h1>
          <p className="mt-4 max-w-lg text-emerald-100">
            Sign in as a seeker or a landlord / agent to explore your StayFinder
            dashboard.
          </p>
        </div>

        <p className="text-sm text-emerald-200">
          StayFinder account experience
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Link to="/" className="text-xl font-black text-emerald-900 md:hidden">
            stay<span className="text-emerald-600">finder</span>
          </Link>

          <p className="mt-8 text-sm font-bold uppercase tracking-widest text-emerald-800">
            {isSignup ? "Join StayFinder" : "Welcome back"}
          </p>

          <h2 className="mt-2 text-3xl font-black text-stone-900">
            {isSignup ? "Create your account" : "Sign in"}
          </h2>

          <p className="mt-2 text-stone-600">
            {isSignup
              ? "Choose the account type that matches how you’ll use StayFinder."
              : "Sign in with the email and password for your StayFinder account."}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {isSignup && (
              <label className="block text-sm font-semibold text-stone-700">
                Your name
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                  placeholder="Enter your name"
                  required
                />
              </label>
            )}

            <label className="block text-sm font-semibold text-stone-700">
              Email
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                placeholder="you@example.com"
                required
              />
            </label>

            <label className="block text-sm font-semibold text-stone-700">
              Password
              <span className="relative mt-1 block">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-white px-4 py-3 pr-12 text-stone-800 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                  placeholder={
                    isSignup
                      ? "At least 6 characters"
                      : "Enter your password"
                  }
                  minLength={6}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-stone-500 transition hover:text-emerald-800 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-600"
                >
                  <FontAwesomeIcon
                    icon={showPassword ? faEyeSlash : faEye}
                    aria-hidden="true"
                  />
                </button>
              </span>
            </label>

            {isSignup && (
              <fieldset>
                <legend className="mb-2 text-sm font-semibold text-stone-700">
                  I am using StayFinder as
                </legend>

                <div className="grid gap-3 sm:grid-cols-2">
                  {accountTypes.map((accountType) => {
                    const selected = role === accountType.value

                    return (
                      <button
                        key={accountType.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setRole(accountType.value)}
                        className={`rounded-2xl border p-4 text-left transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
                          selected
                            ? "border-emerald-800 bg-emerald-800 text-white shadow-md"
                            : "border-stone-300 bg-white text-stone-700 hover:border-emerald-600 hover:bg-emerald-50"
                        }`}
                      >
                        <span className="flex items-center justify-between">
                          <span className="text-xl" aria-hidden="true">
                            <FontAwesomeIcon icon={accountType.icon} />
                          </span>

                          <span
                            className={`grid h-5 w-5 place-items-center rounded-full border ${
                              selected
                                ? "border-white bg-white text-emerald-800"
                                : "border-stone-400"
                            }`}
                            aria-hidden="true"
                          >
                            {selected && <FontAwesomeIcon icon={faCheck} />}
                          </span>
                        </span>

                        <span className="mt-3 block font-bold">
                          {accountType.title}
                        </span>

                        <span
                          className={`mt-1 block text-xs ${
                            selected ? "text-emerald-50" : "text-stone-500"
                          }`}
                        >
                          {accountType.description}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-emerald-800 px-5 py-3 font-bold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Please wait…"
                : isSignup
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-600">
            {isSignup ? "Already have an account?" : "New to StayFinder?"}{" "}
            <Link
              to={isSignup ? "/login" : "/signup"}
              className="font-bold text-emerald-800 hover:underline"
            >
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </motion.div>
      </section>
    </main>
  )
}