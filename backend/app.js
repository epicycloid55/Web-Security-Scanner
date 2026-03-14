const express = require("express");
const cors = require("cors");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const scanRoutes = require("./routes/scanRoutes");
const { scanOnce } = require("./services/scanService");
const { getScan, listScans } = require("./db/historyStore");

const app = express();

// Security & middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "200kb" }));
app.use(express.urlencoded({ extended: true, limit: "200kb" }));

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

// Views & static
app.set("views", path.join(__dirname, "../dashboard/views"));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "../dashboard/public")));

// API
app.use("/api/scan", scanRoutes);

// Pages
app.get("/", (req, res) => {
  res.render("index");
});

app.get("/history", (req, res) => {
  const scans = listScans({ limit: 20 });
  res.render("history", { scans });
});

app.post("/scan", async (req, res) => {
  const { url } = req.body;
  try {
    const result = await scanOnce(url);
    res.redirect(`/report/${result.id}`);
  } catch (err) {
    res.status(400).render("index", { error: err.message });
  }
});

app.get("/report/:id", (req, res) => {
  const scan = getScan(req.params.id);
  if (!scan) return res.status(404).send("Report not found");
  res.render("report", { result: scan });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running: http://localhost:${PORT}`);
});