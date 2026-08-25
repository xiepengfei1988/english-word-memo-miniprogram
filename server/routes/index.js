﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿﻿const express = require("express");
const bookRoutes = require("./bookRoutes");
const userRoutes = require("./userRoutes");
const wordRoutes = require("./wordRoutes");
const importRoutes = require("./importRoutes");
const resourceRoutes = require("./resourceRoutes");
const progressRoutes = require("./progressRoutes");
const favoriteRoutes = require("./favoriteRoutes");
const planRoutes = require("./planRoutes");
const { success } = require("../utils/response");
const { envConfig } = require("../config/env");

const router = express.Router();

router.get("/config/public", (req, res) => {
  res.json(
    success({
      uploadBaseUrl: "/static",
      ossBaseUrl: envConfig.ossCdnBaseUrl,
      demo: {
        version: envConfig.demoVersion,
        stage: envConfig.demoStage,
        grade: envConfig.demoGrade,
        term: envConfig.demoTerm,
        units: envConfig.demoUnits
      }
    })
  );
});

router.use("/books", bookRoutes);
router.use("/users", userRoutes);
router.use("/words", wordRoutes);
router.use("/imports", importRoutes);
router.use("/resources", resourceRoutes);
router.use("/progress", progressRoutes);
router.use("/favorites", favoriteRoutes);
router.use("/plans", planRoutes);

module.exports = router;
