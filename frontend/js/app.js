const API_BASE_URL = "http://localhost:8080";

const PROFESSORS = [
  {
    id: 1,
    firstName: "Jordan",
    lastName: "Smith",
    department: "Computer and Information Sciences",
    rating: 4.5,
    summary: "Students commonly describe this professor as organized, approachable, and clear when explaining difficult material. Reviews also mention that assignments require steady effort and keeping up with weekly work.",
    reviews: []
  },
  {
    id: 2,
    firstName: "Taylor",
    lastName: "Nguyen",
    department: "Mathematics",
    rating: 4.2,
    summary: "Feedback often mentions detailed examples, clear grading expectations, and a fast class pace. Students recommend attending class regularly and practicing problems outside of lecture.",
    reviews: []
  },
  {
    id: 3,
    firstName: "Morgan",
    lastName: "Davis",
    department: "Business Analytics",
    rating: 3.9,
    summary: "Students appreciate practical examples and project-based assignments. Common concerns include heavier workloads near major project deadlines.",
    reviews: []
  },
  {
    id: 4,
    firstName: "Casey",
    lastName: "Williams",
    department: "Psychology",
    rating: 4.7,
    summary: "Reviews consistently highlight engaging lectures, supportive communication, and well-structured exams. Students often recommend taking good notes during class.",
    reviews: []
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

async function fetchDatabaseReviews(professorId) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/professors/${professorId}/reviews`);
    if (!response.ok) return [];
    const data = await response.json();
    return data.map(r => ({
      rating: r.rating,
      text: r.reviewText,
      date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "Database"
    }));
  } catch {
    return [];
  }
}

function averageRating(reviews, fallbackRating) {
  if (!reviews.length) return fallbackRating;
  const sum = reviews.reduce((total, review) => total + Number(review.rating), 0);
  return sum / reviews.length;
}

async function buildProfessorCard(p) {
  const dbReviews = await fetchDatabaseReviews(p.id);
  const localReviews = allReviewsForProfessor(p.id, p);
  const reviews = [...dbReviews, ...localReviews];
  const rating = averageRating(reviews, p.rating).toFixed(1);

  let cardSummary = p.summary;
  try {
    const savedSummary = await fetchProfessorSummary(p.id);
    if (savedSummary?.summaryText) {
      cardSummary = savedSummary.summaryText;
    }
  } catch {
    // Keep fallback summary if backend is offline or unreachable
  }

  return `
    <div class="col-md-6 col-lg-4">
      <article class="professor-card h-100 d-flex flex-column">
        <div class="d-flex justify-content-between gap-3 align-items-start">
          <div>
            <div class="small text-secondary">${escapeHtml(p.department)}</div>
            <h3 class="h5 mt-1 mb-2">${escapeHtml(p.firstName)} ${escapeHtml(p.lastName)}</h3>
          </div>
          <span class="rating-pill">★ ${rating}</span>
        </div>
        <p class="text-secondary small flex-grow-1">${escapeHtml(cardSummary.slice(0, 115))}...</p>
        <a class="btn btn-outline-dark mt-2" href="professor.html?id=${p.id}">View Professor</a>
      </article>
    </div>`;
}

function getQuery(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function setupHome() {
  const featured = document.getElementById("featuredProfessors");
  if (featured) {
    Promise.all(PROFESSORS.slice(0, 3).map(buildProfessorCard)).then((cards) => {
      featured.innerHTML = cards.join("");
    });
  }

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
  if (!results.length) {
    container.innerHTML = `<div class="col-12"><div class="empty-state">No professors matched your search.</div></div>`;
    return;
  }

  Promise.all(results.map(buildProfessorCard)).then((cards) => {
    container.innerHTML = cards.join("");
  });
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

function renderSummaryState(data, fallbackText, isLiveSummary = false) {
  const summaryEl = document.getElementById("aiSummary");
  const metaEl = document.getElementById("aiSummaryMeta");
  const buttonEl = document.getElementById("generateSummaryButton");

  if (summaryEl) {
    summaryEl.textContent = data?.summaryText || fallbackText;
  }

  if (buttonEl) {
    buttonEl.textContent = data?.summaryText ? "Refresh summary" : "Generate summary";
  }

  if (metaEl) {
    if (data?.updatedAt) {
      const formattedDate = new Date(data.updatedAt).toLocaleString();
      metaEl.textContent = isLiveSummary
        ? `Generated & saved: ${formattedDate}`
        : `Saved summary: ${formattedDate}`;
    } else {
      metaEl.textContent = "Showing default summary until generated from backend reviews.";
    }
  }
}

async function fetchProfessorSummary(professorId) {
  const response = await fetch(`${API_BASE_URL}/api/professors/${professorId}/summary`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`GET summary failed (${response.status})`);
  }
  return response.json();
}

async function generateProfessorSummary(professorId) {
  const response = await fetch(`${API_BASE_URL}/api/professors/${professorId}/summary`, {
    method: "POST"
  });
  if (response.status === 204) {
    return { noContent: true };
  }
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `POST summary failed (${response.status})`);
  }
  return response.json();
}

async function setupProfessor() {
  const id = Number(getQuery("id") || 1);
  const p = PROFESSORS.find(prof => prof.id === id) || PROFESSORS[0];
  const dbReviews = await fetchDatabaseReviews(p.id);
  const localReviews = allReviewsForProfessor(p.id, p);
  const reviews = [...dbReviews, ...localReviews];
  const rating = averageRating(reviews, p.rating).toFixed(1);

  const header = document.getElementById("professorHeader");
  if (header) {
    header.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between gap-3 align-items-center">
        <div>
          <div class="small text-secondary">${escapeHtml(p.department)}</div>
          <h1 class="display-6 fw-bold mb-1">${escapeHtml(p.firstName)} ${escapeHtml(p.lastName)}</h1>
          <div class="text-secondary">${reviews.length} review${reviews.length === 1 ? "" : "s"}</div>
        </div>
        <div class="text-center">
          <div class="rating-pill fs-5">★ ${rating}</div>
          <div class="small text-secondary mt-1">Average rating</div>
        </div>
      </div>`;
  }

  renderSummaryState(null, p.summary, false);

  try {
    const savedSummary = await fetchProfessorSummary(p.id);
    if (savedSummary?.summaryText) {
      renderSummaryState(savedSummary, p.summary, false);
    }
  } catch {
    // Keep fallback summary if backend is offline or unreachable
  }

  const generateButton = document.getElementById("generateSummaryButton");
  const metaEl = document.getElementById("aiSummaryMeta");
  generateButton?.addEventListener("click", async () => {
    generateButton.disabled = true;
    generateButton.textContent = "Generating...";
    if (metaEl) metaEl.textContent = "Contacting AI summary service...";

    try {
      const result = await generateProfessorSummary(p.id);
      if (result?.noContent) {
        if (metaEl) {
          metaEl.textContent = "At least 3 reviews in the database are required to generate an AI summary.";
        }
        generateButton.textContent = "Generate summary";
      } else if (result?.summaryText) {
        renderSummaryState(result, p.summary, true);
      }
    } catch (error) {
      if (metaEl) {
        metaEl.textContent = error.message || "Could not generate AI summary right now.";
      }
      generateButton.textContent = "Generate summary";
    } finally {
      generateButton.disabled = false;
    }
  });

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

  document.getElementById("reviewForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const professorId = Number(select.value);
    const rating = Number(document.getElementById("ratingInput").value);
    const text = document.getElementById("reviewText").value.trim();
    const alert = document.getElementById("reviewAlert");

    if (!professorId || Number.isNaN(rating) || rating < 0 || rating > 5 || text.length < 10) {
      alert.innerHTML = `<div class="alert alert-danger">Please choose a professor, enter a rating from 0 to 5, and write at least 10 characters.</div>`;
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/professors/${professorId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: rating,
          reviewText: text
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        alert.innerHTML = `<div class="alert alert-danger">${escapeHtml(errData.error || `Could not save review (${response.status}).`)}</div>`;
        return;
      }

      alert.innerHTML = `<div class="alert alert-success">Your review was submitted to the database!</div>`;
      event.target.reset();
      setTimeout(() => {
        window.location.href = `professor.html?id=${professorId}`;
      }, 650);
    } catch {
      const reviews = storedReviews();
      reviews.unshift({
        professorId,
        rating,
        text,
        date: "Just now"
      });
      localStorage.setItem("towsonReviews", JSON.stringify(reviews));

      alert.innerHTML = `<div class="alert alert-warning">Saved locally because the backend server wasn't reachable.</div>`;
      event.target.reset();
      setTimeout(() => {
        window.location.href = `professor.html?id=${professorId}`;
      }, 650);
    }
  });
}

const page = document.body.dataset.page;
if (page === "home") setupHome();
if (page === "search") setupSearch();
if (page === "professor") setupProfessor();
if (page === "review") setupReview();