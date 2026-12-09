import { call, put, takeEvery, takeLatest } from 'redux-saga/effects'

import { authAPI } from '@/api'
import {
  signInSucces,
  signInFailed,
  signInRequest,
  signOutRequest,
  signOutSuccess,
  signOutFailed,
  checkAuthRequest,
  checkAuthSuccess,
  checkAuthFailed,
} from '@/actions'
import { authMutationsGraphQL, graphQLClient } from '@/graphQL'
import { redirectToOidcStart } from '@/helpers/oidcSession'
import { clearAccessToken, setAccessToken } from '@/helpers/accessTokenMemory'

function* signInSaga(action) {
  try {
    const { email, password, role } = action.payload
    const response = yield call(authMutationsGraphQL.SingIn, email, password, role)
    setAccessToken(response.data.SingIn.accessToken)
    yield put(signInSucces(response.data.SingIn))
  } catch (e) {
    const errText = String(e?.response?.data?.error || e?.response?.data || '')
    if (errText.includes('legacy sign-in disabled') && !errText.includes('sign-up disabled')) {
      redirectToOidcStart('/home', 'login')
      return
    }
    // Apollo errors have no .response: reading e.response.data threw inside the catch
    // and aborted the root saga (all sagas stopped).
    yield put(signInFailed(e?.response?.data ?? e?.message))
  }
}

function* signOutSaga(action) {
  try {
    yield call(authAPI.signOut)
    graphQLClient.resetStore()
    yield put(signOutSuccess())
    clearAccessToken()
  } catch (e) {
    yield put(signOutFailed(e.message))
  }
}

function* checkAuthSaga(action) {
  try {
    const token = action.payload?.token
    const response = yield call(authAPI.checkAuth, token)
    yield put(checkAuthSuccess(response))
  } catch (e) {
    yield put(checkAuthFailed(e?.message))
  }
}

export function* loginWather() {
  yield takeLatest(signInRequest, signInSaga)
  yield takeEvery(signOutRequest, signOutSaga)
  yield takeLatest(checkAuthRequest, checkAuthSaga)
}
