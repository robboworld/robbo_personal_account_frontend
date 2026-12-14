import { gql } from '@apollo/client'

import { graphQLClient } from '@/graphQL'
import { USER_PROFILE_FIELDS } from '@/graphQL/fragments/userProfileFields'

export const studentMutationsGQL = {
  UPDATE_STUDENT: gql`
    mutation UpdateStudent($input: UpdateProfileInput!) {
        UpdateStudent(input: $input) {
            ... on StudentHttp {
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

export const studentMutationsGraphQL = {
  UpdateStudent(input) {
    return graphQLClient.mutate({
      mutation: studentMutationsGQL.UPDATE_STUDENT,
      variables: input,
    })
  },
}
