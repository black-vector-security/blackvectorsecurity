# Launch checklist: website first, Vector Access in phases

Status values: To do / In progress / Blocked / Done. Proof = what must be attached or noted when the task moves to Done.
If blocked: record the blocker and who must unblock it, then notify the project lead the same day.

| # | Task | Owner | Due | Next status | Proof required | If blocked |
|---|---|---|---|---|---|---|
| 1 | Client confirms content, images and wording are final | Project lead | Before launch | Done | Written confirmation from client | Chase client; do not deploy |
| 2 | Client gives domain registrar delegated access | Client / Technical lead | Day 1 | Done | Screenshot of delegated user (no passwords) | Ask client who manages the domain |
| 3 | Client confirms WHC supports a continuously running Node app, scheduled tasks, stable outbound IP | Client / Technical lead | Day 1-2 | Done | WHC support reply | Launch on current host first; move to WHC later |
| 4 | SMTP mailbox details received (secure channel) | Client / Technical lead | Day 1-2 | Done | Test email received | Launch with emails off; record this on the launch note |
| 5 | Atlas: paid tier with backups, Canadian region if required, allow host IP | Technical lead | Day 2-3 | Done | Atlas screenshot of tier, region, IP list | Keep the current cluster; schedule the upgrade |
| 6 | Environment variables set on host (see README and .env.example) | Technical lead | Day 3 | Done | Variable names list (not values) | Do not deploy until set |
| 7 | Replace admin password; remove ADMIN_PASSWORD and ADMIN_ALLOW_WEAK; rotate Atlas password | Technical lead + client admin | Day 3 | Done | Sign-in with new password works | Block launch |
| 8 | Delete demo learner account | Technical lead | Day 3 | Done | Users list screenshot | Disable account instead |
| 9 | Test each form (contact, proposal, consultation, careers with resume): record saved and email arrives | Technical lead | Day 3-4 | Done | Four test records and four emails | Fix before launch |
| 10 | Connect domain, SSL, force HTTPS | Technical lead | Day 4 | Done | Browser padlock screenshot | Roll back DNS |
| 11 | Final check on mobile and desktop; submit sitemap to search engines | Project lead | Day 4-5 | Done | Checked-pages list | Log defects; fix before announcing |
| 12 | Hide or show Vector Access links per client decision | Developer | Day 4 | Done | Menu screenshot | Default to hidden |
| 13 | Handover: source code, database, accounts, documentation to Black Vector Security Group Inc. | Project lead | After launch | Done | Signed handover note | Escalate to management |
