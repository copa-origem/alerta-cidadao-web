<h1 align="center">Alerta Cidadão</h1>

<p align="center">
  City problems on a map, checked by the people who use it.
</p>

<p align="center">
  <a href="README.md">Português</a> · <strong>English</strong> · <a href="https://alerta-cidadao.rafaelrangelalmeida.com/">Open the site</a> · <a href="https://github.com/copa-origem/alerta-cidadao-api/blob/main/README.en.md">API code</a>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Socket.IO" src="https://img.shields.io/badge/Socket.IO-010101?logo=socketdotio&logoColor=white">
  <img alt="Firebase" src="https://img.shields.io/badge/Firebase-DD2C00?logo=firebase&logoColor=white">
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white">
</p>

![Map of Salvador in Alerta Cidadão, with four reports pinned](public/map.jpg)

Potholes, dead streetlights, piled-up trash: someone pins it on the map, and other people confirm or deny it. When three say the problem isn't there, the report goes away.

This repository is the website, whose interface is in Portuguese. Rules, votes and PDF exports live in the [API](https://github.com/copa-origem/alerta-cidadao-api/blob/main/README.en.md).

## What you can do

| Action | Sign-in required? |
|---|---|
| See reports on the map | No |
| Get live map changes | Yes |
| Report a problem, with a location and an optional photo | Yes |
| Confirm or deny a report | Yes |
| Export a filtered PDF | Yes |

<p align="center">
  <img width="36%" alt="Home screen on mobile" src="docs/home-mobile.png">
  &nbsp;&nbsp;
  <img width="36%" alt="PDF export filters on mobile" src="docs/report-mobile.png">
</p>

## Architecture

```mermaid
flowchart LR
    U["Browser"] -->|pages| V["Next.js on Vercel"]
    U -->|sign-in| F["Firebase Auth"]
    U -->|map| G["Google Maps"]
    U <-->|REST and WebSocket| A["API · NestJS"]
```

The browser talks directly to the API. Signing in produces a Firebase token, which goes along with every protected action and with the WebSocket connection.

## Decisions that could have gone another way

<details>
<summary><strong>The map changes without reloading</strong></summary>
<br>

The full list is fetched once. After that, each problem created or removed arrives on its own over WebSocket, without downloading everything again.

</details>

<details>
<summary><strong>PDF exports have a deadline</strong></summary>
<br>

The PDF is generated in the background and arrives over WebSocket. If nothing arrives within 60 seconds, the screen says so and allows another try. Without a live connection the request is not even sent, because the answer would have no way back.

</details>

<details>
<summary><strong>Errors say what happened</strong></summary>
<br>

Every call goes through one place, [`lib/api.ts`](lib/api.ts), which turns the HTTP status into a useful sentence. A repeated vote becomes "You already voted on this problem" (in Portuguese), not a generic error.

</details>

## Running it

You need Node 24, a [Firebase](https://firebase.google.com) project and a [Google Maps](https://developers.google.com/maps/documentation/javascript/get-api-key) key.

```bash
git clone https://github.com/copa-origem/alerta-cidadao-web.git
cd alerta-cidadao-web
npm install
```

Create the `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
NEXT_PUBLIC_API_KEY=
NEXT_PUBLIC_AUTH_DOMAIN=
NEXT_PUBLIC_PROJECT_ID=
NEXT_PUBLIC_STORAGE_BUCKET=
NEXT_PUBLIC_MESSAGING_SENDER_ID=
NEXT_PUBLIC_APP_ID=
```

Apart from the first two, they all come from the web app configuration in Firebase. Use the same Firebase project in the API.

```bash
npm run dev -- -p 3001
```

The site opens at http://localhost:3001. Port 3000 is left for the [API](https://github.com/copa-origem/alerta-cidadao-api/blob/main/README.en.md#running-it).

| Command | What it does |
|---|---|
| `npm run typecheck` | Checks types |
| `npm run build` | Builds for production |

## Team

- **Rafael Rangel** · [Portfolio](https://portifolio.rafaelrangelalmeida.com/en/#alerta) · [LinkedIn](https://www.linkedin.com/in/rafael-rangel1/) · [GitHub](https://github.com/Rafael19722)
- **Daniel Mendonça**
- **Rafhael Andrade**

Suggestions and pull requests are welcome.
