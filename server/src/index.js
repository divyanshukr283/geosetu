import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { initDataStore, getMode } from "./services/dataStore.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

import geoRoutes from "./routes/geoRoutes.js";
import villageRoutes from "./routes/villageRoutes.js";
import siteRoutes from "./routes/siteRoutes.js";
import servicesRoutes from "./routes/servicesRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import copilotRoutes from "./routes/copilotRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", dataMode: getMode(), timestamp: new Date().toISOString() });
});

app.use("/api", geoRoutes);
app.use("/api", villageRoutes);
app.use("/api", siteRoutes);
app.use("/api", servicesRoutes);
app.use("/api", dashboardRoutes);
app.use("/api", copilotRoutes);
app.use("/api", authRoutes);

const clientDistPath = path.join(__dirname, "../../client/dist");
app.use(express.static(clientDistPath));

app.get("*", (req, res, next) => {
  if (req.path === "/api" || req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(clientDistPath, "index.html"));
});

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 10000;

initDataStore()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`[server] Disaster Relocation API listening on port ${PORT}`);
      console.log(`[server] Data mode: ${getMode()}`);
    });
  })
  .catch((err) => {
    console.error("[server] Failed to initialize data store:", err);
    process.exit(1);
  });
