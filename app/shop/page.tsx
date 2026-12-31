import { Store } from "../store";
import { connection } from "next/server";
export const metadata = {title:"Computers, parts & accessories | AR Computers Lahore"};
export default async function Shop() {
  // Render the category from the current URL on the first paint.
  await connection();
  return <Store active="shop"/>;
}
