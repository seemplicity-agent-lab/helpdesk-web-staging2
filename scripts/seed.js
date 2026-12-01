const fs = require("fs");
const path = require("path");
const parseArgs = require("minimist");

const args = parseArgs(process.argv.slice(2), { default: { count: 10, out: "seed-tickets.json" } });
const tickets = Array.from({ length: Number(args.count) }, (_, index) => ({
  id: index + 1,
  title: `Sample ticket ${index + 1}`,
  description: "Generated for local development.",
  status: index % 3 === 0 ? "closed" : "open",
  requester: `user${index + 1}@example.test`,
}));

fs.writeFileSync(path.resolve(args.out), JSON.stringify(tickets, null, 2));
console.log(`wrote ${tickets.length} tickets to ${args.out}`);
