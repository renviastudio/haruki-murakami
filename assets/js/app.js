const state = {
  view: "home",
  shelf: null,
  query: "",
  kind: "all",
  lastFocus: null,
};

const searchInput = document.getElementById("search");
const clearButton = document.getElementById("clear-search");
const themeButton = document.getElementById("theme-toggle");
const menuToggle = document.getElementById("menu-toggle");
const nav = document.getElementById("nav");
const dialog = document.getElementById("book-dialog");
const main = document.getElementById("main");

function norm(value) {
  return String(value)
    .toLowerCase()
    .replace(/\u200c/g, "")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim();
}

function haystack(book) {
  return norm(
    [book.title, book.titleFa, book.kind, book.year, book.blurb, ...book.paras, ...(book.tags || [])].join(" ")
  );
}

function booksIn(shelf) {
  return BOOKS.filter((book) => book.shelf === shelf);
}

function matchesKind(book) {
  if (state.kind === "all") return true;
  if (state.kind === "novel") return book.kind === "Novel" || book.kind === "Novella";
  if (state.kind === "stories") return book.kind === "Stories";
  return !["Novel", "Novella", "Stories"].includes(book.kind);
}

function bookButton(book) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "book";
  button.dataset.book = book.id;
  button.setAttribute("aria-label", `${book.title}. Open a short summary`);
  const image = document.createElement("img");
  image.src = book.cover;
  image.alt = "";
  image.decoding = "async";
  button.append(image);
  return button;
}

function textButton(label, extra) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "text-btn";
  button.textContent = label;
  Object.entries(extra).forEach(([key, value]) => {
    button.dataset[key] = value;
  });
  return button;
}

function shelfBlock(title, books, shelfId, expanded) {
  const section = document.createElement("section");
  if (!expanded) section.className = "mt-11 first:mt-0";
  const head = document.createElement("div");
  head.className = "mb-4 flex items-baseline justify-between gap-4";
  const heading = document.createElement("h2");
  heading.className = "font-serif text-[1.45rem] leading-none text-ink";
  heading.textContent = title;
  head.append(heading);
  head.append(
    expanded
      ? textButton("← Shelves", { back: "1" })
      : textButton("View all →", { shelf: shelfId })
  );
  section.append(head);

  if (expanded) {
    const count = document.createElement("p");
    count.className = "-mt-2 mb-5 text-sm text-muted";
    count.textContent = `${books.length} books`;
    section.append(count);
    const grid = document.createElement("div");
    grid.className = "catalog-grid";
    books.forEach((book) => grid.append(bookButton(book)));
    section.append(grid);
    return section;
  }

  const wrap = document.createElement("div");
  wrap.className = "shelf";
  const row = document.createElement("div");
  row.className = "shelf-row";
  books.forEach((book) => row.append(bookButton(book)));
  const plank = document.createElement("div");
  plank.className = "shelf-plank";
  plank.setAttribute("aria-hidden", "true");
  wrap.append(row, plank);
  section.append(wrap);
  return section;
}

function fillGrid(root, books, emptyText) {
  root.replaceChildren();
  if (!books.length) {
    const empty = document.createElement("p");
    empty.className = "py-6 text-sm text-muted";
    empty.textContent = emptyText;
    root.append(empty);
    return;
  }
  const grid = document.createElement("div");
  grid.className = "catalog-grid";
  books.forEach((book) => grid.append(bookButton(book)));
  root.append(grid);
}

