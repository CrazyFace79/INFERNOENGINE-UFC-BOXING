/**
 * Service for exporting data to different formats.
 * This is a stub implementation.
 */

class ExportService {
  /**
   * Converts an array of prediction objects to a CSV string.
   * @param {Array<object>} predictions - The prediction data.
   * @returns {string} A CSV formatted string.
   */
  exportToCSV(predictions) {
    if (!predictions || predictions.length === 0) {
      return '';
    }
    
    const headers = Object.keys(predictions[0]).join(',');
    const rows = predictions.map(row => 
      Object.values(row).map(value => {
        if (typeof value === 'object' && value !== null) {
          return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
        }
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(',')
    );

    return [headers, ...rows].join('\n');
  }

  downloadCSV(predictions, filename = 'predictions.csv') {
    const csvString = this.exportToCSV(predictions);
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }
}

export const exportService = new ExportService();