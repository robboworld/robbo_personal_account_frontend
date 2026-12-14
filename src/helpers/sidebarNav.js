import {
  MY_PROJECTS_ROUTE,
  MY_FILES_ROUTE,
  PROFILE_PAGE_ROUTE,
  CUSTOMIZATION_PAGE_ROUTE,
  PUBLIC_PROJECTS_ROUTE,
  SEND_NOTIFICATION_ROUTE,
  SCRATCH_HUB_ROUTE,
  MY_LICENSES_ROUTE,
  MY_SESSIONS_ROUTE,
  ISSUE_LICENSE_ROUTE,
  LICENSES_CATALOG_ROUTE,
  STUDENT,
  UNIT_ADMIN,
  SUPER_ADMIN,
  PARENT,
  FREE_LISTENER,
  TEACHER,
  TEACHER_CLASSES_ROUTE,
  STUDENT_CLASSES_ROUTE,
  USERS_ROUTE,
  ADMIN_STORAGE_ROUTE,
  FULL_ACCOUNT_ROUTE,
} from '@/constants'

const exactByRole = {
  [STUDENT]: {
    [PROFILE_PAGE_ROUTE]: '1',
    [CUSTOMIZATION_PAGE_ROUTE]: 'customization',
    [MY_PROJECTS_ROUTE]: '2',
    [STUDENT_CLASSES_ROUTE]: 'my_classes',
    [MY_LICENSES_ROUTE]: 'my_licenses',
  },
  [PARENT]: {
    [PROFILE_PAGE_ROUTE]: '1',
    [CUSTOMIZATION_PAGE_ROUTE]: 'customization',
    [MY_LICENSES_ROUTE]: 'my_licenses',
  },
  [TEACHER]: {
    [PROFILE_PAGE_ROUTE]: '1',
    [CUSTOMIZATION_PAGE_ROUTE]: 'customization',
    [TEACHER_CLASSES_ROUTE]: 'teacher_classes',
    [MY_PROJECTS_ROUTE]: '2',
    [MY_LICENSES_ROUTE]: 'my_licenses',
  },
  [UNIT_ADMIN]: {
    [PROFILE_PAGE_ROUTE]: '1',
    [CUSTOMIZATION_PAGE_ROUTE]: 'customization',
    [MY_LICENSES_ROUTE]: 'my_licenses',
    [SEND_NOTIFICATION_ROUTE]: 'send_notification',
  },
  [SUPER_ADMIN]: {
    [PROFILE_PAGE_ROUTE]: '1',
    [CUSTOMIZATION_PAGE_ROUTE]: 'customization',
    [MY_PROJECTS_ROUTE]: '2',
    [MY_LICENSES_ROUTE]: 'my_licenses',
    [ISSUE_LICENSE_ROUTE]: 'issue_license',
    [USERS_ROUTE]: 'users_moderation',
    [ADMIN_STORAGE_ROUTE]: 'admin_storage',
    [SEND_NOTIFICATION_ROUTE]: 'send_notification',
  },
  [FREE_LISTENER]: {
    [PROFILE_PAGE_ROUTE]: '1',
    [CUSTOMIZATION_PAGE_ROUTE]: 'customization',
    [MY_LICENSES_ROUTE]: 'my_licenses',
  },
}

/**
 * Ключ пункта бокового меню по текущему пути (когда нет state.selectedNavBarKey).
 */
export function getSelectedNavBarKeyFromPath(role, pathname) {
  if (pathname == null || pathname === '') {
    return undefined
  }

  if (pathname === SCRATCH_HUB_ROUTE || pathname === `${SCRATCH_HUB_ROUTE}/`) {
    return 'scratch'
  }

  if (pathname === PUBLIC_PROJECTS_ROUTE) {
    return 'public_projects'
  }

  // Legacy buy URL redirects to /licenses; keep sidebar highlight on my_licenses.
  if (pathname === LICENSES_CATALOG_ROUTE) {
    return 'my_licenses'
  }

  if (pathname === MY_SESSIONS_ROUTE) {
    return 'my_sessions'
  }

  // A kid account's way to a full one: its own page, no menu item lit (not "Profile").
  if (pathname === FULL_ACCOUNT_ROUTE) {
    return 'full_account'
  }

  if (pathname === MY_FILES_ROUTE) {
    return 'my_files'
  }

  if (pathname.startsWith(TEACHER_CLASSES_ROUTE)) {
    return 'teacher_classes'
  }

  if (pathname.startsWith(STUDENT_CLASSES_ROUTE)) {
    return 'my_classes'
  }

  const exact = exactByRole[role]?.[pathname]
  if (exact != null) {
    return exact
  }

  if (
    (role === UNIT_ADMIN || role === SUPER_ADMIN) &&
    pathname.startsWith(SEND_NOTIFICATION_ROUTE)
  ) {
    return 'send_notification'
  }

  return undefined
}
