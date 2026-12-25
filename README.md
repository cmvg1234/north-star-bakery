# North Star Bakery Website

Four-page responsive website draft for Sophia Web Development Touchstone 3.

## Files
- `index.html` — Home
- `products.html` — Products
- `about.html` — Bakery story and supplied video/audio
- `contact.html` — Contact and interactive pre-order form
- `preorder.js` — Product selector, live order total, form validation, and browser draft storage
- `styles.css` — Shared responsive stylesheet
- Bakery image/audio/video files — Supplied client media assets

## Preview locally
Open `index.html` in a browser, or run a local server from this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Before publishing
Confirm the bakery's actual address, operating hours, current prices, ingredient sourcing details, and staff information. The pre-order form is a front-end school-project demonstration only. It validates entries and stores a draft in the visitor's browser using localStorage, but it does not transmit orders or personal details to a bakery. Product prices are sample values and must be confirmed before real use.
