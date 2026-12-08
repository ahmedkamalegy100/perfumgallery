# WhatsApp Cloud API Setup

## 1. File placement

Put `whatsappCloudApi.js` here in your backend project:
```
backend/utils/whatsappCloudApi.js
```

Replace your existing `backend/routes/products.js` with the updated version provided.

## 2. Add to your `.env` file (backend root)

```
WHATSAPP_PHONE_NUMBER_ID=1147648235099797
WHATSAPP_ACCESS_TOKEN=your_token_here
WHATSAPP_TEMPLATE_NAME=restock_notification
WHATSAPP_TEMPLATE_LANG=en_US
```

- `WHATSAPP_PHONE_NUMBER_ID` — from Meta App Dashboard > WhatsApp > API Setup (yours: `1147648235099797`, or your production number's ID once registered)
- `WHATSAPP_ACCESS_TOKEN` — paste your token directly here, NOT in chat or any file you commit to git
- Make sure `.env` is in your `.gitignore`

## 3. IMPORTANT: regenerate any token you've shared

If you pasted an access token in chat earlier, go back to Meta App Dashboard > WhatsApp > API Setup and click "Generate token" again to invalidate the old one.

## 4. Phone number normalization

The `normalizePhone()` function in `whatsappCloudApi.js` currently assumes **Egyptian phone numbers** (converts a leading "0" to "20" country code), matching your sample customer "+201023794469" / "01005566757" format. If you ever sell to customers outside Egypt, this function needs updating — let me know and I'll adjust it to detect country codes more generally, or to require customers to enter their number with country code on the NotifyMe form.

## 5. Template must be APPROVED before this works

Until Meta approves `restock_notification`, calls to the Cloud API will fail with an error like "template not found" or "not approved". The code is built to automatically fall back to the `wa.me` manual-link flow when this happens — so nothing breaks, customers just won't get auto-sent messages until approval comes through.

Check approval status: WhatsApp Manager > Message templates > look for "Approved" status next to `restock_notification`.

## 6. Testing checklist

1. ✅ Template approved
2. ✅ `.env` has `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN` set
3. ✅ Payment method added in WhatsApp Manager (required for business-initiated messages, even in testing — though Meta gives free conversation credits)
4. Restart your backend server (`.env` changes require restart)
5. Trigger a restock from Admin Dashboard for a product with a pending notify request
6. Check terminal logs — you should see:
   ```
   ✓ WhatsApp Cloud API message sent directly to <customer> (msg id: ...)
   ```
7. Customer should receive the WhatsApp message automatically — no manual click needed
8. The "Notify customers via WhatsApp" popup modal in Admin Dashboard should NOT appear anymore for that customer (since whatsappLink stays null when Cloud API succeeds)

## 7. If you're still using the temporary access token

It expires every 24 hours. You'll see errors like "Error validating access token" in your backend logs after expiry. To fix permanently, set up a System User token (no expiry) — let me know when you're ready and I'll walk you through Business Settings > System Users.
