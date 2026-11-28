import React from 'react'
import { render, screen } from '@testing-library/react'
import { Menu } from 'antd'
import { FolderOutlined, HomeOutlined } from '@ant-design/icons'

import { mapSidebarMenuItems } from '@/components/SideBar/sidebarMenu'
import { installMatchMedia } from '@/testUtils'

const items = [
  { key: 'home', label: 'Главная', icon: <HomeOutlined /> },
  { key: 'files', label: 'Мои файлы', icon: <FolderOutlined /> },
]

describe('sidebar menu icons', () => {
  it.each([
    ['expanded', false],
    ['collapsed', true],
  ])('%s: a screen reader gets the item text, not the icon name', (_, collapsed) => {
    installMatchMedia()
    render(
      <Menu
        mode='inline'
        inlineCollapsed={collapsed}
        items={mapSidebarMenuItems(items, collapsed)}
      />,
    )
    expect(screen.queryByRole('img', { name: 'home' })).toBeNull()
    expect(screen.queryByRole('img', { name: 'folder' })).toBeNull()
    expect(screen.getByRole('menuitem', { name: 'Главная' })).toBeTruthy()
    expect(screen.getByRole('menuitem', { name: 'Мои файлы' })).toBeTruthy()
  })
})
