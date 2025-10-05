// // const SITES = []
// // siteconfig.js
// module.exports = {
//   nflcom: {
//     url: "https://www.nfl.com/scores/",
//     selectors: {
//       game: ".nfl-c-matchup-strip",
//       homeTeam: ".nfl-c-matchup-strip__team--home .nfl-c-matchup-strip__team-abbreviation",
//       awayTeam: ".nfl-c-matchup-strip__team--away .nfl-c-matchup-strip__team-abbreviation",
//       score: ".nfl-c-matchup-strip__team-score",
//       status: ".nfl-c-matchup-strip__status"
//     }
//   }
// };
const SITES = [
  {
    "key"    : "nfl",
    "name"   : "NFL.com",
    "url"    : "https://www.nfl.com/scores/",
    "method" : "api",
    "fetcher": "nflFetcher",
    "notes"  : "Official NFL site. JSON endpoints power schedules, box scores, play-by-play, and stats. Most reliable source."
  },
  {
    "key"    : "espn",
    "name"   : "ESPN NFL",
    "url"    : "https://www.espn.com/nfl/scoreboard",
    "method" : "playwright",
    "fetcher": "espnFetcher",
    "notes"  : "Page scripts expose JSON via window.__espn... object. Good for structured scores, stats, rosters."
  },
  {
    "key"    : "foxsports",
    "name"   : "Pro football reference",
    "url"    : "https://www.foxsports.com/nfl/scores",
    "method" : "playwright",
    "fetcher": "foxsportsFetcher",
    "notes"  : "HTML tables + JSON requests for live game updates. Good for real-time scores."
  },
  {
    "key"    : "pfr",
    "name"   : "Pro Football Reference",
    "url"    : "https://www.pro-football-reference.com/",
    "method" : "cheerio",
    "fetcher": "pfrFetcher",
    "notes"  : "Clean HTML tables. Excellent for historical stats, player logs, advanced metrics."
  },
  
];

module.exports = SITES;
