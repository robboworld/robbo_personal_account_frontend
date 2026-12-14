import { gql } from '@apollo/client'

import { USER_PROFILE_FIELDS } from '@/graphQL/fragments/userProfileFields'

export const parentMutationsGQL = {
  UPDATE_PARENT: gql`
    mutation UpdateParent($input: UpdateProfileInput!) {
        UpdateParent(input: $input) {
            ... on ParentHttp {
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

export const parentMutationsGraphQL = {}
