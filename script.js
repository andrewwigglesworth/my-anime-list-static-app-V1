/*
  1. ADD OR EDIT ANIME HERE

  The array below is the source of everything shown on the site.
  Each object between { and } represents one anime.

  Copy this template, including its final comma. Paste it anywhere
  between the [ and ] of animeCollection, then replace the sample values.

  {
    title: "Anime title",
    cover: "",
    rating: 8.5,
    genres: ["Fantasy", "Adventure"],
    thoughts: "Write your thoughts about the show here.",
    favoriteRank: null,
  },

  title        The text visitors see and search for.
  cover        A path like "./covers/my-show.jpg", an HTTPS URL, or "" for a placeholder.
  rating       A number from 0 to 10, or null to display "Unrated".
  genres       A list of quoted names. Use consistent spelling across your entries.
  thoughts     Your public notes. Use \n to start a new line inside the string.
  favoriteRank Use 1, 2, or 3 once each. Use null for everything outside your top three.

  Favorite rank is independent of your numeric rating.
  The full list appears in the order you put the entries below.
*/

const animeCollection = [
  {
    title: "Frieren: Beyond Journey’s End",
    cover: "",
    rating: 9.7,
    genres: ["Fantasy", "Adventure"],
    thoughts: "The quiet moments are what stayed with me.",
    favoriteRank: 1,
  },
  {
    title: "Vinland Saga",
    cover: "",
    rating: 9.5,
    genres: ["Historical", "Drama"],
    thoughts: "Season two changed how I saw the whole story.",
    favoriteRank: 2,
  },
  {
    title: "Mob Psycho 100",
    cover: "",
    rating: 9.3,
    genres: ["Action", "Comedy"],
    thoughts: "The character growth is as good as the animation.",
    favoriteRank: 3,
  },
  {
    title: "Delicious in Dungeon",
    cover: "",
    rating: 8.9,
    genres: ["Fantasy", "Comedy", "Adventure"],
    thoughts: "I came for the cooking and stayed for the worldbuilding.",
    favoriteRank: null,
  },
];

// 2. Find the HTML elements this script reads from or updates.
// The # means “find the element with this id.”
const watchedCount = document.querySelector("#watched-count");
const favoritesButton = document.querySelector("#favorites-button");
const titleSearch = document.querySelector("#title-search");
const genreFilter = document.querySelector("#genre-filter");
const resultMessage = document.querySelector("#result-message");
const animeList = document.querySelector("#anime-list");
const animeTemplate = document.querySelector("#anime-template");

// false starts the page in the full-list view. let allows the button to change it.
let favoritesOnly = false;

// .length counts entries in the original array, so this total stays fixed while filtering.
watchedCount.textContent = `${animeCollection.length} anime watched`;

// flatMap combines each anime's genre list into one array.
// Set removes duplicates. The spread operator (...) turns the Set back into an array.
const genres = [...new Set(animeCollection.flatMap((anime) => anime.genres))];

// localeCompare sorts the genre names alphabetically for the dropdown.
genres.sort((first, second) => first.localeCompare(second));

for (const genre of genres) {
  // The first argument is the label visitors see. The second is the stored value.
  genreFilter.add(new Option(genre, genre));
}

// Look up each ranked show in order. find() takes the first entry for each rank.
// filter(Boolean) removes empty slots when fewer than three ranks are assigned.
const favoriteEntries = [1, 2, 3]
  .map((rank) => animeCollection.find((anime) => anime.favoriteRank === rank))
  .filter(Boolean);

// Normalize both the search input and titles before comparing them.
function normalizeTitle(title) {
  // Ignore extra outer spaces, capitalization, and curly versus straight apostrophes.
  return title.trim().toLowerCase().replaceAll("’", "'");
}

