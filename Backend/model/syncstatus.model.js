const mongoose = require("mongoose");

const syncStatusSchema = new mongoose.Schema({
    syncing: { type: Boolean, default: false },
    countskip: { type: Number, default: 0 }
})
module.exports = mongoose.model("SyncStatus", syncStatusSchema);
