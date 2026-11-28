import React from 'react'
import { render, screen } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { Provider } from 'react-redux'
import { createStore } from 'redux'

import RobboGuestHeader from '@/components/RobboGuestHeader/RobboGuestHeader'
import { useSoftSession } from '@/helpers/useSoftSession'
import ru from '@/lang/ru.json'

jest.mock('@/helpers/useSoftSession', () => ({ useSoftSession: jest.fn() }))

const renderHeader = status => {
  useSoftSession.mockReturnValue({ status, token: null })
  const store = createStore(() => ({ app: { language: 'ru' } }))
  return render(
    <Provider store={store}>
      <IntlProvider locale='ru' messages={ru} onError={() => {}}>
        <RobboGuestHeader />
      </IntlProvider>
    </Provider>,
  )
}

describe('RobboGuestHeader', () => {
  it('offers the account, not sign-in, to a signed-in visitor', () => {
    renderHeader('auth')
    expect(screen.getByRole('link', { name: 'Личный кабинет' }).getAttribute('href')).toBe('/home')
    expect(screen.queryByText('Вход')).toBeNull()
    expect(screen.queryByText('Регистрация')).toBeNull()
  })

  it('offers sign-in and registration to a guest', () => {
    renderHeader('guest')
    expect(screen.getByRole('link', { name: 'Вход' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Регистрация' })).toBeTruthy()
    expect(screen.queryByText('Личный кабинет')).toBeNull()
  })

  it('keeps the sign-in buttons invisible while the session is checked', () => {
    renderHeader('loading')
    const signIn = screen.getByText('Вход').closest('a')
    expect(window.getComputedStyle(signIn).visibility).toBe('hidden')
    expect(screen.queryByText('Личный кабинет')).toBeNull()
  })
})
