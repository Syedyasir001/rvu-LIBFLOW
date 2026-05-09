'use strict';
const cron = require('node-cron');
const FineService = require('../services/fineService');

function initCronJobs() {
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    console.log('Background CRON jobs initialized.');
  }

  cron.schedule('0 0 * * *', async () => {
    await FineService.updateOverdueRecords();
  });
}

module.exports = initCronJobs;
