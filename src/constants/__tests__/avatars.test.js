import fs from 'fs'
import path from 'path'

import { AVATAR_CATALOG, getAvatarSrc } from '@/constants/avatars'
import ru from '@/lang/ru.json'
import en from '@/lang/en.json'

it.each(AVATAR_CATALOG)('ships $id with an image and both labels', ({ id, src, labelKey }) => {
  expect(getAvatarSrc(id)).toBe(src)
  expect(fs.existsSync(path.join(__dirname, '../../../public', src))).toBe(true)
  expect(ru[labelKey]).toBeTruthy()
  expect(en[labelKey]).toBeTruthy()
})
