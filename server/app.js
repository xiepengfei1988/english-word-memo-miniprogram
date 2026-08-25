﻿﻿﻿﻿const express = require("express");
const path = require("path");
const morgan = require("morgan");
const cors = require("cors");
const { envConfig } = require("./config/env");
const { corsOptions } = require("./config/cors");
const routes = require("./routes");
const { notFoundHandler, errorHandler } = require("./utils/errorHandle");

const app = express();

app.use(cors(corsOptions));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(envConfig.appEnv === "development" ? "dev" : "combined"));
app.use("/static", express.static(path.join(__dirname, "upload")));

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "server is running",
    timestamp: Date.now()
  });
});

app.use("/api/v1", routes);
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(envConfig.port, () => {
  console.log(`server started at http://localhost:${envConfig.port}`);
});
