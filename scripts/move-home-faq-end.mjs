import { config } from "dotenv";
import { MongoClient } from "mongodb";

config({ path: ".env.local" });

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.MONGODB_DB || "ilmworld");

const home = await db.collection("pages").findOne({ path: "/" });
if (!home?.sections) throw new Error("Home page missing");

const faqs = home.sections.filter((section) => section.type === "faq");
if (faqs.length === 0) throw new Error("No FAQ section on home");

const rest = home.sections.filter((section) => section.type !== "faq");
const sections = [...rest, ...faqs];

await db.collection("pages").updateOne(
  { _id: home._id },
  { $set: { sections, updatedAt: new Date().toISOString() } },
);

console.log(
  "Home sections:",
  sections.map((section, index) => `${index}:${section.type}`).join(" | "),
);

await client.close();
