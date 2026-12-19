// how each money choice reads inside a sentence
export const KIND_WORDS = {
  spend: { if: 'if the rent you save gets spent', short: 'If it gets spent', label: 'Spent' },
  fd: { if: 'if you invest the rent you save in an FD', short: 'If you put it in an FD', label: 'In an FD' },
  equity: { if: 'if you invest the rent you save in equity funds', short: 'If you put it in equity funds', label: 'In equity funds' },
}
// the other case shown beside the chosen one
export const otherKind = (kind) => (kind === 'spend' ? 'fd' : 'spend')

