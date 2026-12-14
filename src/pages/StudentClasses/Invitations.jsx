import React, { useCallback, useEffect, useState } from 'react'
import { Button, List, Popconfirm, Space, Typography, message } from 'antd'
import { FormattedMessage, useIntl } from 'react-intl'

import * as api from '@/api/teacherClass'
import { apiErrorMessage } from '@/helpers/apiErrorMessage'

const { Text } = Typography

/**
 * Classes a teacher invited this student to by email. Nobody is put in a class on a teacher's
 * word: the student joins here, or declines. Nothing shows while there are none.
 */
const Invitations = ({ onJoined }) => {
  const intl = useIntl()
  const [items, setItems] = useState([])
  const [busyId, setBusyId] = useState('')

  const load = useCallback(async () => {
    try {
      const { data } = await api.listStudentInvitations()
      setItems(data.items || [])
    } catch {
      // The classes themselves still load; the invitations come back on the next visit.
      setItems([])
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const accept = async invitation => {
    setBusyId(invitation.id)
    try {
      await api.acceptInvitation(invitation.id)
      message.success(intl.formatMessage({ id: 'student_class.join_success' }))
      onJoined?.()
    } catch (e) {
      message.error(apiErrorMessage(e, intl, 'student_class.join_error'))
    } finally {
      setBusyId('')
      load()
    }
  }

  const decline = async invitation => {
    setBusyId(invitation.id)
    try {
      await api.declineInvitation(invitation.id)
      message.success(intl.formatMessage({ id: 'student_class.invitation_declined' }))
    } catch (e) {
      message.error(apiErrorMessage(e, intl, 'errors.generic'))
    } finally {
      setBusyId('')
      load()
    }
  }

  if (!items.length) return null

  return (
    <List
      data-testid='class-invitations'
      style={{ marginBottom: 24 }}
      bordered
      header={
        <Text strong>
          <FormattedMessage id='student_class.invitations_title' />
        </Text>
      }
      dataSource={items}
      renderItem={inv => (
        <List.Item
          actions={[
            <Button
              key='accept'
              type='primary'
              loading={busyId === inv.id}
              disabled={!!busyId && busyId !== inv.id}
              onClick={() => accept(inv)}>
              <FormattedMessage id='student_class.invitation_accept' />
            </Button>,
            <Popconfirm
              key='decline'
              title={intl.formatMessage(
                { id: 'student_class.invitation_decline_confirm' },
                { name: inv.className },
              )}
              okText={intl.formatMessage({ id: 'student_class.invitation_decline' })}
              cancelText={intl.formatMessage({ id: 'common.cancel' })}
              onConfirm={() => decline(inv)}>
              <Button disabled={!!busyId}>
                <FormattedMessage id='student_class.invitation_decline' />
              </Button>
            </Popconfirm>,
          ]}>
          <Space orientation='vertical' size={0}>
            <Text>{inv.className}</Text>
            {inv.invitedByName ? (
              <Text type='secondary'>
                <FormattedMessage
                  id='student_class.invitation_from'
                  values={{ name: inv.invitedByName }}
                />
              </Text>
            ) : null}
          </Space>
        </List.Item>
      )}
    />
  )
}

export default Invitations
