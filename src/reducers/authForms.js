import { handleActions } from 'redux-actions'

import {
  BACKUP_LOGIN_FORM,
  BACKUP_LOGIN_FORM_BEGIN,
} from '@/actions/authForms'

const defaultLoginFormData = {
  formFields: {
    emailOrUsername: '',
    password: '',
  },
  errors: {},
}

const INITIAL_STATE = {
  loginFormData: defaultLoginFormData,
  shouldBackupLogin: false,
}

export default handleActions(
  {
    [BACKUP_LOGIN_FORM](state) {
      return { ...state, shouldBackupLogin: true }
    },
    [BACKUP_LOGIN_FORM_BEGIN](state, action) {
      return {
        ...state,
        loginFormData: { ...action.payload },
        shouldBackupLogin: false,
      }
    },
  },
  INITIAL_STATE,
)
