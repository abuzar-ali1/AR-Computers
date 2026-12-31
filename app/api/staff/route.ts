import { timingSafeEqual } from "node:crypto";
import { db, inbox } from "../../data";
import { stages } from "../../settings";
import { clean, input, reply } from "../input";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await input(request, "staff", 60);
  if (body instanceof Response) return body;
  const key = process.env.AR_STAFF_KEY;
  if (!key || key.length < 24) return reply({error:"Set a private staff key on the server to open this inbox."},503);
  const expected = Buffer.from("Bearer " + key);
  const supplied = Buffer.from(request.headers.get("authorization") || "");
  if (supplied.length !== expected.length || !timingSafeEqual(expected,supplied)) {
    return reply({error:"Check your staff key."},401);
  }
  if (body.action === "status") {
    const status = stages.find(stage => stage === body.status);
    if (!status) return reply({error:"Select a valid status."},400);
    const result = db().prepare("UPDATE requests SET status=?,updated=? WHERE ref=?")
      .run(status,Date.now(),clean(body.ref,25));
    if (!result.changes) return reply({error:"Request not found."},404);
  } else if (body.action === "moderate") {
    const state = clean(body.state,15);
    if (!["Published","Hidden","Pending"].includes(state)) return reply({error:"Select a review action."},400);
    const result = db().prepare("UPDATE reviews SET state=? WHERE id=?").run(state,clean(body.id,40));
    if (!result.changes) return reply({error:"Review not found."},404);
  } else if (body.action !== "list") return reply({error:"Unknown action."},400);
  return reply(inbox());
}
