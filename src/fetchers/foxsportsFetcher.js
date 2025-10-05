


const { chromium } = require("playwright");
const cheerio = require("cheerio");

async function scrapeScores() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto("https://www.foxsports.com/nfl/scores", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });

    const content = await page.content();
    const $ = cheerio.load(content);

    const games = [];

    $(".score-team-data").each((i, el) => {
      const teams = $(el).find(".score-team-row");

      const away = teams.eq(0);
      const home = teams.eq(1);

      const awayTeam = away.find(".score-team-name.team span").first().text().trim();
      const awayAbbr = away.find(".score-team-name.abbreviation span").text().trim();
      const awayRecord = away.find("sup").first().text().trim();
      const awayScore = away.find(".score-team-score .scores-text").text().trim() || "";

      const homeTeam = home.find(".score-team-name.team span").first().text().trim();
      const homeAbbr = home.find(".score-team-name.abbreviation span").text().trim();
      const homeRecord = home.find("sup").first().text().trim();
      const homeScore = home.find(".score-team-score .scores-text").text().trim() || "";

      let statusText = $(el).find(".score-game-status span").text().trim();
      if (!statusText) {
        statusText = $(el).find(".score-game-status").attr("class")?.replace("score-game-status", "").trim();
      }

      const broadcast = $(el).find(".score-team-pregame-info span").last().text().trim();

      games.push({
        awayTeam,
        awayAbbr,
        awayRecord,
        awayScore,
        homeTeam,
        homeAbbr,
        homeRecord,
        homeScore,
        status: statusText,
        broadcast,
      });
    });

    console.clear();

    // ✅ Show timestamp first
    console.log(`Scrape finished at: ${new Date().toLocaleString()}\n`);
    console.table(games);

  } catch (err) {
    console.error("Error scraping:", err.message, `at ${new Date().toLocaleString()}`);
  } finally {
    await browser.close();
  }
}

scrapeScores();
setInterval(scrapeScores, 5 * 60 * 1000);
