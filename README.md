# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

### Local Laravel API

With the backend running on `127.0.0.1:8000`, put these public values in `.env.development.local`.

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:3000/api/v1
VITE_SITE_URL=http://127.0.0.1:3000
```

Save the verified contact information in Laravel's Website Settings, then start Vite with
`npm run dev -- --host 127.0.0.1 --port 3000 --strictPort`. The development server forwards API and
media requests to Laravel. For deployment, set the public API and site URLs and route the public
site's `/media/` prefix to Laravel.

### Production deployment

Push or merge frontend changes into `master`. The [Frontend production workflow](https://github.com/Mohammadkingbus/tire_markazi/actions/workflows/production.yml)
installs the Bun lockfile, runs the frontend tests and builds the Node SSR bundle for
`https://markazitire.ir`. Pull requests run the checks without access to the deployment key.

The production job sends the tested bundle to the dedicated `tire-deploy` SSH account on ParsPack.
Its forced command runs [`ops/pars-pack/deploy-frontend.sh`](ops/pars-pack/deploy-frontend.sh),
installed by a server administrator at `/usr/local/sbin/tire-markazi-deploy-frontend`. The script
restarts only the frontend container, checks the SSR home and catalog against the Laravel API, and
restores the previous bundle if the release fails. The running commit is recorded on the server at
`/opt/tire-markazi/frontend/deployed-sha`.

The `production` GitHub environment holds `TIRE_FRONTEND_DEPLOY_KEY` and
`TIRE_FRONTEND_KNOWN_HOSTS`. Update the server-side script explicitly when changing it. The Laravel
application, MySQL data and media storage are managed separately from this workflow.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
"# tire_markazi" 
