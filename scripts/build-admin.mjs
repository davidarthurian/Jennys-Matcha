import { build } from "esbuild";
const users = process.env.ADMIN_EMAILS?.split(",").map(x =>
  x.trim().toLowerCase()
);
if (!users?.length || users.some(x => !/^[-\w.+]+@[\w.-]+\.[a-z]{2,}$/.test(x)))
  throw Error("Set ADMIN_EMAILS for the private script build.");
await build({
  entryPoints: ["scripts/dashboard.js"],
  bundle: true,
  target: "es2019",
  format: "iife",
  globalName: "Desk",
  minify: true,
  legalComments: "eof",
  banner: { js: 'var self={},navigator={appName:"Netscape"};' },
  footer: {
    js:
      "function doPost(e){return ContentService.createTextOutput(JSON.stringify(Desk.handle(e," +
      JSON.stringify(users) +
      "))).setMimeType(ContentService.MimeType.JSON)}",
  },
  outfile: "dist/PrivateAdmin.gs",
});
