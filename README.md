# Blood Donor Record Demo (Next.js)

A Next.js App Router sample website that displays a donor record, live **Age**, **BMI** (with WHO clinical scale), **Next blood donation date** (with recovery progress bar), donation history, and **Call / WhatsApp / Email** contact options—all loaded from a single JSON file. The included profile values are placeholders, not real donor information.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Updating the sample profile

Edit `data/blood-donation.json` and save—refresh the page to see your updated details immediately:

- `donor.bloodGroup`, `donor.rhFactor`, `donor.canDonateTo`, `donor.canReceiveFrom`: Update with your actual blood type and compatibility.
- `donor.dateOfBirth`: Used to calculate your **Age** automatically (`YYYY-MM-DD`).
- `donor.heightCm` and `donor.weightKg`: Used to calculate your **BMI** and category automatically.
- `eligibility.intervalDays`: Recovery window in days (set to `120` days by default; change to `90` if preferred). You can also set `nextDonationDateOverride` (`YYYY-MM-DD`) to override the calculated date.
- `donations`: Add your real donation dates, hospitals/blood banks, and volumes. The most recent date determines your **Next blood donation date**.
- `contact`: Phone number, WhatsApp number (country code + number without `+`), email, and availability hours.

## Live JSON API

Visit `/api/donor` while the server is running to inspect the parsed JSON together with the computed Age, BMI, and Next Blood Donation Date.
