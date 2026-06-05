export const fmt = {
  currency: (n: number) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XAF', minimumFractionDigits: 0 }).format(n),
  date: (s: string) => {
    if (!s) return '—';
    return new Date(s).toLocaleDateString('fr-FR');
  },
  number: (n: number) => new Intl.NumberFormat('fr-FR').format(n),
};

// Retourne des sx MUI (backgroundColor + color) pour les chips de statut
export const statutColor: Record<string, { backgroundColor: string; color: string }> = {
  EN_ATTENTE: { backgroundColor: '#FEF3C7', color: '#92400E' },
  PAYEE:      { backgroundColor: '#D1FAE5', color: '#065F46' },
  ANNULEE:    { backgroundColor: '#FEE2E2', color: '#991B1B' },
};

export const statutLabel: Record<string, string> = {
  EN_ATTENTE: 'En attente',
  PAYEE:      'Payée',
  ANNULEE:    'Annulée',
};
