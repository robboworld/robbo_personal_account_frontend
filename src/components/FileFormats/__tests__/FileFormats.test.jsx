import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { IntlProvider } from 'react-intl'

import FileFormats from '@/components/FileFormats'
import { ALLOWED_FILE_EXTENSIONS, FILE_FORMAT_GROUPS, formatLabel } from '@/api/userFiles'
import ru from '@/lang/ru.json'
import en from '@/lang/en.json'

const open = () => {
  render(
    <IntlProvider locale='ru' messages={ru} onError={() => {}}>
      <FileFormats />
    </IntlProvider>,
  )
  fireEvent.click(screen.getByText('Какие файлы можно загрузить'))
  return screen.getByTestId('file-formats')
}

describe('FileFormats', () => {
  it('lists every extension the upload accepts, once, under its kind', () => {
    const list = open()
    expect(screen.getByRole('dialog').contains(list)).toBe(true)
    expect(
      screen
        .getByRole('button', { name: 'Какие файлы можно загрузить' })
        .parentElement.contains(list),
    ).toBe(false)
    const all = FILE_FORMAT_GROUPS.flatMap(g => g.extensions)
    expect(new Set(all).size).toBe(all.length)
    expect([...ALLOWED_FILE_EXTENSIONS].sort()).toEqual([...all].sort())
    for (const ext of all) {
      expect(list.textContent).toContain(formatLabel(ext))
    }
    expect(list.textContent).toContain('Проекты Scratch и ScratchJr')
    expect(list.textContent).toContain('FCStd')
  })

  it('names every group in both languages', () => {
    for (const group of FILE_FORMAT_GROUPS) {
      expect(ru[`my_files.format_group.${group.id}`]).toBeTruthy()
      expect(en[`my_files.format_group.${group.id}`]).toBeTruthy()
    }
  })

  it.each([
    ['ru', ru],
    ['en', en],
  ])('%s: the upload area itself names no formats', (_, messages) => {
    const hint = messages['my_files.upload_hint']
    const named = ALLOWED_FILE_EXTENSIONS.map(formatLabel).filter(f => hint.includes(f))
    expect(named).toEqual([])
  })
})