// 3. Copy the HTML template and fill it in for one show.
function createAnimeEntry(anime) {
  // true tells cloneNode to copy all the elements inside the template too.
  const entry = animeTemplate.content.cloneNode(true);

  // A dot selects a CSS class. textContent inserts plain text into that element.
  entry.querySelector(".anime-title").textContent = anime.title;

  // A missing rating displays "Unrated". A number always displays one decimal place.
  entry.querySelector(".rating").textContent =
    anime.rating == null ? "Unrated" : `${anime.rating.toFixed(1)} / 10`;

  // trim() removes outside whitespace. Use the fallback if nothing remains.
  entry.querySelector(".thoughts").textContent =
    anime.thoughts.trim() || "No thoughts added yet.";

  // Only request a cover image when a path or URL was provided.
  if (anime.cover.trim()) {
    const image = entry.querySelector("img");
    const placeholder = entry.querySelector(".cover-placeholder");

    // Register the load handler before assigning src so even cached images are handled.
    image.addEventListener("load", () => {
      image.hidden = false;
      placeholder.hidden = true;
    }, { once: true });

    // Setting src starts loading the image. A failed load leaves the placeholder in place.
    image.src = anime.cover;
  }

  // Create one tag button for every genre attached to this show.
  const genreButtons = entry.querySelector(".genres");

  for (const genre of anime.genres) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = genre;

    // A tag is pressed when its genre matches the dropdown's current selection.
    button.setAttribute("aria-pressed", String(genreFilter.value === genre));

    button.addEventListener("click", () => {
      // Use the same filter as the dropdown and keep any title search in place.
      genreFilter.value = genre;

      // Re-rendering replaces this tag. Move focus to the dropdown first.
      genreFilter.focus();
      renderAnimeList();
    });

    // Add the finished tag to the current entry.
    genreButtons.append(button);
  }

  // Hand the finished template copy back to the render function.
  return entry;
}

// 4. Rebuild the visible list whenever the view or filters change.
function renderAnimeList() {
  const query = normalizeTitle(titleSearch.value);
  const selectedGenre = genreFilter.value;

  // A ternary chooses the favorites array if the toggle is on, or the full array if off.
  const source = favoritesOnly ? favoriteEntries : animeCollection;

  // filter() creates a new array containing only entries that pass both checks.
  const matches = source.filter((anime) => {
    // includes() matches even part of a title. An empty query matches all titles.
    const matchesTitle = normalizeTitle(anime.title).includes(query);

    // The empty genre passes every entry. Otherwise the entry must contain that genre.
    const matchesGenre = !selectedGenre || anime.genres.includes(selectedGenre);

    // && means both the title check and the genre check must pass.
    return matchesTitle && matchesGenre;
  });

  // map() turns each match into a template copy. replaceChildren removes the old rows.
  animeList.replaceChildren(...matches.map(createAnimeEntry));

  // Distinguish an empty collection or favorites view from a search with zero matches.
  if (source.length === 0) {
    resultMessage.textContent = favoritesOnly
      ? "No favorites have been ranked yet."
      : "No anime have been added yet.";
  } else if (matches.length === 0) {
    resultMessage.textContent = "No matching anime. Try another title or genre.";
  } else {
    resultMessage.textContent = `Showing ${matches.length} of ${source.length}`;
  }
}

// 5. Connect user actions to the render function.
// input runs as the visitor types or clears the search field.
titleSearch.addEventListener("input", renderAnimeList);

// change runs when the visitor chooses a different dropdown option.
genreFilter.addEventListener("change", renderAnimeList);

favoritesButton.addEventListener("click", () => {
  // ! reverses the current value, switching between false and true.
  favoritesOnly = !favoritesOnly;

  // Name the action this button will take on the next click.
  favoritesButton.textContent = favoritesOnly ? "All anime" : "Top 3 favorites";
  favoritesButton.setAttribute("aria-pressed", String(favoritesOnly));

  // Clear both filters so switching views immediately shows the full selection.
  titleSearch.value = "";
  genreFilter.value = "";
  renderAnimeList();
});

// Run once when the script loads so the page starts with the full collection visible.
renderAnimeList();
