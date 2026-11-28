const express = require("express");
const axios = require("axios");
const cheerio = require("cheerio");

const app = express();
const PORT = process.env.PORT || 7000;

const BASE = "https://github.com/TokuTV/TokuArchive";

const manifest = {
  id: "community.tokuarchive",
  version: "1.0.0",
  name: "TokuArchive",
  description: "Kamen Rider, Super Sentai and Ultraman",
  resources: ["catalog"],
  types: ["series"],
  catalogs: [
    { type: "series", id: "kamen-rider", name: "Kamen Rider" },
    { type: "series", id: "super-sentai", name: "Super Sentai" },
    { type: "series", id: "ultraman", name: "Ultraman" }
  ],
  idPrefixes: ["tokuarchive"]
};

app.get("/manifest.json", (req, res) => {
  res.json(manifest);
});

app.get("/catalog/:type/:id.json", async (req, res) => {
  res.json({ metas: [] });
});

app.listen(PORT, () => {
  console.log(`TokuArchive addon running on port ${PORT}`);
});
