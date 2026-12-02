// Towson Reviews: shared browser script. Spring Boot serves both the HTML and the API.
// The relative URL keeps requests on the same origin (usually http://localhost:8080).
const API = "/api/professors";
const byId = id => document.getElementById(id);

// Send a request and convert the backend's JSON response into JavaScript data.
// Errors are reported rather than silently falling back to sample data.
async function request(path, options = {}, allowMissing = false) {
  const response = await fetch(path, options);
  if (allowMissing && response.status === 404) return null;
  if (response.status === 204) return null;
  if (!response.ok) {
    const detail = await response.json().catch(() => ({}));
    throw new Error(detail.error || `Request failed (${response.status}).`);
  }
  return response.json();
}

function escapeHtml(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
}
function getQuery(name) { return new URLSearchParams(window.location.search).get(name); }
function errorMessage(error) { return `<div class="alert alert-danger">${escapeHtml(error.message)} Make sure the Spring Boot server and MySQL are running.</div>`; }
function professorName(p) { return `${p.firstName} ${p.lastName}`; }
function ratingText(rating, count) { return count === 0 ? "Not rated" : `★ ${Number(rating).toFixed(1)}`; }
function dateLabel(value) {
  if (!value) return "Recent";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "Recent" : d.toLocaleDateString(undefined, {month:"short",year:"numeric"});
}

// Fetch reviews, calculated average, and saved summary for one professor.
// A missing summary is expected when the database has no summary for that professor.
async function loadFeedback(id) {
  const path = `${API}/${encodeURIComponent(id)}`;
  const [reviews, score, summary] = await Promise.all([
    request(`${path}/reviews`), request(`${path}/reviews/average`), request(`${path}/summary`, {}, true)
  ]);
  return { reviews, rating:score.averageRating, summary };
}

// Build a card using database-backed feedback instead of the hardcoded PROFESSORS array.
async function professorCard(p) {
  const {reviews, rating, summary: savedSummary} = await loadFeedback(p.id);
  const summary = savedSummary?.summaryText || "No review summary available yet.";
  const preview = summary.length > 115 ? summary.slice(0,115) + "..." : summary;
  return `
    <div class="col-md-6 col-lg-4">
      <article class="professor-card h-100 d-flex flex-column">
        <div class="d-flex justify-content-between gap-3 align-items-start">
          <div><div class="small text-secondary">${escapeHtml(p.department)}</div>
            <h3 class="h5 mt-1 mb-2">${escapeHtml(professorName(p))}</h3></div>
          <span class="rating-pill">${ratingText(rating,reviews.length)}</span>
        </div>
        <p class="text-secondary small flex-grow-1">${escapeHtml(preview)}</p>
        <a class="btn btn-outline-dark mt-2" href="professor.html?id=${encodeURIComponent(p.id)}">View Professor</a>
      </article>
    </div>`;
}

// Home: load featured professors from MySQL through Spring Boot, and redirect search input.
async function setupHome() {
  const featured = byId("featuredProfessors");
  const form = byId("homeSearchForm"), input = byId("homeSearch");
  form?.addEventListener("submit", event => {
    event.preventDefault();
    window.location.href = `search.html?q=${encodeURIComponent(input.value.trim())}`;
  });
  if (!featured) return;
  featured.innerHTML = '<div class="text-secondary">Loading professors...</div>';
  try {
    const professors = await request(`${API}/featured`);
    featured.innerHTML = professors.length ? (await Promise.all(professors.map(professorCard))).join("") : '<div class="empty-state">No professors available.</div>';
  } catch (error) { featured.innerHTML = errorMessage(error); }
}

// Search: the backend performs the search against the database and returns matching professor records.
// A sequence number prevents an older slow response from replacing newer search results.
let searchSequence = 0;
async function renderSearch(query = "") {
  const sequence = ++searchSequence;
  const container = byId("searchResults"), count = byId("resultCount");
  if (!container) return;
  container.innerHTML = '<div class="text-secondary">Searching...</div>';
  if (count) count.textContent = "";
  try {
    const results = await request(query ? `${API}/search?q=${encodeURIComponent(query)}` : API);
    const html = await Promise.all(results.map(professorCard));
    if (sequence !== searchSequence) return;
    if (count) count.textContent = `${results.length} professor${results.length === 1 ? "" : "s"}`;
    container.innerHTML = html.length ? html.join("") : '<div class="col-12"><div class="empty-state">No professors matched your search.</div></div>';
  } catch (error) { if (sequence === searchSequence) container.innerHTML = errorMessage(error); }
}
function setupSearch() {
  const input = byId("searchInput"), initial = getQuery("q") || "";
  if (input) input.value = initial;
  byId("searchForm")?.addEventListener("submit", event => {
    event.preventDefault();
    const query = input.value.trim();
    const url = new URL(window.location.href);
    if (query) url.searchParams.set("q",query); else url.searchParams.delete("q");
    history.replaceState({}, "", url);
    renderSearch(query);
  });
  return renderSearch(initial);
}

