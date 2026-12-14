import { combineReducers } from 'redux'

import login from './login'
import authForms from './authForms'
import myProjects from './myProjects'
import projectPage from './projectPage'
import myCourses from './myCourses'
import coursePage from './coursePage'
import profile from './profile'
import app from './app'

export const rootReducer = combineReducers({
  login,
  authForms,
  myProjects,
  projectPage,
  myCourses,
  coursePage,
  profile,
  app,
})
