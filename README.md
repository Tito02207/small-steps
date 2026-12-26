# Small Steps

A habit tracker that runs in the browser and can sit on a phone's home screen.
No account. Each person's habits stay on their own phone.

## Put it online for free (GitHub Pages)

Easiest on a computer.

1. Unzip `small-steps.zip`.
2. Make a free account at https://github.com
3. Click **+** (top right), then **New repository**. Name it `small-steps`, choose **Public**, and create it.
4. Click the link **uploading an existing file**. Drag in everything *inside* the unzipped folder, including the `fonts` and `icons` folders. Click **Commit changes**.
5. Open **Settings**, then **Pages**. Under **Build and deployment** choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and **Save**.
6. Wait a few minutes (it can take up to 10). Your link is `https://YOURNAME.github.io/small-steps/`

Public means the app's code can be seen. Habits and check-ins are never uploaded.

## Add it to the home screen

Do this **before** adding habits.

**iPhone:** open the link in Safari, tap Share (on some iPhones it is behind the ••• button), then **Add to Home Screen**, then **Add**.

**Android:** open the link in Chrome, tap ⋮, then **Add to Home screen** or **Install app**.

Then open Small Steps from its icon once while online. After that it works offline.

## Keeping your data safe

- On iPhone, the home screen app and Safari keep separate data. Use the home screen app.
- Without the home screen icon, iPhone may clear a website's data after a while.
- Deleting the app or clearing browser data deletes your habits. Use **More > Backup** now and then, and keep the file somewhere else.
- **More > Restore** puts a backup back. It replaces what is on the phone.

## Updating later

1. Upload the changed files to the same repository.
2. In `sw.js`, change `VERSION = 'v1'` to `'v2'` (then `'v3'`, and so on).
3. Phones pick it up the next time they open the app online. Close and reopen it once.

Updates replace the app's files only. To protect saved data:
- Keep the same web address. A new address starts empty.
- Do not change `KEY` in `store.js`.
- Only add new fields to saved data; never rename or remove old ones.
