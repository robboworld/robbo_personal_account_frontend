import { gql } from '@apollo/client'

import { USER_PROFILE_FIELDS } from '@/graphQL/fragments/userProfileFields'

export const unitAdminMutationsGQL = {
  UPDATE_UNIT_ADMIN: gql`
    mutation UpdateUnitAdmin($input: UpdateProfileInput!) {
        UpdateUnitAdmin(input: $input) {
            ... on UnitAdminHttp {
                userHttp{
                    ${USER_PROFILE_FIELDS}
                }
            }

            ... on Error {
                message
            }
        }
    }
    `,
}

export const unitAdminMutationsGraphQL = {}
