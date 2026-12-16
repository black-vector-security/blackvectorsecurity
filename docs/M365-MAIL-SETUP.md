# Microsoft 365 mail setup for the Black Vector website

Purpose: let the website send email as two shared mailboxes, and nothing else.

| Mailbox | Used for |
|---|---|
| noreply@blackvectorsecurity.com | Applicant confirmations, staff invitations and one-time password links, internal form notifications |
| clientservices@blackvectorsecurity.com | Anything addressed to a client (reserved; used for client-facing messages) |

The app can send as these two mailboxes only. It cannot read mail, and it is denied for every other mailbox. This is enforced in Exchange Online with Role Based Access Control for Applications.
Reference: https://learn.microsoft.com/en-au/graph/auth-limit-mailbox-access (confirm the commands against the current page before running them).

Requires a Microsoft 365 administrator with Entra application rights and the Exchange Administrator role. Allow 30 to 45 minutes with a BizzOne developer on the call.

## Step 1: Register the app (Microsoft Entra admin center)
1. Entra ID > App registrations > New registration. Name: `Black Vector Website Mailer`. Supported account types: this organization only. No redirect URI.
2. Copy the **Application (client) ID** and **Directory (tenant) ID**.
3. Certificates & secrets > New client secret. Choose the longest allowed expiry and set a calendar reminder to renew it before it expires.
4. **Do not** add or consent to the Microsoft Graph `Mail.Send` permission in API permissions. That would apply to every mailbox. Access is granted in Step 2 instead.

## Step 2: Limit the app to the two mailboxes (Exchange Online PowerShell)
Replace the placeholders in capitals. `ENTERPRISE_APP_OBJECT_ID` is the Object ID of the app under Entra ID > Enterprise applications.

```powershell
Connect-ExchangeOnline
New-ServicePrincipal -AppId APP_ID -ObjectId ENTERPRISE_APP_OBJECT_ID -DisplayName "Black Vector Website Mailer"
New-ManagementScope -Name "BV-Website-Mailboxes" -RecipientRestrictionFilter "PrimarySmtpAddress -eq 'noreply@blackvectorsecurity.com' -or PrimarySmtpAddress -eq 'clientservices@blackvectorsecurity.com'"
New-ManagementRoleAssignment -App APP_ID -Role "Application Mail.Send" -CustomResourceScope "BV-Website-Mailboxes"
```

## Step 3: Verify (must pass before launch)
```powershell
Test-ServicePrincipalAuthorization -Identity APP_ID -Resource noreply@blackvectorsecurity.com        # expect InScope = True
Test-ServicePrincipalAuthorization -Identity APP_ID -Resource clientservices@blackvectorsecurity.com  # expect InScope = True
Test-ServicePrincipalAuthorization -Identity APP_ID -Resource admin@blackvectorsecurity.com           # expect InScope = False
Test-ServicePrincipalAuthorization -Identity APP_ID -Resource info@blackvectorsecurity.com            # expect InScope = False
```
Keep a screenshot of the results. Changes can take up to an hour to apply.

## Step 4: Give the website the three values
Enter these in the hosting environment settings yourself (or during a screen-share). Never send them in a message.

```
GRAPH_TENANT_ID=<directory (tenant) ID>
GRAPH_CLIENT_ID=<application (client) ID>
GRAPH_CLIENT_SECRET=<client secret value>
```
Optional: `MAIL_FROM_SYSTEM` and `MAIL_FROM_CLIENT` if the mailbox addresses ever change.

## Notes
- Sent messages are not copied into the shared mailboxes' Sent Items.
- Replies to noreply@ are not monitored. Applicant emails say so.
- Renew the client secret before it expires, or emails stop.
- Recipients are not restricted by this setup. If you also want the app limited in who it can email, add a mail-flow rule in the Exchange admin center.