// Profile: retrieve the selected professor, ratings, reviews, and saved summary from the API.
async function setupProfessor() {
  const id = getQuery("id");
  const header = byId("professorHeader"), summary = byId("aiSummary"), list = byId("reviewList"), button = byId("writeReviewButton");
  if (button) button.style.display = "none";
  if (header) header.textContent = "Loading professor...";
  try {
    if (!id || !/^\d+$/.test(id)) throw new Error("Choose a valid professor from the search page.");
    const p = await request(`${API}/${encodeURIComponent(id)}`);
    const feedback = await loadFeedback(p.id);
    const reviews = feedback.reviews;
    if (header) header.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between gap-3 align-items-center">
        <div><div class="small text-secondary">${escapeHtml(p.department)}</div>
          <h1 class="display-6 fw-bold mb-1">${escapeHtml(professorName(p))}</h1>
          <div class="text-secondary">${reviews.length} review${reviews.length === 1 ? "" : "s"}</div></div>
        <div class="text-center"><div class="rating-pill fs-5">${ratingText(feedback.rating,reviews.length)}</div>
          <div class="small text-secondary mt-1">Average rating</div></div>
      </div>`;
    if (summary) summary.textContent = feedback.summary?.summaryText || "No review summary available yet.";
    setupSummary(p.id, feedback.summary);
    if (list) list.innerHTML = reviews.length ? reviews.map(r => `
      <article class="review-item"><div class="d-flex justify-content-between gap-3">
        <strong>★ ${Number(r.rating).toFixed(1)}</strong><span class="small text-secondary">${escapeHtml(dateLabel(r.createdAt))}</span>
      </div><p class="mb-0 mt-2">${escapeHtml(r.reviewText)}</p></article>`).join("") : '<div class="empty-state">No reviews yet. Be the first to write one.</div>';
    if (button) { button.href = `review.html?id=${encodeURIComponent(p.id)}`; button.style.display = ""; }
  } catch (error) { if (header) header.innerHTML = errorMessage(error); }
}

function setupSummary(professorId, savedSummary) {
  const button = byId("generateSummaryButton");
  const summary = byId("aiSummary");
  const meta = byId("aiSummaryMeta");
  if (!button || !summary || !meta) return;

  function render(data) {
    const updatedAt = data?.updatedAt ? new Date(data.updatedAt) : null;
    button.textContent = data?.summaryText ? "Refresh summary" : "Generate summary";
    if (data?.summaryText) summary.textContent = data.summaryText;
    meta.textContent = updatedAt && !Number.isNaN(updatedAt.getTime())
      ? `Saved ${updatedAt.toLocaleString()}`
      : "";
  }

  render(savedSummary);
  button.disabled = false;
  button.addEventListener("click", async () => {
    button.disabled = true;
    button.textContent = "Generating…";
    meta.textContent = "Generating a summary from student reviews…";
    try {
      const generated = await request(`${API}/${encodeURIComponent(professorId)}/summary`, {method: "POST"});
      if (generated) savedSummary = generated;
      render(savedSummary);
      if (!generated) meta.textContent = "At least 3 written reviews are required to generate a summary.";
    } catch (error) {
      render(savedSummary);
      meta.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });
}

// Review form: populate the dropdown from the real database, and POST a valid review.
async function setupReview() {
  const select = byId("professorSelect"), form = byId("reviewForm"), alert = byId("reviewAlert");
  const selectedId = getQuery("id"), submit = form?.querySelector('button[type="submit"]');
  if (!select || !form || !alert) return;
  if (submit) submit.disabled = true;
  try {
    const professors = await request(API);
    select.innerHTML = '<option value="">Select a professor</option>' + professors.map(p => `<option value="${encodeURIComponent(p.id)}">${escapeHtml(professorName(p))} — ${escapeHtml(p.department)}</option>`).join("");
    if (selectedId) select.value = selectedId;
    if (submit) submit.disabled = false;
  } catch (error) { alert.innerHTML = errorMessage(error); return; }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const professorId = select.value, rawRating = byId("ratingInput").value;
    const rating = Number(rawRating), text = byId("reviewText").value.trim();
    if (!professorId || rawRating === "" || !Number.isFinite(rating) || rating < 0 || rating > 5 || text.length < 10 || text.length > 800) {
      alert.innerHTML = '<div class="alert alert-danger">Choose a professor, enter a rating from 0 to 5, and write 10 to 800 characters.</div>';
      return;
    }
    if (submit) submit.disabled = true;
    try {
      // The backend validates this again and saves it to MySQL. No browser-local storage is used.
      await request(`${API}/${encodeURIComponent(professorId)}/reviews`, {
        method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({rating,reviewText:text})
      });
      alert.innerHTML = '<div class="alert alert-success">Your review was submitted successfully.</div>';
      window.location.href = `professor.html?id=${encodeURIComponent(professorId)}`;
    } catch (error) { alert.innerHTML = errorMessage(error); if (submit) submit.disabled = false; }
  });
}

// The HTML data-page attribute selects the proper page initializer.
const page = document.body.dataset.page;
if (page === "home") setupHome();
if (page === "search") setupSearch();
if (page === "professor") setupProfessor();
if (page === "review") setupReview();
