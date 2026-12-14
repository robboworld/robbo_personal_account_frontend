import { formatMessageId } from './intl'

// One place that turns API failures (axios, Apollo, fetch) into text a user can act on.
// Raw backend strings are often Go errors with internal URLs; they never reach the screen.

const KNOWN_ERRORS = {
  'no access': 'errors.no_access',
  forbidden: 'errors.no_access',
  'not found': 'errors.not_found',
  'page not found': 'errors.not_found',
  'bad request': 'errors.bad_request',
  invalid_body: 'errors.bad_request',
  unauthorized: 'errors.unauthorized',
  'token not found': 'errors.unauthorized',
  session_not_found: 'errors.unauthorized',
  conflict: 'errors.conflict',
  'already in class': 'errors.already_in_class',
  assignment_closed: 'errors.assignment_closed',
  already_handed_in: 'errors.already_handed_in',
  homework_locked: 'errors.homework_locked',
  work_not_with_teacher: 'errors.work_not_with_teacher',
  password_login_disabled: 'errors.password_login_disabled',
  lms_unavailable: 'errors.lms_unavailable',
  email_change_via_lms: 'errors.email_change_via_lms',
  too_many_requests: 'errors.too_many_requests',
  too_many_attempts: 'errors.too_many_requests',
  bad_pictures: 'errors.bad_pictures',
  kid_login_closed: 'errors.kid_login_closed',
  kid_locked: 'errors.kid_locked',
  kid_consent_required: 'errors.kid_consent_required',
  lms_linked_class: 'errors.lms_linked_class',
  too_many_kids: 'errors.too_many_kids',
  kid_account: 'errors.kid_account',
  kid_cannot_publish: 'errors.kid_cannot_publish',
  project_size_exceeded: 'errors.too_large',
  storage_quota_exceeded: 'errors.storage_quota_exceeded',
  file_type_not_allowed: 'errors.file_type_not_allowed',
  file_empty: 'errors.file_empty',
  file_size_exceeded: 'errors.file_too_large',
  file_count_exceeded: 'errors.file_count_exceeded',
  file_content_not_allowed: 'errors.file_content_not_allowed',
  too_many_uploads: 'errors.too_many_uploads',
  upload_rate_limited: 'errors.upload_rate_limited',
  storage_unavailable: 'errors.storage_unavailable',
  file_not_found: 'errors.not_found',
  file_infected: 'errors.file_infected',
  scan_unavailable: 'errors.scan_unavailable',
  file_in_use: 'errors.file_in_use',
  file_assignments_disabled: 'errors.file_assignments_disabled',
  file_kind_not_allowed: 'errors.file_kind_not_allowed',
  too_many_submission_files: 'errors.too_many_submission_files',
  gallery_closed: 'errors.gallery_closed',
  too_many_gallery_files: 'errors.too_many_gallery_files',
  no_submission_files: 'errors.no_submission_files',
  work_not_on_review: 'errors.work_not_on_review',
  work_not_edited: 'errors.work_not_edited',
  not_a_teacher: 'errors.not_a_teacher',
  already_co_teacher: 'errors.already_co_teacher',
  too_many_co_teachers: 'errors.too_many_co_teachers',
  too_many_invitations: 'errors.too_many_invitations',
  bad_co_teacher_term: 'errors.bad_co_teacher_term',
  co_teacher_cannot_join: 'errors.co_teacher_cannot_join',
  not_found: 'errors.not_found',
  reason_required: 'errors.reason_required',
  'recipient is not a student of your classes': 'teacher_board.message_not_your_student',
  teacher_daily_limit: 'teacher_board.message_daily_limit',
}

const STATUS_ERRORS = {
  401: 'errors.unauthorized',
  403: 'errors.no_access',
  404: 'errors.not_found',
  409: 'errors.conflict',
  413: 'errors.too_large',
  415: 'errors.file_type_not_allowed',
  429: 'errors.too_many_requests',
}

const CYRILLIC = /[а-яё]/i

/** Raw error text or code from an axios, Apollo or plain Error. */
export function apiErrorRaw(error) {
  const data = error?.response?.data
  if (data && typeof data === 'object') {
    if (data.code) return String(data.code)
    if (data.error) return String(data.error)
    if (data.message) return String(data.message)
  }
  if (typeof data === 'string' && data.trim()) return data
  const gql = error?.graphQLErrors?.[0] || error?.errors?.[0]
  if (gql?.message) return gql.message
  return error?.message ? String(error.message) : ''
}

function apiErrorStatus(error) {
  const status = Number(error?.response?.status || error?.networkError?.statusCode || error?.status)
  if (status) return status
  const gqlCode = Number(error?.graphQLErrors?.[0]?.extensions?.code)
  return Number.isFinite(gqlCode) ? gqlCode : 0
}

/** i18n id for an error, or null when the raw text is already a human message. */
export function apiErrorMessageId(error) {
  const raw = apiErrorRaw(error).trim()
  const key = raw.toLowerCase().replace(/^input:\s*/, '')
  if (KNOWN_ERRORS[key]) return KNOWN_ERRORS[key]
  if (key.startsWith('legacy postgres is disabled')) return 'errors.legacy_disabled'
  if (error?.code === 'ERR_NETWORK' || key === 'network error' || key === 'failed to fetch') {
    return 'errors.network'
  }
  if (error?.code === 'ECONNABORTED' || key.includes('timeout')) return 'errors.timeout'
  const status = apiErrorStatus(error)
  if (status >= 500) return 'errors.server'
  if (CYRILLIC.test(raw)) return null
  return STATUS_ERRORS[status] || 'errors.generic'
}

/** Text for a toast or an inline alert. */
export function apiErrorMessage(error, intl, fallbackId = 'errors.generic') {
  const id = apiErrorMessageId(error)
  if (id === null) return apiErrorRaw(error).trim()
  return intl.formatMessage({ id: id === 'errors.generic' ? fallbackId : id })
}

/** Join by code: a missing invite means a mistyped code, not a deleted object. */
export function classCodeErrorMessage(error, intl, fallbackId) {
  if (apiErrorMessageId(error) === 'errors.not_found') {
    return intl.formatMessage({ id: 'join_class.wrong_code' })
  }
  return apiErrorMessage(error, intl, fallbackId)
}

/** Same text outside React (sagas), where only the UI language is known. */
export function sagaErrorMessage(error, language) {
  return apiErrorMessage(error, { formatMessage: ({ id }) => formatMessageId(language, id) })
}
