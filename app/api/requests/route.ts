import { createRequest, db } from "../../data";
import { kinds } from "../../settings";
import { clean, input, phoneNumber, reply } from "../input";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const data = await input(request, "request");
  if (data instanceof Response) return data;
  const phone = phoneNumber(data.phone);
  if (!phone) return reply({error:"Enter a valid phone number, including the area or mobile code."},400);
  if (data.action === "track") {
    const ref = clean(data.ref, 25).toUpperCase();
    const found = db().prepare("SELECT ref,kind,status,promo,updated FROM requests WHERE ref=? AND phone=?").get(ref, phone);
    return found ? reply(found) : reply({error:"Check the reference and the phone number used when you sent the request."},404);
  }
  const kind = kinds.find(value => value === data.kind);
  const name = clean(data.name, 70);
  const message = clean(data.message, 3500);
  if (!kind || !name || !message || data.consent !== true || data.website) {
    return reply({ error: "Enter your name, include a message and allow the shop to contact you." }, 400);
  }
  const ref = createRequest(kind, name, phone, message, data.claim === true);
  return reply({ref, status:"Received"}, 201);
}
