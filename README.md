# Tindahan Namo

A simple authentication demo built with vanilla HTML/CSS/JS and Supabase Auth, deployed on Vercel.

## Features

- User registration with client-side validation
- Password strength meter
- Email/password login via Supabase
- Session-protected home page
- Responsive, accessible UI

## Tech Stack

- HTML5 / CSS3 / Vanilla JS (ES Modules)
- [Supabase](https://supabase.com/) — Auth & Edge Functions
- [Vercel](https://vercel.com/) — Hosting

## Project Structure

html/ → pages (index.html = login)
css/ → styles
js/ → scripts
image/ → static assets

## Local Development

Since the project uses ES modules, open it via a local server (not `file://`):

```bash
# Python
python -m http.server 8000

# or Node
npx serve .