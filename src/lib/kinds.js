// how each money choice reads inside a sentence
export const KIND_WORDS = {
  spend: { if: 'if the rent you save gets spent', short: 'If the saving gets spent', label: 'Spent' },
  fd: { if: 'if you invest the rent you save in an FD', short: 'If you put it in an FD', label: 'In an FD' },
  equity: { if: 'if you invest the rent you save in equity funds', short: 'In equity funds', label: 'In equity funds' },
}
// the two other cases, shown beside the chosen one
export const otherKinds = (kind) => ['fd', 'spend', 'equity'].filter((k) => k !== kind)

