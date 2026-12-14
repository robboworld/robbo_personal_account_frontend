import React from 'react'

import { getProfileFromQuery } from './profileQuery'

import ProfilePageShell from '@/components/ProfilePageShell'
import ProfileCard from '@/components/ProfileCard'

// No children list: parent-child links lived in the legacy Postgres (GetStudentsByParentId),
// which is off in prod and removed from the backend schema.
const ParentProfile = ({ data, UpdateParent, accessUpdate, peekUserId, peekUserRole }) => {
  const { profile, loading, error } = getProfileFromQuery(data)

  return (
    <ProfilePageShell
      profile={profile}
      loading={loading}
      error={error}
      accessUpdate={accessUpdate}
      peekUserId={peekUserId}
      peekUserRole={peekUserRole}>
      <ProfileCard profile={profile} updateHandle={UpdateParent} accessUpdate={accessUpdate} />
    </ProfilePageShell>
  )
}

export default ParentProfile
