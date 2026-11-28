
const express = require("express");
const axios = require("axios");

const app = express();
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "*");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});
const PORT = process.env.PORT || 7000;

const README =
  "https://raw.githubusercontent.com/TokuTV/TokuArchive/main/README.md";

const categories = {
  "kamen-rider": "Kamen Rider",
  "super-sentai": "Super Sentai",
  "ultraman": "Ultraman"
};

const manifest = {
  id: "community.tokuarchive",
  version: "1.0.0",
  name: "TokuArchive",
  description: "Kamen Rider, Super Sentai and Ultraman",
  resources: ["catalog"],
  types: ["series"],
  catalogs: Object.entries(categories).map(([id, name]) => ({
    type: "series",
    id,
    name
  })),
  idPrefixes: ["tokuarchive"]
};

let cache = null;
let cacheTime = 0;

async function getCatalogs() {
  if (cache && Date.now() - cacheTime < 600000) {
    return cache;
  }

  const response = await axios.get(README, {
    timeout: 20000
  });

  const lines = response.data.split(/\r?\n/);
  const result = {
    "kamen-rider": [],
    "super-sentai": [],
    "ultraman": []
  };

  let current = null;
  let year = "";

  for (const line of lines) {
    const heading = line.match(/^#\s+(.+)$/);

    if (heading) {
      current = Object.keys(categories).find(
        key => categories[key] === heading[1].trim()
      );
      year = "";
      continue;
    }

    if (!current) continue;

    const yearMatch = line.trim().match(/^\d{4}(?:-\d{4})?$/);

    if (yearMatch) {
      year = yearMatch[0];
      continue;
    }

    const item = line.match(/^-\s*(.+)$/);

    if (!item) continue;

    let name = item[1].trim();

    if (/Full Movie Link|Full Show Link/i.test(name)) {
      continue;
    }

    name = name
      .replace(/\s+Full Season Link$/i, "")
      .replace(/\s+Full Link$/i, "")
      .trim();

    if (!name) continue;

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    result[current].push({
      id: `tokuarchive:${current}:${slug}`,
      type: "series",
      name,
      releaseInfo: year,
      description: `${categories[current]} • ${year}`
    });
  }

  cache = result;
  cacheTime = Date.now();

  return result;
}

app.get("/manifest.json", (req, res) => {
  res.json(manifest);
});

app.get("/catalog/:type/:id.json", async (req, res) => {
  try {
    const catalogs = await getCatalogs();
    const metas = catalogs[req.params.id];

    if (req.params.type !== "series" || !metas) {
      return res.json({ metas: [] });
    }

    res.json({ metas });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ metas: [] });
  }
});

app.listen(PORT, () => {
  console.log(`TokuArchive running on port ${PORT}`);
});
