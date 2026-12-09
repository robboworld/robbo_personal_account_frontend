import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Button,
  Checkbox,
  Empty,
  Input,
  List,
  Space,
  Spin,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd'
import { useIntl, FormattedMessage } from 'react-intl'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FolderOpenOutlined, SearchOutlined, UserOutlined } from '@ant-design/icons'

import { listLmsUsers, searchLmsUsers } from '@/api/users'
import {
  PROFILE_PAGE_ROUTE,
  STUDENT,
  TEACHER,
  SUPER_ADMIN,
  USER_ROLE_MESSAGE_IDS,
} from '@/constants'
import { apiErrorMessage } from '@/helpers/apiErrorMessage'
import { AdminUserContentDrawer } from '@/components/AdminUserContent'
import {
  GlassPanel,
  HeroInner,
  HeroLead,
  HeroPanel,
  HeroTitle,
  PageContent,
  Stagger,
  staggerContainer,
  staggerItem,
} from '@/components/AccountShell'

const { Text } = Typography

const roleFromHit = hit => {
  if (typeof hit?.role === 'number') {
    return hit.role
  }
  return STUDENT
}

// ?user=<id> opens the content drawer, so a link can point straight at it.
const CONTENT_PARAM = 'user'

// Without a query the page lists everyone newest first, PAGE_SIZE at a time.
const PAGE_SIZE = 50
const SEARCH_LIMIT = 30

/** Account status from the API; an older API without `status` only knows the LMS flag. */
export const statusFromHit = hit => {
  if (hit?.status === 'banned' || hit?.status === 'inactive' || hit?.status === 'active') {
    return hit.status
  }
  return hit?.isActive === false ? 'inactive' : 'active'
}

// LMS is_active=0 alone is "not activated" (usually an unconfirmed email); only an LK ban is "banned".
const StatusTag = ({ status }) => {
  if (status === 'banned') {
    return (
      <Tag color='error'>
        <FormattedMessage id='users_moderation.badge_banned' />
      </Tag>
    )
  }
  if (status === 'inactive') {
    return (
      <Tooltip title={<FormattedMessage id='users_moderation.badge_inactive_hint' />}>
        <Tag color='warning'>
          <FormattedMessage id='users_moderation.badge_inactive' />
        </Tag>
      </Tooltip>
    )
  }
  return (
    <Tag color='success'>
      <FormattedMessage id='users_moderation.badge_active' />
    </Tag>
  )
}

