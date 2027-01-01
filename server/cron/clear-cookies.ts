import { defineCronHandler } from '#nuxt/cron';
import logger from '#server/utils/logger';
import { clearExpiredCookies } from '~~/server/utils/db';

export default defineCronHandler('hourly', async () => {
  logger.info('Will clear expired cookies.');
  await clearExpiredCookies();
  logger.info('Cleared expired cookies.');
});
