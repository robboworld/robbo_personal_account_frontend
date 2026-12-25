import React from 'react'
import styled from 'styled-components'
import { FormattedMessage, useIntl } from 'react-intl'
import { useSelector } from 'react-redux'

import robboGuestTokens from '@/theme/robboGuestTokens'
import { HOME_PAGE_ROUTE, LK_SSO_WITH_LMS_ENABLED } from '@/constants'
import { lmsRegisterUrl, openEdxLoginUrlAtBuild } from '@/helpers/oidcSession'
import { changeLanguage } from '@/actions'
import { useActions } from '@/helpers/useActions'
import { getAppState } from '@/reducers/app'
import { useSoftSession } from '@/helpers/useSoftSession'

const Topbar = styled.header`
  position: sticky;
  top: 0;
  z-index: 1000;
  width: 100%;
  background: ${robboGuestTokens.topbarBg};
`

const Main = styled.div`
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 16px;
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  min-height: ${robboGuestTokens.topbarHeight};
  padding: 6px 20px;

  @media (max-width: 379px) {
    padding-inline: 10px;
    column-gap: 8px;
  }

  @media (min-width: 992px) {
    column-gap: 24px;
    padding: 6px 28px;
  }

  @media screen and (max-width: 991px) {
    min-height: ${robboGuestTokens.topbarHeightMobile};
    padding-top: calc(6px + env(safe-area-inset-top, 0px));
  }
`

const Leading = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
`

const BrandLink = styled.a`
  display: inline-flex;
  align-items: center;
  line-height: 1;
  text-decoration: none !important;
  color: #fff !important;

  &:hover,
  &:focus {
    opacity: 0.92;
    color: #fff !important;
    text-decoration: none !important;
  }

  &:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 3px;
    opacity: 1;
  }
`

const Wordmark = styled.span`
  color: #fff;
  font-family: ${robboGuestTokens.fontFamily};
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.1;
  text-transform: uppercase;

  @media screen and (max-width: 575.98px) {
    font-size: 22px;
  }
`

const Reg = styled.sup`
  font-size: 0.45em;
  font-weight: 700;
  margin-left: 0.06em;
  vertical-align: super;
`

const Trailing = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-shrink: 0;
`

const Actions = styled.div`
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 10px;
  margin: 0;

  @media (max-width: 379px) {
    gap: 6px;
  }
`

const TopbarBtn = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-height: 36px;
  height: 36px;
  padding: 0 22px;
  font-family: ${robboGuestTokens.fontFamily};
  font-size: 14px;
  font-weight: 600;
  line-height: 1.15;
  border-radius: 18px;
  white-space: nowrap;
  text-decoration: none !important;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;

  &:hover,
  &:focus {
    opacity: 0.94;
    text-decoration: none !important;
  }

  &:active {
    transform: scale(0.98);
  }

  &:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 2px;
  }

  @media screen and (max-width: 575.98px) {
    min-height: 30px;
    height: 30px;
    padding: 0 14px;
    font-size: clamp(11px, 3vw, 12.5px);
    border-radius: 14px;
  }

  @media (max-width: 379px) {
    padding-inline: 8px;
  }
`

const BtnSolid = styled(TopbarBtn)`
  color: ${robboGuestTokens.greenDark} !important;
  background-color: #fff;
  border: 1px solid transparent;
`

const BtnOutline = styled(TopbarBtn)`
  color: ${robboGuestTokens.greenDark} !important;
  background-color: #fff;
  border: 1px solid #fff !important;
`

const SignInButtons = styled.span`
  display: contents;

  & > * {
    visibility: ${({ $hidden }) => ($hidden ? 'hidden' : 'visible')};
  }
`

const loginHref = LK_SSO_WITH_LMS_ENABLED ? openEdxLoginUrlAtBuild() : '/login'
// Sign-up is only in the LMS.
const registerHref = lmsRegisterUrl()

// Same size as the sign-in buttons; outlined in white so it reads as secondary.
const LangToggle = styled(TopbarBtn).attrs({ as: 'button' })`
  min-width: 36px;
  padding: 0 12px;
  color: #fff !important;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.75);
  cursor: pointer;
`

const RobboGuestHeader = () => {
  const intl = useIntl()
  const { language } = useSelector(({ app }) => getAppState(app))
  const actions = useActions({ changeLanguage }, [])
  // Two interface languages: the toggle offers the other one.
  const nextLanguage = language === 'en' ? 'ru' : 'en'
  // The landing, explore and a public project use this header for guests and the signed-in alike.
  const session = useSoftSession()
  return (
    <Topbar role='banner'>
      <Main>
        <Leading>
          <BrandLink href='/' aria-label={intl.formatMessage({ id: 'guest_header.home_aria' })}>
            <Wordmark>
              <FormattedMessage id='guest_header.brand' />
              <Reg>®</Reg>
            </Wordmark>
          </BrandLink>
        </Leading>
        <Trailing>
          <Actions>
            <LangToggle
              type='button'
              lang={nextLanguage}
              aria-label={intl.formatMessage({ id: 'guest_header.switch_language' })}
              onClick={() => actions.changeLanguage(nextLanguage)}>
              <FormattedMessage id='guest_header.switch_language_short' />
            </LangToggle>
            {session.status === 'auth' ? (
              <BtnSolid href={HOME_PAGE_ROUTE}>
                <FormattedMessage id='guest_header.cabinet' />
              </BtnSolid>
            ) : (
              // Hidden, not absent, while the session is checked: the bar keeps its width and a
              // signed-in visitor never sees "Вход" flash.
              <SignInButtons $hidden={session.status === 'loading'}>
                <BtnSolid href={loginHref}>
                  <FormattedMessage id='guest_header.sign_in' />
                </BtnSolid>
                <BtnOutline href={registerHref}>
                  <FormattedMessage id='guest_header.sign_up' />
                </BtnOutline>
              </SignInButtons>
            )}
          </Actions>
        </Trailing>
      </Main>
    </Topbar>
  )
}

export default RobboGuestHeader
