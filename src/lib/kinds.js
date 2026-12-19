// How each money choice reads. "The difference" is what renting saves you each
// month against owning (EMI + upkeep + property tax − rent).
//   if:    a full clause, for sentences that stand alone
//   row:   after a number on a card ("5 years if you put it in an FD")
//   short: a row label
//   label: the money-choice button
export const KIND_WORDS = {
  fd: { if: 'if you put what renting saves you in an FD', row: 'if you put it in an FD', short: 'In an FD', label: 'FD' },
  spend: { if: 'if you spend what renting saves you', row: 'if you spend it', short: 'Spend it', label: 'Spend it' },
  equity: { if: 'if you invest what renting saves you in mutual funds', row: 'if you invest it in mutual funds', short: 'Mutual funds', label: 'Mutual funds' },
}
// the order the three cases are always listed in
export const KINDS = ['fd', 'spend', 'equity']
// the two other cases, shown beside the chosen one
export const otherKinds = (kind) => KINDS.filter((k) => k !== kind)
// a row's words after its number; a case that doesn't break even within the
// limit says so the same way everywhere
export const rowWords = (k, never, full = false) => `${KIND_WORDS[k][full ? 'if' : 'row']}${never ? ': renting wins' : ''}`
