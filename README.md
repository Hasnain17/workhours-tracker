# WorkHours Tracker
## Firebase setup
1. Go to console.firebase.google.com, click Create a project.
2. In Project settings > General > Your apps, click the web icon `</>`, name the app, Register. Keep the shown config.
3. Authentication > Get started > Sign-in method > Email/Password > Enable > Save.
4. Firestore Database > Create database > pick a European location > Production mode.
5. Firestore Database > Rules: replace everything with the contents of `firestore.rules`, then Publish.
6. Copy `.env.example` to `.env` and fill it in: apiKey, authDomain, projectId, appId.
These web values are public by design. The rules and login protect the data.
## Run locally
`npm install`, then `npm run dev`.
## Deploy to GitHub Pages
1. Create an empty repository on github.com.
2. In GitHub Desktop: File > Add local repository (this folder), create the repository, commit, Publish. Branch must be `main`.
3. Repository Settings > Pages > Source: GitHub Actions.
4. Settings > Secrets and variables > Actions > Variables: add the four names from `.env.example` with your values.
5. Actions tab > Deploy > Re-run all jobs. The site link appears under Settings > Pages.
6. In Firebase: Authentication > Settings > Authorized domains > Add `YOURNAME.github.io`.
7. 
