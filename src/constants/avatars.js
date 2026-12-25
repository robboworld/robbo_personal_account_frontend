export const AVATAR_CATALOG = [
  { id: 'ava1', src: '/avatars/ava1.png', labelKey: 'customization.avatar.ava1' },
  { id: 'ava2', src: '/avatars/ava2.png', labelKey: 'customization.avatar.ava2' },
  ...[3, 4, 5, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].map(number => ({
    id: `ava${number}`,
    src: `/avatars/ava${number}.svg`,
    labelKey: `customization.avatar.ava${number}`,
  })),
]

export const AVATAR_IDS = AVATAR_CATALOG.map(item => item.id)

export const isValidAvatarId = id => typeof id === 'string' && AVATAR_IDS.includes(id)

export const getAvatarSrc = id => {
  if (!isValidAvatarId(id)) {
    return null
  }
  return AVATAR_CATALOG.find(item => item.id === id)?.src ?? null
}
