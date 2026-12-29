# Veda Tirth Puja

Run the backend's `npm run migrate` against the intended PostgreSQL database to create the catalogue and booking tables. The migration seeds 21 published offerings from the customer site's catalogue. Package and add-on prices are in INR. A valid backend admin session is required for the Tirth Puja and Puja Bookings screens.

| Method | Public path | Purpose |
| --- | --- | --- |
| GET | `/api/veda-tirth/pujas` | Published offerings. Accepts `destination`, `page` and `limit`. Results are in `data.items` with `data.total`. |
| GET | `/api/veda-tirth/pujas/:slug` | Published offering with packages. |
| GET | `/api/veda-tirth/pujas/addons` | Add-ons optionally filtered by `destination`. |
| POST | `/api/veda-tirth/pujas/bookings` | Durable booking request and public receipt. |
| POST | `/api/veda-tirth/pujas/enquiries` | Customer enquiry with no package, checkout, or price. |

The customer Puja enquiry form uses `POST /enquiries` with an `Idempotency-Key` UUID header. Send `pujaSlug`, `devoteeName`, `devoteePhone`, and optionally `pujaDate` (YYYY-MM-DD) and `message` (up to 500 characters). The receipt contains `enquiryId` and `status`. Enquiries appear in Admin → Tirth → Puja Bookings.

A booking POST requires an `Idempotency-Key` header containing a newly generated UUID for each intended booking. Repeat an uncertain submission with the same key and booking details. A different request using that key returns HTTP 409.

```json
{
  "pujaSlug": "published-puja-slug",
  "packageId": "package-from-offering",
  "mode": "in-person",
  "pujaDate": "2027-01-15",
  "slot": "morning",
  "devoteeName": "Example Devotee",
  "devoteePhone": "9000000000",
  "wish": "Sarva Kalyan / General",
  "attendeeCount": 2,
  "addonIds": []
}
```

Optional devotee fields are `devoteeEmail`, `gotra` and `familyMembers`. Online offerings that include Prasad require `delivery` with `name`, `phone`, `address`, `city` and `pincode`. In-person bookings can supply it for optional shipping if the offering includes Prasad. Pitru bookings require the `Pitru Shanti` wish and `pitru` with `name`, `relation` and optional `tithi`. Dosh bookings require `birth` with `date`, `place` and optional `time` in HH:mm format. A festival can use its configured date or accept a request with the date pending.

The server calculates the INR amount from the published package and add-ons for booking requests. A booking request returns a receipt containing `bookingId`, `status`, `amount`, `currency` and `paymentStatus`. Payment remains pending.

Admin routes are under `/api/admin/veda-tirth/pujas`. Use GET and POST on the base path, PUT on `/:id`, and PATCH on `/:id/status` with `draft`, `published` or `archived`. Use GET on `/bookings` and `/bookings/:id` and PATCH on `/bookings/:id/status`. Booking requests can be confirmed or cancelled. Confirmed bookings can be completed or cancelled.
