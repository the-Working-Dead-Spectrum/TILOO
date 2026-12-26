export function useBackupFormat() {
  const formatSize = (bytes?: number): string => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} o`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} Go`;
  };

  const getStatusColor = (status: 'success' | 'failed' | 'in_progress'): string => {
    switch (status) {
      case 'success': return 'success';
      case 'failed': return 'error';
      case 'in_progress': return 'warning';
    }
  };

  const getStatusLabel = (status: 'success' | 'failed' | 'in_progress'): string => {
    switch (status) {
      case 'success': return 'Réussie';
      case 'failed': return 'Échouée';
      case 'in_progress': return 'En cours';
    }
  };

  return {
    formatSize,
    getStatusColor,
    getStatusLabel
  };
}
