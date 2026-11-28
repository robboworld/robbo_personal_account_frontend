import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/**
 * A new section opens at its top. Left alone: Back/Forward (the browser puts the page where it
 * was), links to an anchor (#about on the landing) and a change of the query only (filters).
 */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()

  useEffect(() => {
    if (navigationType === 'POP' || hash) {
      return
    }
    window.scrollTo(0, 0)
    // Only the path matters: hash and navigationType are read for the change that just happened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  return null
}

export default ScrollToTop
