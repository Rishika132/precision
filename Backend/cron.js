const cron = require('node-cron');
const syncStatus = require('./model/syncstatus.model');
const {SyncProducts} = require("./controller/sync.controller");

const syncCron = cron.schedule(" */2 * * * *", async () => {
  let syncData = await syncStatus.findOne({}, '');
  let countskip = syncData?.countskip;
  if (countskip === 0 ) {
    console.log('cron');
    await syncStatus.findOneAndUpdate({}, { syncing: false });
  }
  await SyncProducts();
});
cron.schedule("* * * * * *", async () => {
  let syncData = await syncStatus.findOne({}, '');
  let syncing = syncData?.syncing;
  if (syncing) {
    syncCron.start();
  } else {
    syncCron.stop();
     await syncStatus.findOneAndUpdate({}, {countskip: 0})
  }
});