function syncNav() {
  document.querySelectorAll(".nav-btn").forEach((button) => {
    if (button.dataset.nav === state.view) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

function syncSearch() {
  clearButton.hidden = state.query.length === 0;
}

function syncThemeButton() {
  const dark = document.documentElement.classList.contains("dark");
  themeButton.setAttribute("aria-label", dark ? "Switch to day" : "Switch to night");
}

function closeMenu() {
  nav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open menu");
}

function scrollMain() {
  main.scrollTo({ top: 0 });
}

function renderHome() {
  const root = document.getElementById("shelves");
  root.replaceChildren();
  if (state.shelf) {
    const meta = SHELVES.find((shelf) => shelf.id === state.shelf);
    root.append(shelfBlock(meta.title, booksIn(state.shelf), state.shelf, true));
    return;
  }
  SHELVES.forEach((shelf) => {
    root.append(shelfBlock(shelf.title, booksIn(shelf.id).slice(0, 5), shelf.id, false));
  });
}

function renderBooks() {
  document.querySelectorAll("[data-kind]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.kind === state.kind));
  });
  const list = BOOKS.filter(matchesKind);
  const count = document.getElementById("book-count");
  count.textContent = `${list.length} book${list.length === 1 ? "" : "s"}`;
  fillGrid(document.getElementById("catalog"), list, "Nothing in this group.");
}

function renderResults() {
  const query = norm(state.query);
  const list = BOOKS.filter((book) => haystack(book).includes(query));
  const root = document.getElementById("results");
  root.replaceChildren();
  const heading = document.createElement("h1");
  heading.className = "font-serif text-4xl font-medium leading-none text-ink sm:text-5xl";
  heading.textContent = "Search";
  const note = document.createElement("p");
  note.className = "mt-3 text-sm text-muted";
  note.textContent = list.length
    ? `${list.length} book${list.length === 1 ? "" : "s"} for “${state.query.trim()}”`
    : `Nothing matches “${state.query.trim()}”. Try a title, a cat, jazz, or کافکا.`;
  root.append(heading, note);
  const gridHost = document.createElement("div");
  gridHost.className = "mt-8";
  root.append(gridHost);
  if (list.length) fillGrid(gridHost, list, "");
  document.getElementById("live").textContent = note.textContent;
}

function render() {
  const searching = norm(state.query).length > 0;
  document.getElementById("view-home").hidden = state.view !== "home" || searching;
  document.getElementById("view-books").hidden = state.view !== "books" || searching;
  document.getElementById("view-about").hidden = state.view !== "about" || searching;
  document.getElementById("view-more").hidden = state.view !== "more" || searching;
  document.getElementById("view-results").hidden = !searching;
  syncNav();
  syncSearch();
  if (!searching) document.getElementById("live").textContent = "";
  if (searching) renderResults();
  else if (state.view === "home") renderHome();
  else if (state.view === "books") renderBooks();
}

function renderStarts() {
  const root = document.getElementById("starts");
  STARTS.forEach((item) => {
    const book = BOOKS.find((entry) => entry.id === item.id);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "start-card";
    button.dataset.book = book.id;
    const image = document.createElement("img");
    image.src = book.cover;
    image.alt = "";
    const text = document.createElement("span");
    const kicker = document.createElement("span");
    kicker.className = "block text-[11px] uppercase tracking-[0.16em] text-muted";
    kicker.textContent = item.kicker;
    const title = document.createElement("span");
    title.className = "mt-1 block font-serif text-xl leading-tight text-ink";
    title.textContent = book.title;
    text.append(kicker, title);
    button.append(image, text);
    root.append(button);
  });
}

function openBook(id) {
  const book = BOOKS.find((entry) => entry.id === id);
  if (!book) return;
  state.lastFocus = document.activeElement;
  const cover = document.getElementById("dlg-cover");
  cover.src = book.cover;
  cover.alt = `Cover of ${book.title}`;
  document.getElementById("dlg-meta").textContent = `${book.kind} · ${book.year}`;
  document.getElementById("dlg-title").textContent = book.title;
  document.getElementById("dlg-blurb").textContent = book.blurb;
  document.getElementById("dlg-fa").textContent = book.titleFa;
  const paras = document.getElementById("dlg-paras");
  paras.replaceChildren();
  book.paras.forEach((paragraph) => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    paras.append(p);
  });
  if (dialog.open) dialog.close();
  dialog.showModal();
}

document.addEventListener("click", (event) => {
  const book = event.target.closest("[data-book]");
  if (book) {
    openBook(book.dataset.book);
    return;
  }

  const destination = event.target.closest("[data-nav]");
  if (destination) {
    state.view = destination.dataset.nav;
    state.shelf = null;
    state.kind = "all";
    closeMenu();
    render();
    scrollMain();
    return;
  }

  const shelf = event.target.closest("[data-shelf]");
  if (shelf) {
    state.view = "home";
    state.shelf = shelf.dataset.shelf;
    closeMenu();
    render();
    scrollMain();
    return;
  }

  if (event.target.closest("[data-back]")) {
    state.shelf = null;
    render();
    scrollMain();
    return;
  }

  const kind = event.target.closest("[data-kind]");
  if (kind) {
    state.kind = kind.dataset.kind;
    render();
  }
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  render();
});

document.getElementById("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
});

clearButton.addEventListener("click", () => {
  state.query = "";
  searchInput.value = "";
  render();
  searchInput.focus();
});

themeButton.addEventListener("click", () => {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("murakami-theme", dark ? "dark" : "light");
  } catch (error) {}
  syncThemeButton();
});

menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

dialog.addEventListener("close", () => {
  if (state.lastFocus && typeof state.lastFocus.focus === "function") {
    state.lastFocus.focus();
  }
});

document.getElementById("dlg-close").addEventListener("click", () => {
  dialog.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== searchInput && !dialog.open) {
    event.preventDefault();
    searchInput.focus();
  }
});

renderStarts();
syncThemeButton();
render();
