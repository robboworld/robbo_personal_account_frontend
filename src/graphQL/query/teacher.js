import { gql } from '@apollo/client'

import { graphQLClient } from '@/graphQL'

export const teacherQuerysGQL = {
  GET_TEACHER_BY_ID: gql`
    query GetTeacherById($teacherId: String!) {
      GetTeacherById(teacherId: $teacherId) {
        ... on TeacherHttp {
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

export const teacherQuerysGraphQL = {
  GetTeacherById(teacherId) {
    return graphQLClient.query({
      query: teacherQuerysGQL.GET_TEACHER_BY_ID,
      variables: teacherId,
    })
  },
}
