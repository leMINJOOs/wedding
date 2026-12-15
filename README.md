# Wedding website

A small static website with a password gate, RSVPs, three languages and an admin page.
All text, guests and RSVPs live in a private Google Sheet, so this repository holds no personal details.

- `index.html` is the guest website.
- `admin.html` is where you edit text, show or hide sections, see RSVPs and email guests.
- `config.js` holds the Google Apps Script web app URL.
- `assets/` holds the styles and scripts.

Passwords are kept only in the Google Sheet, never in this repository.