const UserModerationPage = () => {
  const intl = useIntl()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const contentUserId = searchParams.get(CONTENT_PARAM) || ''
  // Name for the drawer title; a bare deep link shows the id instead.
  const [contentUser, setContentUser] = useState(null)
  const [query, setQuery] = useState('')
  const [includeInactive, setIncludeInactive] = useState(true)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const timerRef = useRef(null)
  const reqRef = useRef(0)

  // An empty query lists the newest users; otherwise search.
  const runSearch = useCallback(
    async (text, inactive) => {
      const q = String(text || '').trim()
      setLoading(true)
      setLoadingMore(false)
      setHasMore(false)
      const reqId = ++reqRef.current
      try {
        const results = q
          ? await searchLmsUsers(q, SEARCH_LIMIT, { includeInactive: inactive })
          : await listLmsUsers({ limit: PAGE_SIZE, includeInactive: inactive })
        if (reqId === reqRef.current) {
          setItems(results)
          setHasMore(!q && results.length === PAGE_SIZE)
        }
      } catch (e) {
        if (reqId === reqRef.current) {
          setItems([])
          message.error(apiErrorMessage(e, intl))
        }
      } finally {
        if (reqId === reqRef.current) {
          setLoading(false)
        }
      }
    },
    [intl],
  )

  const loadMore = async () => {
    const last = items[items.length - 1]
    if (!last) {
      return
    }
    setLoadingMore(true)
    const reqId = ++reqRef.current
    try {
      const results = await listLmsUsers({ limit: PAGE_SIZE, beforeId: last.id, includeInactive })
      if (reqId === reqRef.current) {
        setItems(prev => [...prev, ...results])
        setHasMore(results.length === PAGE_SIZE)
      }
    } catch (e) {
      if (reqId === reqRef.current) {
        message.error(apiErrorMessage(e, intl))
      }
    } finally {
      if (reqId === reqRef.current) {
        setLoadingMore(false)
      }
    }
  }

  // Users show up as soon as the page opens. Mount-only: runSearch changes only with the locale.
  useEffect(() => {
    runSearch('', includeInactive)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    },
    [],
  )

  // Re-query when returning to the tab so ban badges stay in sync with LMS/ES. Not once more pages
  // of the list are loaded: that would throw them away along with the scroll position.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState !== 'visible') {
        return
      }
      if (query.trim() || items.length <= PAGE_SIZE) {
        runSearch(query, includeInactive)
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [query, includeInactive, items.length, runSearch])

  const onQueryChange = value => {
    setQuery(value)
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }
    timerRef.current = setTimeout(() => {
      runSearch(value, includeInactive)
    }, 300)
  }

  const onToggleInactive = checked => {
    setIncludeInactive(checked)
    runSearch(query, checked)
  }

  const openContent = hit => {
    setContentUser({ username: hit.username, fullName: hit.fullName })
    setSearchParams(
      prev => {
        const next = new URLSearchParams(prev)
        next.set(CONTENT_PARAM, String(hit.id))
        return next
      },
      { replace: true },
    )
  }

  const closeContent = () => {
    setContentUser(null)
    setSearchParams(
      prev => {
        const next = new URLSearchParams(prev)
        next.delete(CONTENT_PARAM)
        return next
      },
      { replace: true },
    )
  }

  const openProfile = hit => {
    navigate(PROFILE_PAGE_ROUTE, {
      state: {
        userId: hit.id,
        userRole: roleFromHit(hit),
      },
    })
  }

  return (
    <PageContent>
      <motion.div variants={staggerContainer} initial='hidden' animate='show'>
        <HeroPanel variants={staggerItem}>
          <HeroInner>
            <HeroTitle>
              <FormattedMessage id='users_moderation.title' />
            </HeroTitle>
            <HeroLead>
              <FormattedMessage id='users_moderation.lead' />
            </HeroLead>
          </HeroInner>
        </HeroPanel>

        <Stagger variants={staggerItem}>
          <GlassPanel>
            <Space orientation='vertical' size='middle' style={{ width: '100%' }}>
              <Input
                allowClear
                size='large'
                prefix={<SearchOutlined />}
                value={query}
                onChange={e => onQueryChange(e.target.value)}
                placeholder={intl.formatMessage({ id: 'users_moderation.search_placeholder' })}
              />
              <Checkbox
                checked={includeInactive}
                onChange={e => onToggleInactive(e.target.checked)}>
                <FormattedMessage id='users_moderation.show_banned' />
              </Checkbox>

              {loading ? (
                <div style={{ textAlign: 'center', padding: 24 }}>
                  <Spin />
                </div>
              ) : null}

              {!query.trim() ? (
                <Text type='secondary'>
                  <FormattedMessage id='users_moderation.hint' />
                </Text>
              ) : null}

              {!loading && items.length === 0 ? (
                <Empty description={intl.formatMessage({ id: 'users_moderation.empty' })} />
              ) : null}

              {!loading && items.length > 0 ? (
                <List
                  dataSource={items}
                  renderItem={hit => {
                    const roleId =
                      USER_ROLE_MESSAGE_IDS[roleFromHit(hit)] || USER_ROLE_MESSAGE_IDS[STUDENT]
                    return (
                      <List.Item
                        actions={[
                          <Button
                            key='content'
                            icon={<FolderOpenOutlined />}
                            onClick={() => openContent(hit)}>
                            <FormattedMessage id='user_content.open' />
                          </Button>,
                          <Button
                            key='open'
                            type='primary'
                            icon={<UserOutlined />}
                            onClick={() => openProfile(hit)}>
                            <FormattedMessage id='users_moderation.open_profile' />
                          </Button>,
                        ]}>
                        <List.Item.Meta
                          title={
                            <Space wrap>
                              <Text strong>{hit.username}</Text>
                              <StatusTag status={statusFromHit(hit)} />
                              {roleFromHit(hit) === SUPER_ADMIN || roleFromHit(hit) === TEACHER ? (
                                <Tag>
                                  <FormattedMessage id={roleId} />
                                </Tag>
                              ) : (
                                <Tag>
                                  <FormattedMessage id={roleId} />
                                </Tag>
                              )}
                            </Space>
                          }
                          description={
                            <Space orientation='vertical' size={0}>
                              {hit.email ? <Text type='secondary'>{hit.email}</Text> : null}
                              {hit.fullName ? <Text type='secondary'>{hit.fullName}</Text> : null}
                            </Space>
                          }
                        />
                      </List.Item>
                    )
                  }}
                />
              ) : null}

              {!loading && hasMore ? (
                <div style={{ textAlign: 'center' }}>
                  <Button loading={loadingMore} onClick={loadMore}>
                    <FormattedMessage id='users_moderation.load_more' />
                  </Button>
                </div>
              ) : null}
            </Space>
          </GlassPanel>
        </Stagger>
      </motion.div>

      <AdminUserContentDrawer userId={contentUserId} user={contentUser} onClose={closeContent} />
    </PageContent>
  )
}

export default UserModerationPage
