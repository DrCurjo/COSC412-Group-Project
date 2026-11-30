// START HERE. This shared file runs on all four pages. Find the page dispatcher at the bottom, then follow the setup function named there.
// For the main demo, follow setupHome → setupSearch → setupProfessor → setupReview → setupProfessor.
// PROFESSORS is hardcoded sample data. Each record has an ID, display fields, a prewritten summary, and starter reviews.
// A submitted review lives separately in localStorage. It is merged into the list when the directory or profile is rendered.
const PROFESSORS = [
  {
    // Each ID connects this professor to profile links and locally saved reviews.
    id: 1,
    firstName: "Jordan",
    lastName: "Smith",
    department: "Computer and Information Sciences",
    rating: 4.5,
    summary: "Students commonly describe this professor as organized, approachable, and clear when explaining difficult material. Reviews also mention that assignments require steady effort and keeping up with weekly work.",
    reviews: [
      { rating: 5.0, text: "Explains concepts clearly and is helpful during office hours.", date: "Nov 2026" },
      { rating: 4.0, text: "Fair class. The projects take time, but expectations are clear.", date: "Oct 2026" }
    ]
  },
  {
    // Each ID connects this professor to profile links and locally saved reviews.
    id: 2,
    firstName: "Taylor",
    lastName: "Nguyen",
    department: "Mathematics",
    rating: 4.2,
    summary: "Feedback often mentions detailed examples, clear grading expectations, and a fast class pace. Students recommend attending class regularly and practicing problems outside of lecture.",
    reviews: [
      { rating: 4.5, text: "Good explanations and lots of useful examples before exams.", date: "Nov 2026" },
      { rating: 4.0, text: "Moves quickly but answers questions well.", date: "Sep 2026" }
    ]
  },
  {
    // Each ID connects this professor to profile links and locally saved reviews.
    id: 3,
    firstName: "Morgan",
    lastName: "Davis",
    department: "Business Analytics",
    rating: 3.9,
    summary: "Students appreciate practical examples and project-based assignments. Common concerns include heavier workloads near major project deadlines.",
    reviews: [
      { rating: 4.0, text: "Projects feel useful and connected to real business problems.", date: "Oct 2026" },
      { rating: 3.5, text: "Interesting material, but project weeks can get busy.", date: "Sep 2026" }
    ]
  },
  {
    // Each ID connects this professor to profile links and locally saved reviews.
    id: 4,
    firstName: "Casey",
    lastName: "Williams",
    department: "Psychology",
    rating: 4.7,
    summary: "Reviews consistently highlight engaging lectures, supportive communication, and well-structured exams. Students often recommend taking good notes during class.",
    reviews: [
      { rating: 5.0, text: "One of my favorite classes. Very engaging lectures.", date: "Nov 2026" }
    ]
  }
];

// STORAGE READ. Called by allReviewsForProfessor when displaying reviews and by setupReview before saving another one.
// The matching write is localStorage.setItem("towsonReviews", ...) near the end of setupReview.
// The browser keeps this data for the site across ordinary reloads. Other browsers and devices have separate storage.
function storedReviews() {
  // Keep the storage read and JSON conversion inside try because either operation can throw.
  try {
    // localStorage stores strings. Parse the saved JSON, or parse an empty array on the first visit.
    return JSON.parse(localStorage.getItem("towsonReviews") || "[]");
  // If storage access or JSON parsing fails, continue with an empty review list.
  } catch {
    return [];
  }
}

// REVIEW MERGE. Called by averageRating for the score and by setupProfessor for the profile list and review count.
// Stored reviews use professorId, while the sample professor object uses id. Compare those keys to isolate this professor.
// Stored reviews are prepended during submission, so the resulting list shows the newest local submissions before the starter reviews.
function allReviewsForProfessor(id, professor) {
  // Filter by professor ID. Number() lets numeric strings and numbers compare equally.
  const added = storedReviews().filter(r => Number(r.professorId) === Number(id));
  // Spread both arrays into a new list, with user submissions before sample reviews.
  return [...added, ...(professor.reviews || [])];
}

// RATING CALCULATION. professorCard shows this result on the home and search pages. setupProfessor shows it on the profile.
// Each review contributes equally, including the starter reviews. The professor record's rating field is a fallback for an empty list.
// For Jordan, the starter ratings of 5 and 4 give 4.5. Adding a rating of 3 makes the average (3 + 5 + 4) / 3 = 4.0.
function averageRating(professor) {
  // Use both stored and starter reviews so a submission contributes to the average.
  const reviews = allReviewsForProfessor(professor.id, professor);
  // Fall back to the sample rating when there are no reviews to average.
  if (!reviews.length) return professor.rating;
  // Start at zero and add each review rating as a number.
  const sum = reviews.reduce((total, review) => total + Number(review.rating), 0);
  // Divide the total score by the number of reviews.
  return sum / reviews.length;
}

