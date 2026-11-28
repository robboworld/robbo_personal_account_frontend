/**
 * The name to greet someone by, or '' to greet without a name. The LMS keeps one full-name field
 * and does not check the word order, so the first word may be a surname:
 * - a kid account: the first word (the teacher types the child's name, "Ваня" or "Ваня П.");
 * - exactly three words: the middle one, the name in "Фамилия Имя Отчество";
 * - anything else: no name, rather than greet by a surname.
 * An explicit first name, when the profile has one, wins.
 */
export function greetingName({ firstname, fullName } = {}, isKid = false) {
  const explicit = String(firstname || '').trim()
  if (explicit) {
    return explicit
  }
  const words = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (isKid) {
    return words[0] || ''
  }
  return words.length === 3 ? words[1] : ''
}
