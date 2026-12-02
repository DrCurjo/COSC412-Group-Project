const PROFESSORS = [
  {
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

function storedReviews() {
  try {
    return JSON.parse(localStorage.getItem("towsonReviews") || "[]");
  } catch {
    return [];
  }
}

function allReviewsForProfessor(id, professor) {
  const added = storedReviews().filter(r => Number(r.professorId) === Number(id));
  return [...added, ...(professor.reviews || [])];
}

function averageRating(professor) {
  const reviews = allReviewsForProfessor(professor.id, professor);
  if (!reviews.length) return professor.rating;
  const sum = reviews.reduce((total, review) => total + Number(review.rating), 0);
  return sum / reviews.length;
}

function professorCard(p) {
  const rating = averageRating(p).toFixed(1);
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

function getQuery(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function setupHome() {
  const featured = document.getElementById("featuredProfessors");
  if (featured) featured.innerHTML = PROFESSORS.slice(0, 3).map(professorCard).join("");

  const form = document.getElementById("homeSearchForm");
  const input = document.getElementById("homeSearch");
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input.value.trim();
    window.location.href = `search.html?q=${encodeURIComponent(query)}`;
  });
}

function renderSearch(query = "") {
  const normalized = query.toLowerCase().trim();
  const results = PROFESSORS.filter(p => {
    const haystack = `${p.firstName} ${p.lastName} ${p.department}`.toLowerCase();
    return !normalized || haystack.includes(normalized);
  });

  const container = document.getElementById("searchResults");
  const count = document.getElementById("resultCount");
  if (count) count.textContent = `${results.length} professor${results.length === 1 ? "" : "s"}`;

  if (!container) return;
  container.innerHTML = results.length
    ? results.map(professorCard).join("")
    : `<div class="col-12"><div class="empty-state">No professors matched your search.</div></div>`;
}

function setupSearch() {
  const input = document.getElementById("searchInput");
  const initial = getQuery("q") || "";
  if (input) input.value = initial;
  renderSearch(initial);

  document.getElementById("searchForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input.value.trim();
    const url = new URL(window.location.href);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    history.replaceState({}, "", url);
    renderSearch(query);
  });
}

function setupProfessor() {
  const id = Number(getQuery("id") || 1);
  const p = PROFESSORS.find(prof => prof.id === id) || PROFESSORS[0];
  const reviews = allReviewsForProfessor(p.id, p);
  const rating = averageRating(p).toFixed(1);

  const header = document.getElementById("professorHeader");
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

  const summary = document.getElementById("aiSummary");
  if (summary) summary.textContent = p.summary;

  const reviewList = document.getElementById("reviewList");
  if (reviewList) {
    reviewList.innerHTML = reviews.length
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

  const button = document.getElementById("writeReviewButton");
  if (button) button.href = `review.html?id=${p.id}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setupReview() {
  const select = document.getElementById("professorSelect");
  const selectedId = Number(getQuery("id") || 0);

  if (select) {
    select.innerHTML = `<option value="">Select a professor</option>` +
      PROFESSORS.map(p => `<option value="${p.id}">${p.firstName} ${p.lastName} — ${p.department}</option>`).join("");
    if (selectedId) select.value = String(selectedId);
  }

  document.getElementById("reviewForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const professorId = Number(select.value);
    const rating = Number(document.getElementById("ratingInput").value);
    const text = document.getElementById("reviewText").value.trim();
    const alert = document.getElementById("reviewAlert");

    if (!professorId || Number.isNaN(rating) || rating < 0 || rating > 5 || text.length < 10) {
      alert.innerHTML = `<div class="alert alert-danger">Please choose a professor, enter a rating from 0 to 5, and write at least 10 characters.</div>`;
      return;
    }

    const reviews = storedReviews();
    reviews.unshift({
      professorId,
      rating,
      text,
      date: "Just now"
    });
    localStorage.setItem("towsonReviews", JSON.stringify(reviews));

    alert.innerHTML = `<div class="alert alert-success">Your review was submitted successfully.</div>`;
    event.target.reset();
    setTimeout(() => {
      window.location.href = `professor.html?id=${professorId}`;
    }, 650);
  });
}

const page = document.body.dataset.page;
if (page === "home") setupHome();
if (page === "search") setupSearch();
if (page === "professor") setupProfessor();
if (page === "review") setupReview();
