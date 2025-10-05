

const { chromium } = require("playwright");
const cheerio = require("cheerio");

async function scrapeGames() {
  const browser = await chromium.launch({ headless: true }); // set false if you want to see browser
  const page = await browser.newPage();

  try {
    await page.goto("https://www.pro-football-reference.com/years/2025/games.htm", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });

    // Get page HTML and remove comments (PFR hides tables inside comments)
    const content = await page.content();
    const uncommented = content.replace(/<!--/g, "").replace(/-->/g, "");

    const $ = cheerio.load(uncommented);
    const games = [];

    $(".game_summary").each((i, el) => {
      const date = $(el).find("tr.date td").text().trim();

      const rows = $(el).find("tr").not(".date");
      const awayRow = rows.eq(0);
      const homeRow = rows.eq(1);

      const awayTeam = awayRow.find("td a").first().text().trim();
      const homeTeam = homeRow.find("td a").first().text().trim();

      const awayScore = awayRow.find("td.right").first().text().trim();
      const homeScore = homeRow.find("td.right").first().text().trim();

      // Status → could be "Final", "Preview", "Q4", "OT", or game time
      let status =
        homeRow.find("td.right").last().text().trim() ||
        awayRow.find("td.right.gamelink a").text().trim();

      games.push({
        date,
        awayTeam,
        awayScore,
        homeTeam,
        homeScore,
        status,
      });
    });

    console.log("Scrape finished at:", new Date().toLocaleTimeString());
    console.table(games);

    await browser.close();
  } catch (err) {
    console.error("Error scraping:", err);
    await browser.close();
  }
}

// Run immediately once
scrapeGames();

// Repeat every 5 minutes (300,000 ms)
setInterval(scrapeGames, 5 * 60 * 1000);
