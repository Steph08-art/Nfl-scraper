



const { chromium } = require("playwright");

async function scrapeScores() {
  const browser = await chromium.launch({ headless: true }); // run headless for bot
  const page = await browser.newPage();

  try {
    await page.goto("https://www.espn.com/nfl/scoreboard", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });

    // ✅ Wait until at least one record or team is present
    await page.waitForSelector(".ScoreCell__TeamName", { timeout: 20000 });

    const games = await page.$$eval(".Card", (cards) => {
      const allGames = [];
      let currentDate = "";

      cards.forEach((card) => {
        const header = card.querySelector(".Card__Header__Title");
        if (header) {
          currentDate = header.textContent.trim();
        }

        const gameEls = card.querySelectorAll(".ScoreboardScoreCell");

        gameEls.forEach((gameEl) => {
          const teams = Array.from(
            gameEl.querySelectorAll(".ScoreCell__TeamName")
          ).map((el) => el.textContent.trim());

          const scores = Array.from(
            gameEl.querySelectorAll(
              ".ScoreCell__Score:not(.ScoreCell__Score--record)"
            )
          ).map((el) => el.textContent.trim());

          const awayScore = scores[0] || "";
          const homeScore = scores[1] || "";

          const time =
            gameEl.querySelector(".ScoreCell__Time")?.textContent.trim() || "";
          const network =
            gameEl.querySelector(".ScoreCell__Network")?.textContent.trim() ||
            "";

          allGames.push({
            date: currentDate,
            awayTeam: teams[0] || "",
            homeTeam: teams[1] || "",
            awayScore,
            homeScore,
            time,
            network,
          });
        });
      });

      return allGames;
    });

    console.clear();
    console.table(games);

    // ✅ Log timestamp
    const finishedAt = new Date().toLocaleString();
    console.log(`Scrape finished at: ${finishedAt}`);
  } catch (err) {
    console.error("Scraping failed:", err.message);
  } finally {
    await browser.close();
  }
}

// Run immediately, then every 5 minutes
scrapeScores();
setInterval(scrapeScores, 5 * 60 * 1000);