// CARD TEMPLATE. setupHome calls this for #featuredProfessors in index.html, and renderSearch calls it for #searchResults in search.html.
// The outer Bootstrap classes set the grid width. col-md-6 means two cards per row from the medium breakpoint and col-lg-4 means three from large.
// The project's .professor-card and .rating-pill rules are in css/styles.css. The View Professor link carries the ID in ?id= for setupProfessor to read.
function professorCard(p) {
  // Format the calculated average with one decimal place for display.
  const rating = averageRating(p).toFixed(1);
  // Interpolate the professor details into HTML. The preview uses the first 115 characters, and the link passes the ID to the profile page.
  return `
    <div class="col-md-6 col-lg-4">
      <article class="professor-card h-100 d-flex flex-column">
        <div class="d-flex justify-content-between gap-3 align-items-start">
          <div>
            <div class="small text-secondary">${p.department}</div>
            <h3 class="h5 mt-1 mb-2">${p.firstName} ${p.lastName}</h3>
          </div>
          <span class="rating-pill">★ ${rating}</span>
        </div>
        <p class="text-secondary small flex-grow-1">${p.summary.slice(0, 115)}...</p>
        <a class="btn btn-outline-dark mt-2" href="professor.html?id=${p.id}">View Professor</a>
      </article>
    </div>`;
}

// URL HELPER. window.location.search is the query string of the current page. For search.html?q=Jordan, getQuery("q") returns "Jordan".
// For professor.html?id=1, getQuery("id") returns the string "1". The profile and review setup functions convert it to a number before comparing IDs.
// setupSearch, setupProfessor, and setupReview each supply a fallback for a missing parameter.
function getQuery(name) {
  // URLSearchParams parses the query string. get() returns null when the key is missing.
  return new URLSearchParams(window.location.search).get(name);
}

// HOME ENTRY POINT. The dispatcher runs this when index.html declares data-page="home".
// Find #featuredProfessors, #homeSearchForm, and #homeSearch in index.html. The first is a rendering target and the latter two are the form and its field.
// On submit, this page passes the search term to search.html?q=... . The separate setupSearch function reads that value and filters the directory.
function setupHome() {
  // Find the empty grid where the featured cards belong.
  const featured = document.getElementById("featuredProfessors");
  // Take the first three sample professors, build their cards, and join the HTML without separators.
  if (featured) featured.innerHTML = PROFESSORS.slice(0, 3).map(professorCard).join("");

  // Find the search form and its input by their HTML IDs.
  const form = document.getElementById("homeSearchForm");
  // Read the value from the input, rather than from the form element itself.
  const input = document.getElementById("homeSearch");
  // Handle a search submission when the home form exists.
  form?.addEventListener("submit", (event) => {
    // Take over submission so the home form can navigate with a custom query.
    event.preventDefault();
    // Strip leading and trailing spaces from the typed search.
    const query = input.value.trim();
    // Encode the query so spaces and characters like & stay inside the q parameter.
    window.location.href = `search.html?q=${encodeURIComponent(query)}`;
  });
}

// DIRECTORY RENDERER. setupSearch calls this once for the URL's initial query and again after each form submission.
// For example, typing " jordan " becomes "jordan", which is contained in the lowercase string "jordan smith computer and information sciences".
// It updates both #resultCount and #searchResults in search.html. A zero-match search uses the .empty-state rule in css/styles.css.
function renderSearch(query = "") {
  // Lowercase and trim the query for a case-insensitive substring match.
  const normalized = query.toLowerCase().trim();
  // Keep each professor whose searchable text matches the query.
  const results = PROFESSORS.filter(p => {
    // Combine first name, last name, and department into one lowercase string.
    const haystack = `${p.firstName} ${p.lastName} ${p.department}`.toLowerCase();
    // An empty search includes everyone. Otherwise, look for the query anywhere in the combined string.
    return !normalized || haystack.includes(normalized);
  });

  // Find the results grid and the separate count label.
  const container = document.getElementById("searchResults");
  const count = document.getElementById("resultCount");
  // Show the number of matches and use the singular label only for one match.
  if (count) count.textContent = `${results.length} professor${results.length === 1 ? "" : "s"}`;

  // Exit early if the results grid is absent.
  if (!container) return;
  // Render one card per result, or show the empty-state message when there are no matches.
  container.innerHTML = results.length
    ? results.map(professorCard).join("")
    : `<div class="col-12"><div class="empty-state">No professors matched your search.</div></div>`;
}

