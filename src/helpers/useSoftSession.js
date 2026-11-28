import { useEffect, useState } from 'react'

import { tryRefreshAccessToken } from '@/api/authRefresh'
import { getAccessToken } from '@/helpers/accessTokenMemory'
import { isAccessTokenExpired } from '@/helpers/jwtParser'
import { fetchOidcStatus, hasLmsPasswordFallback, isOidcSsoEnabled } from '@/helpers/oidcSession'

function readStoredAccessToken() {
  const token = getAccessToken()
  if (!token || token === 'null' || isAccessTokenExpired(token)) {
    return null
  }
  return token
}

/**
 * Is someone signed in? For pages open to guests (landing, explore, a public project): unlike
 * OidcSessionProvider it never sends a guest to the sign-in page. Resolves to
 * { status: 'auth', token } (token is '' for a BFF cookie session) or { status: 'guest' }.
 */
export async function probeSoftSession() {
  const token = readStoredAccessToken()
  if (token) {
    return { status: 'auth', token }
  }

  // SSO: ask for the session first. A BFF cookie session needs no access token, and
  // /auth/refresh can only help after a password login (refresh_token cookie): calling
  // it first meant two failed refresh requests on every project page.
  let refreshUseful = true
  if (isOidcSsoEnabled()) {
    try {
      const status = await fetchOidcStatus()
      if (status?.authenticated) {
        return { status: 'auth', token: '' }
      }
      refreshUseful = hasLmsPasswordFallback(status)
    } catch (_) {
      // status unavailable: still try a password session below
    }
  }

  if (refreshUseful) {
    try {
      const refreshed = await tryRefreshAccessToken()
      if (refreshed) {
        return { status: 'auth', token: refreshed }
      }
    } catch (_) {
      // no session to refresh
    }
  }
  return { status: 'guest', token: null }
}

// The header and the project page ask at the same moment: one request answers both.
let inFlight = null

function sharedProbe() {
  if (!inFlight) {
    inFlight = probeSoftSession().finally(() => {
      inFlight = null
    })
  }
  return inFlight
}

/** { status: 'loading' | 'auth' | 'guest', token }; probes again when key changes. */
export function useSoftSession(key) {
  const [probe, setProbe] = useState({ status: 'loading', token: null })

  useEffect(() => {
    let cancelled = false
    sharedProbe().then(result => {
      if (!cancelled) {
        setProbe(result)
      }
    })
    return () => {
      cancelled = true
    }
  }, [key])

  return probe
}
