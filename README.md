# AR Computers

This is the Next.js storefront for AR Computers in Hafeez Center, Lahore. It collects repair bookings, custom PC briefs, product quote requests and general enquiries. Prices, availability and appointment times require staff confirmation.

## Run locally

Use a recent Node.js release with built-in `node:sqlite`. This project was tested with Node 26.15.1. The Next.js app and package lock are in this directory.

```powershell
npm.cmd ci
npm.cmd run dev
```

For production, run `npm.cmd run build`, then `npm.cmd run start`. To check the code, run `npm.cmd run lint` and `npm.cmd run typecheck`.

## Receive and manage requests

1. Open [the staff inbox](http://127.0.0.1:3000/staff). Use the value of `AR_STAFF_KEY` in the private `.env.local` file. A new installation needs its own randomly generated key of at least 24 characters. Keep it private.
2. Review the request details in the inbox. Confirm any quoted price or appointment with the customer directly. For ARFIX10, verify that this is the customer's first repair and apply 10% to the labour charge only. Parts cost stays unchanged.
3. Change the request status in the dropdown. Customers can look it up with their reference and the original phone number at [Track your request](http://127.0.0.1:3000/repairs#track).
4. Open Reviews to publish or hide submissions. Labelled samples appear only when no published reviews are available. Select Lock when finished.

The inbox shows the latest 250 entries per section. Refresh the inbox for new requests. WhatsApp links prepare a message and leave sending to the customer. There are no automatic notifications or online payments.

## Replace preview content

- Use `.env.example` as a guide for `.env.local`. Preserve the existing private key. Set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the shop's international number, including the country code. Set `NEXT_PUBLIC_SHOP_LOCATION` to the confirmed unit and floor. Rebuild and restart after changing public settings.
- The example product selection, options and search data are in `app/catalog.ts`. Illustrative WebP images are in `public/images`.
- Replace the labelled example reviews through moderation, or set the `exampleReviews` array in `app/settings.ts` to `[]` before launch if no approved reviews are available.

## Storage

Use a Node server with a persistent writable directory. The app stores customer information and reviews in `.ar-data/store.sqlite` by default. Set `AR_DATA_DIR` to choose a private storage directory outside the public folder. Keep the database and environment files out of source control. Back up the database before moving servers.
