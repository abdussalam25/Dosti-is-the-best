# Dosti website

## 1. Set up Firebase (free)
1. Go to https://console.firebase.google.com and create a project.
2. Add a **Web app** and copy its config into `js/firebase-config.js`.
3. Authentication > Sign-in method: enable **Google** and **Email/Password**.
4. Authentication > Settings > Authorized domains: add `localhost` and your live domain.

## 2. Run it
In this folder run `python -m http.server 8000` and open http://localhost:8000
(Double-clicking index.html will not work.)

## 3. Put it online
Upload the folder to Firebase Hosting, Netlify or Vercel, then add that domain in step 1.4.

## Privacy
Login hides the pages in the app, but the poetry and messages are still inside the public files.
Do not put real secrets here. For truly private text, store it in Firestore with security rules
that allow only your friend's account to read it.
