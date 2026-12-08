# Eden School of Music — Bill Book

Responsive React receipt builder based on the supplied Eden School of Music bill book.

## Run locally

```bash
npm install
npm run dev
```

## Features

- Edit receipt, student, class, fee, and payment details.
- Add and remove fee rows; amounts, subtotal, total, balance, and payment status update as you type.
- Preview the receipt before printing.
- Save Bill stores the current receipt in this browser, replacing its previous saved copy. Load Saved restores that copy into the form.
- Start a new receipt or clear the form.
- Print or save a PDF using the browser's print dialog.

New Bill clears the current form once it contains entries. The saved copy remains available through Load Saved, including after a refresh.
