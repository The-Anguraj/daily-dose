# Turning on student accounts

The Study Space can save each student's progress to an account (Google, or
email and password) so it opens on any phone or laptop. This uses Google
Firebase on its free Spark plan. Until `js/firebase-config.js` is filled in,
the site works exactly as before, with profiles saved only on each device.

About 15 minutes in the [Firebase console](https://console.firebase.google.com):

1. **Create a project.** Click *Add project* and name it, for example
   `daily-dose`. Google Analytics isn't needed.
2. **Add a web app.** On the project's home page, click the web icon `</>`.
   Give it a nickname, leave *Firebase Hosting* unticked, then click
   *Register app*. Keep the `firebaseConfig` it shows for step 7.
3. **Turn on sign-in.** Go to *Build → Authentication → Get started →
   Sign-in method*.
   - Enable **Google** and choose a support email.
   - Enable **Email/Password**. Leave *Email link* off.
4. **Allow the website.** Under *Authentication → Settings → Authorized
   domains*, click *Add domain* and enter `the-anguraj.github.io`.
5. **Create the database.** Go to *Build → Firestore Database → Create
   database*. Choose **production mode** and the location `asia-south1
   (Mumbai)`. The location can't be changed later.
6. **Publish the rules.** In *Firestore Database → Rules*, replace everything
   with the contents of [`firestore.rules`](firestore.rules), then click
   *Publish*. Without them, sign-in works but nothing can be saved.
7. **Paste the config.** In [`js/firebase-config.js`](../js/firebase-config.js),
   replace `window.DD_FIREBASE_CONFIG = null;` with the values from step 2:

   ```js
   window.DD_FIREBASE_CONFIG = {
     apiKey: "AIza...",
     authDomain: "daily-dose-xxxxx.firebaseapp.com",
     projectId: "daily-dose-xxxxx",
     appId: "1:1234567890:web:abc123"
   };
   ```

   Commit and push. The sign-in page shows *Continue with Google* once GitHub
   Pages has rebuilt.

These values are meant to be public: every visitor's browser needs them.
Student data is protected by the rules from step 6, which let each student
read and write only their own documents.

## Worth doing too

- **Name shown to students.** In *Project settings → General*, set the
  *Public-facing name* to `Daily Dose`. It appears in the Google sign-in window
  and in emails. *Authentication → Templates* lets you edit the
  email-verification and password-reset emails.
- **Lock the key to your site.** In the [Google Cloud
  console](https://console.cloud.google.com/apis/credentials), open *Browser
  key (auto created by Firebase)*. Under *Application restrictions*, choose
  *Websites* and add both `https://the-anguraj.github.io/*` and
  `https://YOUR-PROJECT.firebaseapp.com/*`. The second one is needed for the
  Google sign-in window.

## Free plan limits

The Spark plan allows 50,000 reads, 20,000 writes and 20,000 deletes a day,
plus 1 GiB of storage. Sign-in with Google or email is free.

The site keeps its usage low:
- A student's changes upload within 5 seconds, but only the parts that changed.
- Other devices' changes are fetched when the dashboard opens, then at most
  once a minute. That check counts one read per saved item, about 15–20 per
  student.

If a daily limit is reached, students keep studying and their progress waits
on their device until the next day.

## How it works

- `js/cloud.js` signs students in with Firebase Authentication and syncs over
  Firestore's REST API, so the large Firestore library isn't loaded.
- Each account has `users/{uid}` (name, avatar, exam, language, goal) and
  `users/{uid}/keys/{key}`: one document per study item such as notes, tests
  and streak.
- Document Vault files never leave the device.
- If the same item changed on two devices, the newer change wins.
- Deleting an account in *Edit profile → Delete account* removes the sign-in
  and everything saved in it.
