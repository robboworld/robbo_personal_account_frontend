import React, { useEffect } from 'react'
import { Alert } from 'antd'
import { useSelector } from 'react-redux'
import { Navigate, useLocation, useOutletContext } from 'react-router-dom'
import { useIntl } from 'react-intl'

import AuthLayout from '@/components/AuthLayout'
import Loader from '@/components/Loader'
import OidcAuthErrorFallback from '@/components/OidcAuthErrorFallback'
import LoginContent from '@/components/PageLayoutLogin/PageLayoutLogin'
import { formatInactiveBanDescription, parseInactiveLoginSearch } from '@/helpers/inactiveLogin'
import { redirectToOidcLogin, shouldBlockOpenEdxAuthRedirect } from '@/helpers/oidcSession'
import { HOME_PAGE_ROUTE } from '@/constants'

const parseLoginQueryError = (search, intl) => {
  const params = new URLSearchParams(search || '')
  const err = params.get('err')
  if (!err && params.get('session_expired') === '1') {
    return intl.formatMessage({ id: 'login.session_expired' })
  }
  if (!err || err === 'user_inactive') {
    return null
  }
  const keyByErr = {
    user_not_found: 'login.error.user_not_found',
    invalid_credentials: 'login.error.invalid_credentials',
    auth_retry: 'login.error.auth_retry',
    token_invalid: 'login.error.token_invalid',
  }
  const id = keyByErr[err] || 'login.error.generic'
  return intl.formatMessage({ id })
}

// The LK login page. Sign-up is only in the LMS: /register redirects there (LmsRegisterRedirect).
const Logistration = () => {
  const location = useLocation()
  const intl = useIntl()
  const { showOidcLogin = false, hybridAuth = false } = useOutletContext() || {}
  const inactiveBan = parseInactiveLoginSearch(location.search)
  const openEdxAuthOnly = showOidcLogin && !hybridAuth
  const queryLoginError = parseLoginQueryError(location.search, intl)
  const blockOidcRedirect = shouldBlockOpenEdxAuthRedirect(location.search)
  const redirectLoginToOidc = openEdxAuthOnly && !blockOidcRedirect

  const isAuth = useSelector(state => state.login.isAuth)

  useEffect(() => {
    if (!redirectLoginToOidc) {
      return undefined
    }
    redirectToOidcLogin(location.search, 'login')
    return undefined
  }, [redirectLoginToOidc, location.search])

  if (isAuth) {
    const params = new URLSearchParams(location.search)
    const join = params.get('join')
    if (join) {
      return <Navigate to={`/join?code=${encodeURIComponent(join)}`} replace />
    }
    return <Navigate to={HOME_PAGE_ROUTE} replace />
  }

  if (openEdxAuthOnly) {
    if (blockOidcRedirect) {
      const inactiveAlert = inactiveBan ? (
        <Alert
          type='error'
          showIcon
          style={{ marginBottom: 16, whiteSpace: 'pre-line' }}
          title={intl.formatMessage({ id: 'login.inactive.heading' })}
          description={formatInactiveBanDescription(intl, inactiveBan)}
        />
      ) : null
      return <OidcAuthErrorFallback search={location.search} inactiveAlert={inactiveAlert} />
    }
    return <Loader />
  }

  const inactiveAlert = inactiveBan ? (
    <Alert
      type='error'
      showIcon
      style={{ marginBottom: 16, whiteSpace: 'pre-line' }}
      title={intl.formatMessage({ id: 'login.inactive.heading' })}
      description={formatInactiveBanDescription(intl, inactiveBan)}
    />
  ) : null

  return (
    <AuthLayout>
      {inactiveAlert}
      <LoginContent
        showOidcLogin={showOidcLogin}
        hybridAuth={hybridAuth}
        initialLoginError={queryLoginError}
      />
    </AuthLayout>
  )
}

export default Logistration
