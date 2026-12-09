import React, { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'

import {
  HOME_PAGE_ROUTE,
  LOGIN_PAGE_ROUTE,
  REGISTER_PAGE_ROUTE,
  PROJECT_PAGE_ROUTE,
  PUBLIC_PROJECTS_ROUTE,
  EXPLORE_ROUTE,
  MY_PROJECTS_ROUTE,
  MY_FILES_ROUTE,
  MY_COURSES_ROUTE,
  OIDC_CALLBACK_ROUTE,
  PROFILE_PAGE_ROUTE,
  TEACHERS_PAGE_ROUTE,
  CLIENTS_ROUTE,
  UNIT_ADMINS_ROUTE,
  ROBBO_UNITS_ROUTE,
  ROBBO_UNIT_STUDENT_GROUPS_PAGE,
  ROBBO_GROUPS_ROUTE,
  SEND_NOTIFICATION_ROUTE,
  USERS_ROUTE,
  ADMIN_STORAGE_ROUTE,
  SUPER_ADMIN,
  STUDENT,
  UNIT_ADMIN,
  TEACHER,
  PARENT,
  FREE_LISTENER,
  SCRATCH_HUB_ROUTE,
  MY_LICENSES_ROUTE,
  MY_SESSIONS_ROUTE,
  ISSUE_LICENSE_ROUTE,
  LICENSES_CATALOG_ROUTE,
  PAYMENT_RECEIPT_ROUTE,
  DEVICE_LINK_ROUTE,
  CUSTOMIZATION_PAGE_ROUTE,
  FILES_ROLES,
  TEACHER_CLASSES_ROUTE,
  TEACHER_CLASS_BOARD_ROUTE,
  STUDENT_CLASSES_ROUTE,
  JOIN_CLASS_ROUTE,
  JOIN_CLASS_CODE_ROUTE,
  CLASS_LOGIN_ROUTE,
  CLASS_LOGIN_CARD_ROUTE,
  CLASS_LOGIN_CODE_ROUTE,
  CLASS_LOGIN_CODE_LINK_ROUTE,
  FULL_ACCOUNT_ROUTE,
} from '@/constants'
import Loader from '@/components/Loader'
import AuthenticatedShell from '@/components/AuthenticatedLayout/AuthenticatedLayout'
import LegacySection from '@/components/LegacySection'
import ProdBuildWarning from '@/components/ProdBuildWarning'
import { ProtectedRoute, PublicAuthGate } from '@/helpers'
import { useIsKidAccount } from '@/helpers/kidAccount'
import ScrollToTop from '@/helpers/ScrollToTop'

import HomePage from '@/pages/Home'
import ProfilePage from '@/pages/Profile'
import Logistration from '@/pages/Logistration'
import LmsRegisterRedirect from '@/pages/LmsRegisterRedirect'

const Landing = lazy(() => import('@/pages/Landing'))
const Explore = lazy(() => import('@/pages/Explore'))
const MyProjects = lazy(() => import('@/pages/MyProjects'))
const MyFiles = lazy(() => import('@/pages/MyFiles'))
const PublicProjects = lazy(() => import('@/pages/PublicProjects'))
const ProjectPage = lazy(() => import('@/pages/ProjectPage'))
const LmsRedirect = lazy(() => import('@/pages/LmsRedirect'))
const OidcCallback = lazy(() => import('@/pages/OidcCallback'))
const ClassLoginPage = lazy(() => import('@/pages/ClassLogin'))
const ClassCardLoginPage = lazy(() => import('@/pages/ClassLogin/CardLogin'))
const ClassCodeEntryPage = lazy(() => import('@/pages/ClassLogin/CodeEntry'))
const TeachersPage = lazy(() => import('@/pages/Teachers'))
const ClientsPageContainer = lazy(() => import('@/containers/ClientsContainer'))
const UnitAdminsPage = lazy(() => import('@/pages/UnitAdmins'))
const RobboUnitsPage = lazy(() => import('@/pages/RobboUnits'))
const RobboGroups = lazy(() => import('@/pages/RobboGroups'))
const SendNotificationPage = lazy(() => import('@/pages/SendNotification'))
const UserModerationPage = lazy(() => import('@/pages/UserModeration'))
const AdminStoragePage = lazy(() => import('@/pages/AdminStorage'))
const ScratchHubPage = lazy(() => import('@/pages/ScratchHub'))
const MyLicensesPage = lazy(() => import('@/pages/Licensing/MyLicenses'))
const MySessionsPage = lazy(() => import('@/pages/Licensing/MySessions'))
const IssueLicensePage = lazy(() => import('@/pages/Licensing/IssueLicense'))
const DeviceLinkPage = lazy(() => import('@/pages/Licensing/DeviceLink'))
const PaymentsReceiptPage = lazy(() => import('@/pages/Payments/Receipt'))
const CustomizationPage = lazy(() => import('@/pages/Customization'))
const TeacherClassesPage = lazy(() => import('@/pages/TeacherClasses'))
const TeacherClassBoardPage = lazy(() => import('@/pages/TeacherClassBoard'))
const StudentClassesPage = lazy(() => import('@/pages/StudentClasses'))
const JoinClassPage = lazy(() => import('@/pages/JoinClass'))
const FullAccountPage = lazy(() => import('@/pages/FullAccount'))

const STANDARD_ROLES = [STUDENT, TEACHER, PARENT, FREE_LISTENER, UNIT_ADMIN, SUPER_ADMIN]

const wrapProtected = (allowedRoles, element) => (
  <ProtectedRoute allowedRoles={allowedRoles}>{element}</ProtectedRoute>
)

// Backed by the legacy Postgres: unavailable (with an explanation) while it is off.
const wrapLegacy = (allowedRoles, element) =>
  wrapProtected(allowedRoles, <LegacySection>{element}</LegacySection>)

// A teacher-made kid account has no courses or tariffs (architecture/ADR_CLASS_KID_LOGIN.md):
// a link or an old bookmark there shows what a full account adds instead.
const KidLocked = ({ children }) =>
  useIsKidAccount() ? <Navigate to={FULL_ACCOUNT_ROUTE} replace /> : children

const wrapFullAccountOnly = (allowedRoles, element) =>
  wrapProtected(allowedRoles, <KidLocked>{element}</KidLocked>)

// Legacy /scratch links (editor used to live there): keep the query, e.g. ?projectPageId=.
const LegacyScratchRedirect = () => {
  const { search } = useLocation()
  return <Navigate to={`${SCRATCH_HUB_ROUTE}${search}`} replace />
}

const AppRoutes = () => (
  <Routes>
    <Route path='/' element={<Landing />} />
    <Route path='/scratch' element={<LegacyScratchRedirect />} />
    <Route path={EXPLORE_ROUTE} element={<Explore />} />
    <Route path={OIDC_CALLBACK_ROUTE} element={<OidcCallback />} />
    <Route element={<PublicAuthGate />}>
      <Route path={LOGIN_PAGE_ROUTE} element={<Logistration />} />
      {/* Sign-up is only in the LMS; the short LK address stays for printed links. */}
      <Route path={REGISTER_PAGE_ROUTE} element={<LmsRegisterRedirect />} />
    </Route>

    {/* Public + authenticated project page (guest uses landing header; owner uses LK shell). */}
    <Route path={PROJECT_PAGE_ROUTE} element={<ProjectPage />} />
    <Route path={JOIN_CLASS_ROUTE} element={<JoinClassPage />} />
    <Route path={JOIN_CLASS_CODE_ROUTE} element={<JoinClassPage />} />
    <Route path={CLASS_LOGIN_CARD_ROUTE} element={<ClassCardLoginPage />} />
    <Route path={CLASS_LOGIN_ROUTE} element={<ClassLoginPage />} />
    <Route path={CLASS_LOGIN_CODE_ROUTE} element={<ClassCodeEntryPage />} />
    <Route path={CLASS_LOGIN_CODE_LINK_ROUTE} element={<ClassCodeEntryPage />} />

    <Route element={<AuthenticatedShell />}>
      <Route path={HOME_PAGE_ROUTE} element={wrapProtected(STANDARD_ROLES, <HomePage />)} />
      <Route
        path={MY_PROJECTS_ROUTE}
        element={wrapProtected([STUDENT, TEACHER, SUPER_ADMIN], <MyProjects />)}
      />
      <Route path={MY_FILES_ROUTE} element={wrapProtected(FILES_ROLES, <MyFiles />)} />
      <Route
        path={TEACHER_CLASSES_ROUTE}
        element={wrapProtected([TEACHER, SUPER_ADMIN], <TeacherClassesPage />)}
      />
      <Route
        path={TEACHER_CLASS_BOARD_ROUTE}
        element={wrapProtected([TEACHER, SUPER_ADMIN], <TeacherClassBoardPage />)}
      />
      <Route
        path={STUDENT_CLASSES_ROUTE}
        element={wrapProtected([STUDENT, TEACHER, SUPER_ADMIN], <StudentClassesPage />)}
      />
      <Route
        path={PUBLIC_PROJECTS_ROUTE}
        element={wrapProtected(STANDARD_ROLES, <PublicProjects />)}
      />
      <Route path={SCRATCH_HUB_ROUTE} element={wrapProtected(STANDARD_ROLES, <ScratchHubPage />)} />
      <Route
        path={MY_COURSES_ROUTE}
        element={wrapFullAccountOnly(STANDARD_ROLES, <LmsRedirect />)}
      />
      <Route path={FULL_ACCOUNT_ROUTE} element={wrapProtected([STUDENT], <FullAccountPage />)} />
      <Route path={CLIENTS_ROUTE} element={wrapLegacy([SUPER_ADMIN], <ClientsPageContainer />)} />
      <Route
        path={TEACHERS_PAGE_ROUTE}
        element={wrapLegacy([SUPER_ADMIN, UNIT_ADMIN], <TeachersPage />)}
      />
      <Route path={PROFILE_PAGE_ROUTE} element={wrapProtected(STANDARD_ROLES, <ProfilePage />)} />
      <Route
        path={CUSTOMIZATION_PAGE_ROUTE}
        element={wrapProtected(STANDARD_ROLES, <CustomizationPage />)}
      />
      <Route path={UNIT_ADMINS_ROUTE} element={wrapLegacy([SUPER_ADMIN], <UnitAdminsPage />)} />
      <Route
        path={ROBBO_UNITS_ROUTE}
        element={wrapLegacy([SUPER_ADMIN, UNIT_ADMIN], <RobboUnitsPage />)}
      />
      <Route
        path={ROBBO_UNIT_STUDENT_GROUPS_PAGE}
        element={wrapLegacy([SUPER_ADMIN, UNIT_ADMIN], <RobboGroups />)}
      />
      <Route
        path={ROBBO_GROUPS_ROUTE}
        element={wrapLegacy([SUPER_ADMIN, UNIT_ADMIN], <RobboGroups />)}
      />
      <Route
        path={SEND_NOTIFICATION_ROUTE}
        element={wrapProtected([SUPER_ADMIN, UNIT_ADMIN], <SendNotificationPage />)}
      />
      <Route path={USERS_ROUTE} element={wrapProtected([SUPER_ADMIN], <UserModerationPage />)} />
      <Route
        path={ADMIN_STORAGE_ROUTE}
        element={wrapProtected([SUPER_ADMIN], <AdminStoragePage />)}
      />
      <Route
        path={MY_LICENSES_ROUTE}
        element={wrapFullAccountOnly(STANDARD_ROLES, <MyLicensesPage />)}
      />
      <Route path={MY_SESSIONS_ROUTE} element={wrapProtected(STANDARD_ROLES, <MySessionsPage />)} />
      <Route
        path={LICENSES_CATALOG_ROUTE}
        element={wrapFullAccountOnly(
          STANDARD_ROLES,
          <Navigate to={`${MY_LICENSES_ROUTE}#buy`} replace />,
        )}
      />
      <Route
        path={PAYMENT_RECEIPT_ROUTE}
        element={wrapProtected(STANDARD_ROLES, <PaymentsReceiptPage />)}
      />
      <Route
        path={ISSUE_LICENSE_ROUTE}
        element={wrapProtected([SUPER_ADMIN], <IssueLicensePage />)}
      />
      <Route path={DEVICE_LINK_ROUTE} element={wrapProtected(STANDARD_ROLES, <DeviceLinkPage />)} />
    </Route>

    <Route path='/*' element={<Navigate to={HOME_PAGE_ROUTE} replace />} />
  </Routes>
)

const Application = () => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      minHeight: '100dvh',
      width: '100%',
    }}>
    <ProdBuildWarning />
    <ScrollToTop />
    <Suspense fallback={<Loader />}>
      <AppRoutes />
    </Suspense>
  </div>
)

export default Application
