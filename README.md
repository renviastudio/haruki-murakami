# The World of Haruki Murakami

A reading room for Haruki Murakami. Covers sit on three shelves, and every cover opens a short note: a summary in Persian, with one line in English so you can tell whether the book is a love story, a quest, or a night that does not end on time.

## What you can do

- Browse three shelves: Best Sellers, Popular Reads, and More Books.
- Search by title and clear the query without leaving the page.
- Open the full catalog and filter by novels, stories, or essays and memoirs.
- Read a short note in a dialog, then jump to a suggested starting point.
- Follow a quiet reading order, from the realistic novels into the stranger rooms.
- Switch between day and night. The choice stays on this browser.

The About page is a short biography: Kyoto, Kobe, the Tokyo jazz bar Peter Cat, and the first novel in 1979.

## Stack

Static HTML, Tailwind CSS 4, and plain JavaScript. There is no server. Book data lives in `assets/js/books.js`, and the shelves, search, filters, and dialog are drawn by `assets/js/app.js`.

The built stylesheet is already in the repo, so the page opens with no install step.

## Run

Open `index.html` in a browser.

To rebuild the stylesheet after editing classes or `assets/css/input.css`:

```bash
npm install
npm run build
```

`npm run dev` watches the same files and rebuilds on each save.

## Layout

```
index.html              the four views: home, books, about, where to begin
assets/css/input.css    Tailwind source
assets/css/output.css   built stylesheet linked by the page
assets/js/books.js      shelves, starting points, and the note for each book
assets/js/app.js        search, filters, theme, and the dialog
assets/img/             covers and the portrait
```

## Notes

Summaries are original short notes for this shelf. They are not publisher copy, and nothing here is a store: there is no cart, account, or checkout.
