import { randomUUID } from "node:crypto";
import { db, published } from "../../data";
import { reviewTopics } from "../../settings";
import { clean, input, reply } from "../input";

export const runtime = "nodejs";

export function GET() {
  return reply({reviews: published()});
}

export async function POST(request: Request) {
  const data = await input(request, "review", 12);
  if (data instanceof Response) return data;
  const name = clean(data.name, 40);
  const comment = clean(data.comment, 500);
  const topic = clean(data.topic, 40);
  const rating = Number(data.rating);
  if (!name || comment.length < 10 || !reviewTopics.includes(topic) || data.consent !== true ||
    !Number.isInteger(rating) || rating < 1 || rating > 5 || data.website) {
    return reply({error:"Choose a rating, write a short review and agree to display it."},400);
  }
  db().prepare("INSERT INTO reviews(id,name,comment,topic,rating,created) VALUES(?,?,?,?,?,?)")
    .run(randomUUID(),name,comment,topic,rating,Date.now());
  return reply({state:"Pending"},201);
}
