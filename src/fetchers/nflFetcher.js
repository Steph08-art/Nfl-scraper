



const { chromium } = require("playwright");
const fs = require("fs");

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 50 });
  const page = await browser.newPage();

  // Function to scrape scores
  const scrapeScores = async () => {
    try {
      console.log("⏳ Navigating to nfl.com/scores...");
      await page.goto("https://www.nfl.com/scores", { waitUntil: "domcontentloaded", timeout: 60000 });

      // Wait for the team blocks we know exist
      await page.waitForSelector("div.flex.items-center.gap-x-1", { timeout: 60000 });

      const games = await page.evaluate(() => {
        const results = [];
        const seen = new Set();

        function isVisible(el) {
          if (!el) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        }

        const text = (n) => (n && n.textContent ? n.textContent.trim() : "");

        // Helper: find record in parent container
        function findRecord(block) {
          if (!block) return "";
          const allTexts = Array.from(block.parentElement.querySelectorAll("*"))
            .map((n) => n.textContent.trim())
            .filter(Boolean);

          const recRaw = allTexts.find((t) => /^\d+-\d+(-\d+)?$/.test(t));
          if (!recRaw) return "";

          const parts = recRaw.split("-");
          const [w, l, t] = [parts[0] || "0", parts[1] || "0", parts[2] || "0"];
          return `${w} wins, ${l} losses, ${t} ties`;
        }

        const all = Array.from(document.querySelectorAll("*"));
        for (const el of all) {
          const teamBlocks = Array.from(el.querySelectorAll("div.flex.items-center.gap-x-1"));
          if (teamBlocks.length !== 2) continue;
          if (!isVisible(el)) continue;

          const awayName = text(teamBlocks[0].querySelector("span.sr-only"));
          const homeName = text(teamBlocks[1].querySelector("span.sr-only"));
          if (!awayName || !homeName) continue;

          const key = `${awayName}<>${homeName}`;
          if (seen.has(key)) continue;
          seen.add(key);

          let awayScore = "";
          let homeScore = "";

          const numericEls = Array.from(el.querySelectorAll("*"))
            .map((n) => ({ node: n, t: text(n) }))
            .filter((x) => /^\d+$/.test(x.t));
          if (numericEls.length === 2) {
            numericEls.sort((a, b) => a.node.getBoundingClientRect().left - b.node.getBoundingClientRect().left);
            awayScore = numericEls[0].t;
            homeScore = numericEls[1].t;
          } else {
            const findNumericIn = (block) => {
              const nodes = Array.from(block.querySelectorAll("*")).map((n) => text(n));
              const num = nodes.find((t) => /^\d+$/.test(t));
              return num || "";
            };
            awayScore = findNumericIn(teamBlocks[0]);
            homeScore = findNumericIn(teamBlocks[1]);
          }

          const possibleStatus = Array.from(el.querySelectorAll("*"))
            .map((n) => text(n))
            .filter((t) => t && /^(FINAL|LIVE|OT|[Qq][1-4]|[A-Za-z]{3}\s*\d{1,2}:\d{2}\s*(AM|PM)?|\d{1,2}:\d{2})/.test(t));
          const status = possibleStatus.length ? possibleStatus[0] : "TBD";

          results.push({
            awayTeam: awayName,
            homeTeam: homeName,
            awayScore: awayScore || "",
            homeScore: homeScore || "",
            status: status || "TBD",
            awayRecord: findRecord(teamBlocks[0]),
            homeRecord: findRecord(teamBlocks[1]),
          });
        }

        return results;
      });

      // ---- NEW: format the record strings to compact W-L-T ----
      function formatRecord(record) {
        if (!record) return "";
        // match "3 wins, 1 losses, 0 ties" (case-insensitive spacing tolerant)
        const m = record.match(/(\d+)\s*wins?,\s*(\d+)\s*losses?,\s*(\d+)\s*ties?/i);
        if (m) return `${m[1]}-${m[2]}-${m[3]}`;
        // fallback: if it's already raw "3-1" or "3-1-0"
        const r2 = record.match(/^(\d+)-(\d+)(?:-(\d+))?$/);
        if (r2) return `${r2[1]}-${r2[2]}-${r2[3] || "0"}`;
        return record;
      }

      const formattedGames = games.map(g => ({
        awayTeam: g.awayTeam,
        homeTeam: g.homeTeam,
        awayScore: g.awayScore,
        homeScore: g.homeScore,
        status: g.status,
        awayRecord: formatRecord(g.awayRecord),
        homeRecord: formatRecord(g.homeRecord),
      }));

      console.log(`\nScraped at: ${new Date().toLocaleTimeString()}`);
      console.table(formattedGames);

      fs.writeFileSync("games.json", JSON.stringify(formattedGames, null, 2));
    } catch (error) {
      console.error("Error scraping scores:", error);
    }
  };

  // Run immediately
  await scrapeScores();

  // Then run every 5 minutes
  setInterval(scrapeScores, 5 * 60 * 1000);
})();
