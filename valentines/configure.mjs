import {writeFileSync} from "node:fs";
const url = process.env.VALENTINES_API_URL?.trim();
if (url) {
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) || url === process.env.TURKEY_API_URL?.trim()) {
    throw Error("Provide a separate Valentine’s Apps Script web app URL.");
  }
  writeFileSync("public/valentines/config.js", "export default " + JSON.stringify(url) + ";\n");
}
