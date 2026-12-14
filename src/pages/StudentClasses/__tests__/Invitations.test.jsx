import React from 'react'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'

import StudentClassesPage from '@/pages/StudentClasses'
import * as api from '@/api/teacherClass'
import { useIsKidAccount } from '@/helpers/kidAccount'
import { renderPage } from '@/testUtils'

jest.mock('@/api/teacherClass', () => ({
  listStudentClasses: jest.fn(),
  listStudentAssignments: jest.fn(),
  listStudentInvitations: jest.fn(),
  acceptInvitation: jest.fn(),
  declineInvitation: jest.fn(),
  joinClass: jest.fn(),
  leaveClass: jest.fn(),
}))
jest.mock('@/helpers/kidAccount', () => ({
  ...jest.requireActual('@/helpers/kidAccount'),
  useIsKidAccount: jest.fn(() => false),
}))
jest.mock('@/utils/scratchEditor', () => ({ openScratchEditor: jest.fn() }))

beforeAll(() => {
  global.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

afterAll(() => {
  delete global.ResizeObserver
})

const invitation = { id: 'i1', classId: 'c1', className: '5А', invitedByName: 'Мария Ивановна' }

describe('Class invitations on the student classes page', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useIsKidAccount.mockReturnValue(false)
    api.listStudentClasses.mockResolvedValue({ data: { items: [] } })
    api.listStudentAssignments.mockResolvedValue({ data: { items: [] } })
    api.listStudentInvitations.mockResolvedValue({ data: { items: [invitation] } })
  })

  it('joins the class only when the student accepts', async () => {
    api.acceptInvitation.mockResolvedValue({ data: { id: 'c1' } })
    renderPage(<StudentClassesPage />)

    expect(await screen.findByTestId('class-invitations')).toBeTruthy()
    expect(screen.getByText('5А')).toBeTruthy()
    expect(screen.getByText('Приглашает: Мария Ивановна')).toBeTruthy()
    expect(api.acceptInvitation).not.toHaveBeenCalled()

    api.listStudentInvitations.mockResolvedValue({ data: { items: [] } })
    const list = screen.getByTestId('class-invitations')
    fireEvent.click(within(list).getByRole('button', { name: 'Вступить' }))
    await waitFor(() => expect(api.acceptInvitation).toHaveBeenCalledWith('i1'))
    // The class list reloads with the new class.
    await waitFor(() => expect(api.listStudentClasses).toHaveBeenCalledTimes(2))
    await waitFor(() => expect(screen.queryByTestId('class-invitations')).toBeNull())
  })

  it('declines after a confirmation', async () => {
    api.declineInvitation.mockResolvedValue({})
    renderPage(<StudentClassesPage />)

    fireEvent.click(await screen.findByText('Отклонить'))
    const confirm = await screen.findByText('Отклонить приглашение в класс «5А»?')
    expect(confirm).toBeTruthy()
    const buttons = screen.getAllByRole('button', { name: 'Отклонить' })
    fireEvent.click(buttons[buttons.length - 1])
    await waitFor(() => expect(api.declineInvitation).toHaveBeenCalledWith('i1'))
    expect(api.acceptInvitation).not.toHaveBeenCalled()
  })

  it('asks no kid account', async () => {
    useIsKidAccount.mockReturnValue(true)
    api.listStudentClasses.mockResolvedValue({ data: { items: [{ id: 'c2', displayName: '2Б' }] } })
    renderPage(<StudentClassesPage />)

    expect(await screen.findByText('2Б')).toBeTruthy()
    expect(screen.queryByTestId('class-invitations')).toBeNull()
    expect(api.listStudentInvitations).not.toHaveBeenCalled()
  })
})
