## What's broken

The quiz's investible-surplus list and the API's accepted list no longer match.

When "Rs. 1 - 5 Lac" was added as a new option on the thank-you quiz, the validation list in `src/routes/api/public/lead.ts` was not updated — it still only accepts "Rs. 5 - 10 Lac" and above. Any lead that picks the first option is rejected with a 400 before anything is sent, so it never reaches Google Sheets or Zoho.

Two things make it look like *all* leads are failing:

- The rejection happens silently — the browser call ignores errors and the user still sees the success screen.
- Since the form was split into landing page (details) + thank-you page (3 questions), nothing is submitted until the third answer. Anyone who drops off mid-quiz is never recorded at all.

## Fix

1. Add "Rs. 1 - 5 Lac" to the accepted surplus values in the lead API so the quiz and API agree. No other schema, Zoho mapping, or Sheets logic changes.
2. Make the mismatch loud instead of silent: log the rejected value and reason on the server, and log the failed response in the browser so a future option change is visible immediately.
3. Verify end to end: submit a test lead choosing "Rs. 1 - 5 Lac" and confirm a 200 plus a row in the sheet and a lead in Zoho.

## Optional safety net (say if you want it)

Send the lead as soon as the landing-page details are filled, then update it after the questions. That way partial leads are still captured if someone abandons the quiz. This changes when data hits Zoho/Sheets, so it's off unless you ask for it.

## Technical detail

`src/routes/api/public/lead.ts` — extend the `surplus` enum in `leadSchema`; add the rejected payload value to the existing `console.error` on Zod failure. `src/routes/thank-you.tsx` — check `response.ok` on the `/api/public/lead` POST and log status plus body instead of the bare `.catch(() => {})`.
