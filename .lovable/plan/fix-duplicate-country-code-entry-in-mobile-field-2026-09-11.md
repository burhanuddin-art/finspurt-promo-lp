# Fix duplicate country-code entry in mobile field

## Problem
The mobile input displays a fixed **+91** prefix. Some users type their number beginning with **91** anyway, so the stored value becomes `+9191XXXXXXXX` and fails the Indian mobile regex.

## Solution
Update the mobile input normalisation in `src/components/LeadForm.tsx` so that, after stripping non-digits, any leading **91** is removed before the value is truncated to 10 digits and prefixed with **+91**.

### Implementation steps
1. Modify the `onChange` handler for the mobile input:
   - Strip all non-digits.
   - If the resulting string starts with `91`, remove those two digits.
   - Take the first 10 remaining digits.
   - Store as `+91{digits}`.
2. Keep the existing Zod schema (`^\+91[6-9]\d{9}$`) and the "10-digit mobile number" placeholder unchanged.
3. Run `bun run build` to verify the change compiles.

## Outcome
Users who type `9876543210` and users who type `919876543210` will both end up with the valid normalised value `+919876543210`.