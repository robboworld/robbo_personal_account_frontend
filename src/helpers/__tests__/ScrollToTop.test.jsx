import React from 'react'
import { act, render } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router-dom'

import ScrollToTop from '@/helpers/ScrollToTop'

let navigate
const Grab = () => {
  navigate = useNavigate()
  return null
}

const setup = () => {
  window.scrollTo = jest.fn()
  render(
    <MemoryRouter initialEntries={['/myclasses']}>
      <ScrollToTop />
      <Grab />
    </MemoryRouter>,
  )
  window.scrollTo.mockClear()
}

describe('ScrollToTop', () => {
  it('opens a new section at the top', () => {
    setup()
    act(() => navigate('/licenses'))
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('leaves Back and Forward to the browser', () => {
    setup()
    act(() => navigate('/licenses'))
    window.scrollTo.mockClear()
    act(() => navigate(-1))
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('leaves anchors and query-only changes alone', () => {
    setup()
    act(() => navigate('/#about'))
    expect(window.scrollTo).not.toHaveBeenCalled()
    act(() => navigate('/myclasses?tab=2'))
    window.scrollTo.mockClear()
    act(() => navigate('/myclasses?tab=3'))
    expect(window.scrollTo).not.toHaveBeenCalled()
  })
})
