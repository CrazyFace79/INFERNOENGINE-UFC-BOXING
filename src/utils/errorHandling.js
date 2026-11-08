import { logError } from '@/config/logging';

/**
 * Provides a user-friendly error message based on the error type.
 * Supports English and Spanish.
 * @param {Error|any} error - The error object.
 * @param {'en'|'es'} lang - The current language.
 * @returns {string} A user-friendly error message.
 */
export const getFriendlyErrorMessage = (error, lang = 'en') => {
  const messages = {
    en: {
      network: 'A network error occurred. Please check your connection and try again.',
      server: 'The server is currently unavailable. Please try again later.',
      unauthorized: 'You are not authorized to perform this action.',
      notFound: 'The requested resource could not be found.',
      unknown: 'An unexpected error occurred. Our team has been notified.',
    },
    es: {
      network: 'Ocurrió un error de red. Por favor, comprueba tu conexión e inténtalo de nuevo.',
      server: 'El servidor no está disponible en este momento. Por favor, inténtalo de nuevo más tarde.',
      unauthorized: 'No tienes autorización para realizar esta acción.',
      notFound: 'No se pudo encontrar el recurso solicitado.',
      unknown: 'Ocurrió un error inesperado. Nuestro equipo ha sido notificado.',
    },
  };

  if (error?.message?.includes('Failed to fetch')) {
    return messages[lang].network;
  }
  if (error?.status === 401 || error?.status === 403) {
    return messages[lang].unauthorized;
  }
  if (error?.status === 404) {
    return messages[lang].notFound;
  }
  if (error?.status >= 500) {
    return messages[lang].server;
  }

  return messages[lang].unknown;
};

/**
 * A centralized function to handle errors from various parts of the application.
 * It logs the error and can be extended to show notifications.
 * @param {Error|any} error - The error object.
 * @param {object} context - Additional context about where the error occurred.
 */
export const handleError = (error, context = {}) => {
  logError(error, context);

  // Here you could also trigger a global toast notification, e.g.,
  // import { toast } from '@/components/ui/use-toast';
  // const friendlyMessage = getFriendlyErrorMessage(error, 'en');
  // toast({ title: 'Error', description: friendlyMessage, variant: 'destructive' });
};