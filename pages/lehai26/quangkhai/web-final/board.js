/* 페이지: 보드(index.html)
   맡은 기능: 실시간 목록, 검색, 정렬, 찜
*/

// 현재 화면에 표시할 영화 목록
let currentMovies = [];

// 찜한 영화 ID 목록
let likedIds = loadLiked();

// ===== 영화 목록 불러오기 =====

async function loadNowPlaying() {
  const board = document.getElementById("board");

  setState(board, "loading", "영화 목록을 불러오는 중입니다.");

  try {
    const data = await fetchJSON(
      tmdbUrl("movie/now_playing", { region: "KR" })
    );

    currentMovies = data.results.map(toMovie);

    renderCards(currentMovies);
  } catch (err) {
    setState(board, "error", "목록을 불러오지 못했습니다: " + err.message);
  }
}

// ===== 검색 =====

async function searchMovies(keyword) {
  const board = document.getElementById("board");

  if (keyword.trim() === "") {
    loadNowPlaying();
    return;
  }

  setState(board, "loading", "검색 중입니다.");

  try {
    const data = await fetchJSON(
      tmdbUrl("search/movie", { query: keyword.trim() })
    );

    currentMovies = data.results.map(toMovie);

    renderCards(currentMovies);
  } catch (err) {
    setState(board, "error", "검색에 실패했습니다: " + err.message);
  }
}

// Enter를 누르면 검색
document.getElementById("q").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    searchMovies(this.value);
  }
});

// ===== 정렬 =====

function sortMovies(list, key) {
  const sorted = [...list];

  if (key === "rating") {
    sorted.sort((a, b) => b.rating - a.rating);
  } else if (key === "date") {
    sorted.sort((a, b) => b.date.localeCompare(a.date));
  } else if (key === "title") {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  }

  return sorted;
}

// 정렬 상자를 바꾸면 다시 그림
document.getElementById("sort").addEventListener("change", function () {
  renderCards(currentMovies);
});

// ===== 찜 기능 =====

function updateLikeCount() {
  document.getElementById("likeCount").textContent = likedIds.length;
}

// 보드 클릭 이벤트 하나로 찜 처리
document.getElementById("board").addEventListener("click", function (e) {
  const button = e.target.closest(".like-button");

  if (!button) {
    return;
  }

  const id = Number(button.dataset.id);

  if (likedIds.includes(id)) {
    likedIds = likedIds.filter(function (item) {
      return item !== id;
    });
  } else {
    likedIds.push(id);
  }

  saveLiked(likedIds);
  renderCards(currentMovies);
});

// 찜 모두 지우기
document.getElementById("clearLikes").addEventListener("click", function () {
  likedIds = [];

  saveLiked(likedIds);
  renderCards(currentMovies);
});

// ===== 영화 카드 그리기 =====

function renderCards(list) {
  const board = document.getElementById("board");
  const sortKey = document.getElementById("sort").value;

  const sortedList = sortMovies(list, sortKey);

  let html = "";

  for (const m of sortedList) {
    let poster = `
      <div class="poster-fallback">
        ${escapeHTML(m.title ? m.title[0] : "?")}
      </div>
    `;

    if (m.poster) {
      poster = `
        <img
          class="poster"
          src="${posterUrl(m.poster, "w342")}"
          alt="${escapeHTML(m.title)} 포스터"
        >
      `;
    }

    let rating = "평점 없음";

    if (m.rating > 0) {
      rating = m.rating.toFixed(1);
    }

    const isLiked = likedIds.includes(Number(m.id));

    html += `
      <article class="card">

        <a class="card-link" href="detail.html?id=${m.id}">
          ${poster}

          <span class="badge">${rating}</span>

          <h2>${escapeHTML(m.title)}</h2>

          <p class="year">
            ${m.year || "개봉일 미정"}
          </p>
        </a>

        <button
          class="like-button"
          type="button"
          data-id="${m.id}"
          aria-label="찜 ${escapeHTML(m.title)}"
        >
          ${isLiked ? "♥" : "♡"}
        </button>

      </article>
    `;
  }

  board.innerHTML = html;

  document.getElementById("count").textContent = list.length;

  updateLikeCount();

  if (list.length === 0) {
    setState(board, "empty", "조건에 맞는 영화가 없습니다.");
  } else {
    setState(board, "done", "");
  }
}

// ===== 시작 =====

loadNowPlaying();