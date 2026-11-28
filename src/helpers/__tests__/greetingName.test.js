import { greetingName } from '@/helpers/greetingName'

describe('greetingName', () => {
  it.each([
    ['surname first, three words', { fullName: 'Демо Петя Иванович' }, false, 'Петя'],
    ['extra spaces', { fullName: '  Демо   Петя  Иванович ' }, false, 'Петя'],
    ['two words: order unknown', { fullName: 'Аня Демо' }, false, ''],
    ['one word', { fullName: 'Демо' }, false, ''],
    ['four words', { fullName: 'Анна Мария Демо Иванова' }, false, ''],
    ['no name', {}, false, ''],
    ['kid account: first word', { fullName: 'Ваня П.' }, true, 'Ваня'],
    [
      'kid account, three words: still the first',
      { fullName: 'Ваня Петров Иванович' },
      true,
      'Ваня',
    ],
    [
      'explicit first name wins',
      { firstname: 'Пётр', fullName: 'Демо Петя Иванович' },
      false,
      'Пётр',
    ],
  ])('%s', (_, profile, isKid, want) => {
    expect(greetingName(profile, isKid)).toBe(want)
  })
})
