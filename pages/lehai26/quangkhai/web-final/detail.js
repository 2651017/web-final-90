
/* 페이지: 상세(detail.html)
   맡은 기능: 영화 상세 정보
*/

// 영화 상세 정보 불러오기
async function loadDetail() {
  const detail = document.getElementById("detail");
  const id = getParam("id");

  if (!id) {
    setState(detail, "error", "영화 번호가 없습니다.");
    return;
  }

  setState(detail, "loading", "영화 정보를 불러오는 중입니다.");

  try {
    // 영화 상세 정보 API 호출
    const data = await fetchJSON(tmdbUrl("movie/" + id));

    const movie = toMovie(data);

    document.title = movie.title;

    // 포스터 표시
    let poster = `
      <div class="poster-fallback">
        ${escapeHTML(movie.title[0] || "?")}
      </div>
    `;

    if (movie.poster) {
      poster = `
        <img
          class="poster"
          src="${posterUrl(movie.poster, "w342")}"
          alt="${escapeHTML(movie.title)} 포스터"
        >
      `;
    }

    // 장르 목록
    let genres = "정보 없음";

    if (data.genres && data.genres.length > 0) {
      genres = data.genres
        .map(function (genre) {
          return genre.name;
        })
        .join(", ");
    }

    // 상영 시간
    const runtime = data.runtime
      ? data.runtime + "분"
      : "정보 없음";

    // 개봉일
    const releaseDate = movie.date || "정보 없음";

    // 평점
    const rating = movie.rating > 0
      ? movie.rating.toFixed(1)
      : "평점 없음";

    // 영화 상세 정보 출력
    detail.innerHTML = `
      ${poster}

      <div class="info">
        <h1>${escapeHTML(movie.title)}</h1>

        <p class="tagline">
          ${escapeHTML(data.tagline || "")}
        </p>

        <p><strong>평점:</strong> ${rating}</p>

        <p><strong>개봉일:</strong>
          ${escapeHTML(releaseDate)}
        </p>

        <p><strong>장르:</strong>
          ${escapeHTML(genres)}
        </p>

        <p><strong>상영 시간:</strong>
          ${escapeHTML(runtime)}
        </p>

        <h2>줄거리</h2>

        <p class="overview">
          ${escapeHTML(movie.overview)}
        </p>
      </div>
    `;

    setState(detail, "done", "");

  } catch (err) {
    setState(
      detail,
      "error",
      "영화 정보를 불러오지 못했습니다: " + err.message
    );
  }
}

loadDetail();
