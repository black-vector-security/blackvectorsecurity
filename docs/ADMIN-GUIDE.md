# Black Vector Security: Administrator Guide

For authorized administrators. Do not share your sign-in details with anyone. Each person has their own account.

## Signing in
1. Open your website address followed by `/admin`.
2. Enter your email and password. After 20 minutes of inactivity you are signed out automatically.
3. Change your password the first time you sign in: Account > Account Settings.

## Checking inquiries sent through the website
Open **Leads** in the left menu. Every submission is saved here even if an email notification fails.

| Section | What it contains | Email notification goes to |
|---|---|---|
| Proposal Requests | Request a Proposal form | clientservices@blackvectorsecurity.com |
| Consultation Requests | Security Consulting form, with the suggested specialist profile | clientservices@blackvectorsecurity.com |
| Contact Inquiries | Contact page messages | info@blackvectorsecurity.com |
| Career Inquiries | Applications, legal status in Canada, resume download | admin@blackvectorsecurity.com |

For each record you can:
- Open it to read all details.
- Change the **Status** (New, Contacted, Under Review, and so on) and add **Internal notes**.
- Search by name, organization, email or city, and filter by status, province or date.
- **Export CSV** (administrators only). Every export is recorded in the Activity Log.

## Recruiters
A Recruiter account sees only Career Inquiries. It can read applications, update their status and download resumes. It cannot see client inquiries or other sections.

## Users and roles
Account > **Users & Roles**: create accounts (Learner, Recruiter, Admin), change roles, disable or re-enable accounts, reset passwords. Leave the password blank when creating an account and the person receives a one-time link by email to choose their own. **Email link** sends a one-time reset link to an existing user, for example after a password-help request. Changing a role, disabling an account or resetting a password signs that person out immediately.

## Training (Vector Access)
Learners sign in at `/training` and see only the courses assigned to them. Everything below is under the **Training** group in the admin menu.

**Build a course, in this order**
1. **LMS Courses > New:** Title (required), Description, Category, Status, Passing score % (default 70), Max quiz attempts (default 3). Leave Status as **draft** while building; learners cannot see drafts.
2. **Course Modules (optional):** sections inside a course. Pick the course, add a title and an order number.
3. **Lessons > New** (one per lesson): choose the course (and module), add a title and the lesson text, set **Order** (1, 2, 3) and tick **Required for completion** if the learner must finish it. An optional **Video link** plays inside the lesson page when it is a YouTube, Vimeo (unlisted works) or direct .mp4/.webm link over https; any other https link opens as a "Watch video" button. An optional **Resource link** opens as a button.
4. **Quizzes > New:** choose the course and add questions with their options, marking the correct one. A course has one quiz, taken after the lessons.
5. **Publish:** open the course in LMS Courses and set Status to **published** (use **archived** to retire a course and keep the history).
6. **Assignments > New:** choose the learner and the course. A learner sees only assigned, published courses.

**Track results:** **Training Progress** shows each learner's lessons, best score, attempts, progress and completion date, and can be exported. **Training Announcements** posts a message to the learner dashboard.

**Common fixes:** a learner cannot see a course (check it is published and assigned); a learner is out of quiz attempts (raise Max quiz attempts on the course); a learner forgot the password (Users & Roles > Email link); someone leaves (disable the account, do not delete it, so records are kept).

**Not supported yet:** uploading a course package (SCORM, H5P or an interactive video with quizzes inside it). Quizzes are the course-level quiz only. Scoping this separately.

## Activity Log (authorized administrators only)
Account > **Activity Log** shows sign-ins (successful and failed), account and role changes, record edits and deletions, downloads, exports and training results, each with date, time, user and IP address.
- Records are kept for 24 months and cannot be edited or deleted.
- Filter by user, action, result and date, and **Export CSV** for archiving.
- **Verify integrity** checks that no entry has been altered or removed.

## Good practice
- Use a long, unique password and never reuse it elsewhere.
- Sign out on shared computers.
- Do not paste sensitive records into emails or chat. Download only what you need.
