const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const SyncRouter = require("./routes/sync.route");
const path = require('path');
const CSVRouter = require("./routes/csv.route");
const UpdateRouter = require("./routes/updateproduct.route");
const ExportRouter = require("./routes/export.route");
const LoginRouter = require("./routes/login.route");
const WebhookRouter = require("./routes/webhook.route");
// require("./cron");
const dotenv = require("dotenv");
dotenv.config();

const app = express();
app.use(cors());
app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Connected to MongoDB");

        app.use("/", LoginRouter);
        app.use("/api", SyncRouter);
        app.use("/update", UpdateRouter);
        app.use('/api', CSVRouter);
        app.use('/exports', express.static(path.join(__dirname, 'public/exports')));
        app.use("/", ExportRouter);
        app.use("/webhook",WebhookRouter);

        app.listen(process.env.PORT, () => {
            console.log("Server started...");
        });
    })
    .catch((err) => {
        console.error("Failed to connect to MongoDB", err);
    });