// SEARCH ENTRY POINT. search.html declares data-page="search" and defines #searchInput and #searchForm.
// The URL supplies the first query, which supports opening a link such as search.html?q=Jordan directly.
// Later submits update the existing URL with history.replaceState and call renderSearch again. Filtering reads the local PROFESSORS array.
function setupSearch() {
  // Use the search page’s own input. The home page input has the separate ID homeSearch.
  const input = document.getElementById("searchInput");
  // Read q from the URL, using an empty search when it is missing.
  const initial = getQuery("q") || "";
  // Mirror the URL query in the input field, then render the initial results.
  if (input) input.value = initial;
  // Draw the first result set immediately, even if the user has never submitted this form.
  renderSearch(initial);

  // Handle new searches when the directory form exists.
  document.getElementById("searchForm")?.addEventListener("submit", (event) => {
    // Keep the search results page open while updating its URL and cards.
    event.preventDefault();
    // Strip leading and trailing spaces from the typed search.
    const query = input.value.trim();
    // Create an editable URL object from the current address.
    const url = new URL(window.location.href);
    // Set q for a nonempty search or remove it when the input is cleared.
    if (query) url.searchParams.set("q", query);
    // Clear the URL parameter when the search field is blank so reloading opens the full directory.
    else url.searchParams.delete("q");
    // Update the address bar without reloading or adding a history entry, then redraw the results.
    history.replaceState({}, "", url);
    // Use the submitted value immediately. replaceState only changes the URL and does not rerender the page.
    renderSearch(query);
  });
}

