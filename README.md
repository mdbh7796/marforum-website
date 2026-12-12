# MARForum

A Django community forum for Morocco — posts, threaded comments, moderation,
tags, categories, and Google sign-in.

## Local development

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt

cp .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

With `DEBUG=True` in `.env`:

- static files are served by Django and the debug toolbar is enabled
- verification and password-reset emails print to the terminal
- uploaded media is stored in `media/`

Run the tests:

```bash
python manage.py test blog
```

## Production deployment

The project is configured for a PaaS or VPS (Render, Railway, Heroku, Fly) with
managed PostgreSQL and S3-compatible media storage.

### 1. Environment

Copy the values from `.env.production.example` into your host's environment.
At minimum:

- `DEBUG=False`
- `SECRET_KEY` — long random value (the app refuses to start with the placeholder)
- `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS` — your real domains
- `DATABASE_URL` — managed PostgreSQL
- `EMAIL_HOST*`, `DEFAULT_FROM_EMAIL` — required because signup verification is mandatory
- `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`
- `AWS_STORAGE_BUCKET_NAME` (+ credentials) — otherwise uploads are written to
  ephemeral local disk

### 2. Build

```bash
pip install -r requirements.txt
python manage.py collectstatic --noinput
```

`runtime.txt` / `.python-version` pin Python 3.13.

### 3. Release

`Procfile` declares:

```
release: python manage.py migrate --noinput
web: gunicorn config.wsgi --log-file -
```

Run the release command on every deploy, then create the first superuser:

```bash
python manage.py createsuperuser
```

### 4. Health check

Point your platform's health check at `/health/`. It returns `200` when the
database is reachable and `503` otherwise.

### 5. Post-deploy checklist

- In `/admin/sites/`, change `example.com` to your real domain (this name appears
  in verification emails and social-login redirects)
- Log in with Google and with an email/password account created on the live site
- Confirm verification and password-reset emails arrive
- Upload a profile picture and a post image, then reload after a redeploy
- Submit a comment and approve it from `/moderate/`
- Enable HSTS gradually: `SECURE_HSTS_SECONDS=3600` first, then `31536000` and
  finally `SECURE_HSTS_INCLUDE_SUBDOMAINS=True` once all subdomains use HTTPS
- Add the production domain to the Google OAuth consent screen (authorized
  redirect URI: `https://yourdomain.com/accounts/google/login/callback/`)

## Stack

Django 5.2 · django-allauth · PostgreSQL · WhiteNoise · gunicorn ·
django-storages (S3/R2) · HTMX · vanilla CSS design system in `static/`.
