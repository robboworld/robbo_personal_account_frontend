import { gql } from '@apollo/client'

import { graphQLClient } from '@/graphQL'

export const unitAdminQuerysGQL = {
  GET_UNIT_ADMIN_BY_ID: gql`
    query GetUnitAdminById($unitAdminId: String!) {
      GetUnitAdminById(unitAdminId: $unitAdminId) {
        ... on UnitAdminHttp {
          userHttp {
            id
            lastname
            firstname
            middlename
            nickname
            email
            createdAt
            role
          }
        }
        ... on Error {
          message
        }
      }
    }
  `,
}

export const unitAdminQuerysGraphQL = {
  GetUnitAdminById(unitAdminId) {
    return graphQLClient.query({
      query: unitAdminQuerysGQL.GET_UNIT_ADMIN_BY_ID,
      variables: unitAdminId,
    })
  },
}