// PROFILE ENTRY POINT. Open professor.html?id=1 from professorCard to display the professor whose id is 1.
// Find #professorHeader, #aiSummary, #reviewList, and #writeReviewButton in professor.html. These receive the rating, sample summary, reviews, and form link.
// The rating and review count include browser-saved submissions. The summary comes straight from PROFESSORS and stays prewritten after a submission.
// The Write a Review link points to review.html?id=1 so the next page can preselect the same professor.
function setupProfessor() {
  // Convert the id query parameter to a number. If it is missing or empty, use ID 1.
  const id = Number(getQuery("id") || 1);
  // Find the matching professor by ID, or use the first sample record if no ID matches.
  const p = PROFESSORS.find(prof => prof.id === id) || PROFESSORS[0];
  // Load that professor’s reviews for the count and list.
  const reviews = allReviewsForProfessor(p.id, p);
  // Format the calculated average with one decimal place for display.
  const rating = averageRating(p).toFixed(1);

  // Locate the profile header and fill it with the department, name, review count, and average.
  const header = document.getElementById("professorHeader");
  // Build the header only if professor.html supplied its mounting element. The template below stays together as a single HTML string.
  if (header) {
    header.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between gap-3 align-items-center">
        <div>
          <div class="small text-secondary">${p.department}</div>
          <h1 class="display-6 fw-bold mb-1">${p.firstName} ${p.lastName}</h1>
          <div class="text-secondary">${reviews.length} review${reviews.length === 1 ? "" : "s"}</div>
        </div>
        <div class="text-center">
          <div class="rating-pill fs-5">★ ${rating}</div>
          <div class="small text-secondary mt-1">Average rating</div>
        </div>
      </div>`;
  }

  // Insert the prewritten sample summary as plain text.
  const summary = document.getElementById("aiSummary");
  if (summary) summary.textContent = p.summary;

  // Find the container for the reviews generated below.
  const reviewList = document.getElementById("reviewList");
  if (reviewList) {
    // Build one article per review or show an empty state. Escape the review text before inserting it into HTML.
    reviewList.innerHTML = reviews.length
      // Format each rating to one decimal place and show Recent if the review has no date.
      ? reviews.map(r => `
        <article class="review-item">
          <div class="d-flex justify-content-between gap-3">
            <strong>★ ${Number(r.rating).toFixed(1)}</strong>
            <span class="small text-secondary">${r.date || "Recent"}</span>
          </div>
          <p class="mb-0 mt-2">${escapeHtml(r.text)}</p>
        </article>`).join("")
      : `<div class="empty-state">No reviews yet. Be the first to write one.</div>`;
  }

  // Forward this professor’s ID to the review form so the dropdown can be preselected.
  const button = document.getElementById("writeReviewButton");
  if (button) button.href = `review.html?id=${p.id}`;
}

// REVIEW TEXT HELPER. setupProfessor calls this inside the reviewList HTML template because a review can contain characters with meaning in HTML.
// For example, "<great>" becomes "&lt;great&gt;" so the rendered paragraph shows the typed angle brackets as text.
// Replacing ampersands first preserves the entities introduced by the later replacements.
function escapeHtml(value) {
  // Escape ampersands first so subsequent replacements do not double-escape the entities they add.
  return String(value)
    .replaceAll("&", "&amp;")
    // Encode angle brackets so typed tags appear as text.
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    // Encode quote characters as HTML entities.
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// REVIEW ENTRY POINT. review.html declares data-page="review" and contains #reviewForm, #professorSelect, #ratingInput, #reviewText, and #reviewAlert.
// A link from the profile supplies ?id= for preselection. A link from the navigation leaves the dropdown on its placeholder.
// On a valid submission, this handler prepends a record to the saved array and writes it to the browser under "towsonReviews".
// After the confirmation, the browser opens professor.html?id=... again. Meanwhile, the data is already saved for setupProfessor to read.
function setupReview() {
  // Find the dropdown and read the optional professor ID from the profile link.
  const select = document.getElementById("professorSelect");
  const selectedId = Number(getQuery("id") || 0);

  // Build the placeholder and one option per professor.
  if (select) {
    select.innerHTML = `<option value="">Select a professor</option>` +
      // Use the ID as the option value and the name and department as the visible label.
      PROFESSORS.map(p => `<option value="${p.id}">${p.firstName} ${p.lastName} — ${p.department}</option>`).join("");
    // Set the dropdown value to the requested ID as a string.
    if (selectedId) select.value = String(selectedId);
  }

  // Handle review submission when the form exists.
  document.getElementById("reviewForm")?.addEventListener("submit", (event) => {
    // Handle the review in JavaScript so it can be validated and saved locally.
    event.preventDefault();
    // Read the selected professor and rating as numbers. Trim the review before validating it.
    const professorId = Number(select.value);
    // Read the form value as a number because the DOM exposes input values as strings.
    const rating = Number(document.getElementById("ratingInput").value);
    // Trim whitespace before checking length and store that trimmed version in the review record.
    const text = document.getElementById("reviewText").value.trim();
    // Find the message area for either a validation error or confirmation.
    const alert = document.getElementById("reviewAlert");

    // Require a professor, a numeric rating between 0 and 5, and at least 10 characters after trimming.
    if (!professorId || Number.isNaN(rating) || rating < 0 || rating > 5 || text.length < 10) {
      alert.innerHTML = `<div class="alert alert-danger">Please choose a professor, enter a rating from 0 to 5, and write at least 10 characters.</div>`;
      // Stop before saving invalid input.
      return;
    }

    // Read existing submissions so the new review can be added without replacing them.
    const reviews = storedReviews();
    // Insert the new review at the start of the array so it appears first.
    reviews.unshift({
      // This shorthand saves the professorId variable under the property name professorId. The merge helper uses it to link the review to the professor.
      professorId,
      // Store the numeric rating for averageRating to use during the next render.
      rating,
      // Save the written feedback. escapeHtml handles its display later in setupProfessor.
      text,
      // Save a fixed display label. This prototype does not calculate elapsed time from a timestamp.
      date: "Just now"
    });
    // Serialize the updated array to JSON because localStorage stores strings.
    localStorage.setItem("towsonReviews", JSON.stringify(reviews));

    // Show a success message and clear the submitted fields.
    alert.innerHTML = `<div class="alert alert-success">Your review was submitted successfully.</div>`;
    // Reset the form fields to their defaults after the write, before the delayed page navigation.
    event.target.reset();
    // Wait 650 milliseconds so the confirmation is visible before navigating.
    setTimeout(() => {
      // Open the reviewed professor’s profile, where the saved review is included.
      window.location.href = `professor.html?id=${professorId}`;
    }, 650);
  });
}

// PAGE DISPATCH. Each HTML file links js/app.js after its markup, so the script can find the elements that were just parsed.
// The body attributes select the matching initializer: index.html uses home, search.html uses search, professor.html uses professor, and review.html uses review.
// dataset.page exposes the data-page attribute as a JavaScript string. Each comparison below routes to one page's setup.
const page = document.body.dataset.page;
if (page === "home") setupHome();
if (page === "search") setupSearch();
if (page === "professor") setupProfessor();
if (page === "review") setupReview();
