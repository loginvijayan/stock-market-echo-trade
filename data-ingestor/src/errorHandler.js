// errorHandler.js - Centralized error handler for ingestion
import logger from './logger.js';

export function handleError(err, context = '') {
  logger.error({ message: err.message, stack: err.stack, context });
}
