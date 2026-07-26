// GitHub GraphQL'den istatistikleri çekip synthwave temalı stats.svg üretir.
// GITHUB_TOKEN env değişkeni gerekir (Actions'ta github.token yeterli).

const LOGIN = "shlimazl31";

const query = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC) {
      totalCount
      nodes { stargazerCount forkCount }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      contributionCalendar { totalContributions }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `bearer ${process.env.GITHUB_TOKEN}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query, variables: { login: LOGIN } }),
});

const json = await res.json();
if (!res.ok || json.errors) {
  console.error(JSON.stringify(json.errors ?? json, null, 2));
  process.exit(1);
}

const u = json.data.user;
const stars = u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0);

const rows = [
  ["CONTRIBUTIONS (12 AY)", u.contributionsCollection.contributionCalendar.totalContributions, "#eaff00"],
  ["COMMITS", u.contributionsCollection.totalCommitContributions, "#00f0ff"],
  ["STARS", stars, "#eaff00"],
  ["FOLLOWERS", u.followers.totalCount, "#00f0ff"],
  ["PUBLIC REPOS", u.repositories.totalCount, "#eaff00"],
];

const rowSvg = rows
  .map(([label, value, color], i) => {
    const y = 82 + i * 26;
    return `
    <text x="26" y="${y}" font-size="13" fill="#f5f0ff" opacity="0.85" letter-spacing="1">${label}</text>
    <text x="310" y="${y}" font-size="15" font-weight="700" text-anchor="end" fill="${color}">${value}</text>`;
  })
  .join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 495 220" width="495" height="220" role="img" aria-label="GitHub stats of ${LOGIN}">
  <defs>
    <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#eaff00"/>
      <stop offset="0.55" stop-color="#ff2d95"/>
      <stop offset="1" stop-color="#7b2ff7"/>
    </linearGradient>
    <mask id="stripes">
      <rect width="495" height="220" fill="#fff"/>
      <g fill="#000">
        <rect x="350" y="118" width="140" height="4"/>
        <rect x="350" y="130" width="140" height="5"/>
        <rect x="350" y="144" width="140" height="6"/>
        <rect x="350" y="160" width="140" height="7"/>
      </g>
    </mask>
    <style>
      text { font-family: Consolas, 'Courier New', monospace; }
      .blink { animation: b 1s step-start infinite; }
      @keyframes b { 50% { opacity: 0; } }
      .tw1 { animation: tw 2.4s ease-in-out infinite; }
      .tw2 { animation: tw 3.2s ease-in-out 0.7s infinite; }
      @keyframes tw { 0%, 100% { opacity: 0.15; } 50% { opacity: 0.9; } }
    </style>
  </defs>
  <rect width="495" height="220" rx="8" fill="#0a0118"/>
  <rect x="1" y="1" width="493" height="218" rx="7" fill="none" stroke="#7b2ff7" stroke-width="2" opacity="0.5"/>
  <text x="26" y="42" font-size="19" font-weight="700" fill="#ff2d95" letter-spacing="3">GITHUB STATS<tspan class="blink" fill="#eaff00">_</tspan></text>
  <rect class="tw1" x="345" y="34" width="4" height="4" fill="#00f0ff"/>
  <rect class="tw2" x="390" y="58" width="3" height="3" fill="#f5f0ff"/>
  <rect class="tw1" x="455" y="42" width="4" height="4" fill="#ff2d95"/>
  <rect class="tw2" x="425" y="26" width="3" height="3" fill="#eaff00"/>
  <circle cx="420" cy="130" r="48" fill="url(#sun)" mask="url(#stripes)" opacity="0.92"/>
  <g stroke="#ff2d95" stroke-width="1" opacity="0.5">
    <line x1="420" y1="178" x2="340" y2="220"/>
    <line x1="420" y1="178" x2="395" y2="220"/>
    <line x1="420" y1="178" x2="450" y2="220"/>
    <line x1="420" y1="178" x2="495" y2="215"/>
  </g>
  <g stroke="#00f0ff" stroke-width="0.8" opacity="0.35">
    <line x1="330" y1="188" x2="495" y2="188"/>
    <line x1="330" y1="200" x2="495" y2="200"/>
    <line x1="330" y1="212" x2="495" y2="212"/>
  </g>
  ${rowSvg}
</svg>
`;

await import("node:fs/promises").then((fs) => fs.writeFile("stats.svg", svg));
console.log("stats.svg yazıldı:", rows.map(([l, v]) => `${l}=${v}`).join(", "));
