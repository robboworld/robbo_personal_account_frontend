import { gql } from '@apollo/client'

import { USER_PROFILE_FIELDS } from '@/graphQL/fragments/userProfileFields'

export const teacherMutationsGQL = {
  UPDATE_TEACHER: gql`
    mutation UpdateTeacher($input: UpdateProfileInput!) {
        UpdateTeacher(input: $input) {
            ... on TeacherHttp {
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

export const teacherMutationsGraphQL = {}
