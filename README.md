# Task Management App

A personal project for organizing work and tracking tasks.

The app is hosted on Render's free plan, so the first response after a period of inactivity may take longer.

## What you can do

- Create, edit, and delete boards, columns, and tasks.
- Add task descriptions and subtasks, then mark subtasks complete.
- Sign up, sign in, and reset a password by email.
- Switch between light and dark themes.

## How it works

After you sign in, the website sends your changes to the backend. The backend saves your boards and tasks in PostgreSQL, so they are still there when you return.

Some changes, such as editing a task, moving it to another column, and deleting a board, appear in the interface immediately while the request is in progress. These optimistic updates make the app feel more responsive. After task edits and moves, the app refreshes the affected server data to keep its cache in sync. Other changes appear after the server responds and the affected data is refreshed, so they may take a moment to show.

## Sign-in security

After sign-in, the backend keeps the session token in an `HttpOnly` cookie rather than browser storage. The browser stores and sends the cookie with API requests, but client-side JavaScript cannot read its value. In production the cookie is `Secure` and uses `SameSite=None`; state-changing requests are also restricted to the configured client origins.

The current production deployment hosts the website and API at different Render domains. Because the API's sign-in cookie is cross-site from the website, production sets it with `SameSite=None; Secure` so browsers can send it with API requests. This is a temporary accommodation for the separate domains, not a way to override browser privacy settings: browsers that block third-party cookies, including some Incognito/private browsing configurations, may still block the cookie. In that case, sign-in may appear to succeed but later requests for protected data can fail. The browser stores the cookie; it is not saved by the backend.

For production, serve the website and API over HTTPS, set `CLIENT_ORIGINS` to the exact website origin, and set the client's `VITE_API_URL` to the API URL. A more reliable deployment is to route API requests through the website's own origin (for example, proxy `https://your-site.example/api` to the backend), or use a domain setup the browser treats as same-site. This avoids relying on third-party-cookie access. State-changing requests are also restricted to the configured client origins.

## Tools used

- Website: React, TypeScript, Vite, Tailwind CSS, and TanStack Query
- Backend: Node.js, Express, and TypeScript
- Data storage: PostgreSQL

## Run it on your computer

You need Node.js (which includes npm) and PostgreSQL. PostgreSQL is where the app saves its data, so make sure it is running before you start.

- [Install Node.js](https://nodejs.org/)
- [Install PostgreSQL](https://www.postgresql.org/download/)

### 1. Create the database

Create an empty PostgreSQL database named `task_management`. If you use [pgAdmin](https://www.pgadmin.org/download/), its desktop app for managing PostgreSQL, right-click **Databases**, choose **Create > Database**, enter `task_management`, and save.

You can also do this in a terminal if PostgreSQL's command-line tools are installed and its server is running:

```sh
createdb task_management
```

`createdb` is a PostgreSQL command that makes a database. `task_management` is the name of the database. The next step, `npm run migrate`, creates the tables inside it.

### 2. Set up and start the backend

In a terminal opened in the project folder, run:

```sh
cd backend
npm install
cp .env.example .env
```

`cd backend` moves into the backend folder. `npm install` downloads the packages the backend needs. The last command copies the example settings file; edit the new `backend/.env` file with your own settings.

Open `backend/.env` and update `DATABASE_URL` with your PostgreSQL username and password. For example:

```text
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/task_management
```

Replace `YOUR_PASSWORD` with the password you use for PostgreSQL. If your PostgreSQL username is not `postgres`, replace that too.

Create a secret key for signing users in by running this command:

```sh
openssl rand -base64 32
```

Copy the result into `JWT_SECRET` in `backend/.env`.

Password reset emails are optional for local use. To enable them, fill in `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM` in `backend/.env`. The example sets `SMTP_PORT` to `465`. For Gmail, use a Google App Password, not your regular Gmail password.

Then create the app's tables and start the backend:

```sh
npm run migrate
npm run dev
```

Leave this terminal open while using the app.

### 3. Start the website

Open a second terminal in the project folder and run:

```sh
cd client
npm install
cp .env.example .env.local
npm run dev
```

`npm install` downloads the packages the website needs. Open the local address printed in the terminal.

## Check the project

Run the backend tests:

```sh
cd backend
npm test
```

Check and build the website:

```sh
cd client
npm run lint
npm run build
```

Build the backend:

```sh
cd backend
npm run build
```
