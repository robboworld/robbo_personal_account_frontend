import { gql } from '@apollo/client'

import { graphQLClient } from '@/graphQL'

export const studentQuerysGQL = {
  GET_STUDENT_BY_ID: gql`
    query GetStudentById($studentId: String!) {
      GetStudentById(studentId: $studentId) {
        ... on StudentHttp {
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

  SEARCH_STUDENTS_BY_EMAIL: gql`
    query SearchStudentsByEmail($email: String!, $page: String!, $pageSize: String!) {
      SearchStudentsByEmail(email: $email, page: $page, pageSize: $pageSize) {
        ... on StudentHttpList {
          students {
            userHttp {
              id
              lastname
              firstname
              middlename
            }
          }
          countRows
        }
        ... on Error {
          message
        }
      }
    }
  `,
}

export const studentQuerysGraphQL = {
  GetStudentById(studentId) {
    return graphQLClient.query({
      query: studentQuerysGQL.GET_STUDENT_BY_ID,
      variables: studentId,
    })
  },

  SearchStudentsByEmail(email, parentId) {
    return graphQLClient.query({
      query: studentQuerysGQL.SEARCH_STUDENTS_BY_EMAIL,
      variables: {
        email,
        parentId,
      },
    })
  },
}
