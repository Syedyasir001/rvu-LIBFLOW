'use strict';
const cron = require('node-cron');
const FineService = require('../services/fineService');

function initCronJobs() {
  console.log('Background CRON jobs initialized.');

  cron.schedule('0 0 * * *', async () => {
    await FineService.updateOverdueRecords();
  });
}

module.exports = initCronJobs;
