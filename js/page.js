const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const agent = navigator.userAgent;
const apple = /iPhone|iPad|iPod/.test(agent) || (/Mac/.test(agent) && navigator.maxTouchPoints > 1);

// 아이폰과 아이패드에서는 아직 할 수 없다는 것을 첫 버튼 아래에서 알려 줍니다.
const sorry = document.querySelector(".apple");
if (sorry && apple) sorry.hidden = false;

// 맨 아래의 연도는 해가 바뀌면 저절로 바뀝니다.
for (const year of document.querySelectorAll(".year")) year.textContent = new Date().getFullYear();

// 누르면 폴짝 뛰고 별이 터집니다.
function burst(x, y) {
  if (still) return;
  for (let i = 0; i < 10; i++) {
    const star = document.createElement("i");
    star.className = "sprite shot spark";
    const angle = (i / 10) * Math.PI * 2;
    star.style.cssText = `left:${x}px;top:${y}px;--x:${i % 3 ? 0 : 3};--y:${i % 3 ? 0 : 1};--dx:${Math.cos(angle) * 110}px;--dy:${Math.sin(angle) * 110}px`;
    star.addEventListener("animationend", () => star.remove());
    document.body.append(star);
  }
}
for (const card of document.querySelectorAll("button.card")) {
  card.addEventListener("click", () => {
    const friend = card.querySelector(".friend");
    const box = friend.getBoundingClientRect();
    burst(box.x + box.width / 2, box.y + box.height / 2);
    friend.classList.remove("hop");
    void friend.offsetWidth;
    friend.classList.add("hop");
  });
  card.querySelector(".friend").addEventListener("animationend", (e) => e.target.classList.remove("hop"));
}

// 같은 종류의 칸은 좌우로 넘깁니다. 한눈에 다 보이는 넓은 화면에서는 점과 화살표를 숨깁니다.
for (const swipe of document.querySelectorAll(".swipe")) {
  const words = document.documentElement.lang === "en" ? ["Previous", "Next"] : ["이전", "다음"];
  const turn = document.createElement("div");
  turn.className = "turn";
  const [back, next] = words.map((word, i) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `button quiet ${i ? "next" : "back"}`;
    button.setAttribute("aria-label", word);
    return button;
  });
  const dots = document.createElement("div");
  dots.className = "dots";
  turn.append(back, dots, next);
  swipe.after(turn);

  let step, seen, stops;
  const now = () => (swipe.scrollLeft + swipe.clientWidth >= swipe.scrollWidth - 2 ? stops - 1 : Math.round(swipe.scrollLeft / step));
  const mark = () => {
    const at = now();
    [...dots.children].forEach((dot, i) => dot.classList.toggle("on", i === at));
    back.disabled = at === 0;
    next.disabled = at === stops - 1;
  };
  const measure = () => {
    const [first, second] = swipe.children;
    step = second.offsetLeft - first.offsetLeft;
    seen = Math.max(1, Math.floor((swipe.clientWidth + 1) / step));
    stops = swipe.scrollWidth - swipe.clientWidth > 2 ? swipe.children.length - seen + 1 : 1;
    turn.hidden = stops === 1;
    dots.replaceChildren(...Array.from({ length: stops }, () => document.createElement("i")));
    mark();
  };
  const go = (way) => swipe.scrollTo({ left: (now() + way * seen) * step, behavior: still ? "auto" : "smooth" });
  back.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));
  swipe.addEventListener("scroll", mark, { passive: true });
  new ResizeObserver(measure).observe(swipe);
  // 넘겼을 때 사진이 늦게 뜨지 않게, 가까이 오면 옆 칸의 사진도 받아 둡니다.
  new IntersectionObserver(([near], watch) => {
    if (!near.isIntersecting) return;
    for (const photo of swipe.querySelectorAll("img")) photo.loading = "eager";
    watch.disconnect();
  }, { rootMargin: "800px" }).observe(swipe);
}

// 영상은 화면에 보일 때만 재생합니다. 사용자가 멈추면 다시 켜지 않습니다.
const film = document.querySelector("video");
if (film) {
  const button = document.querySelector(".film-button");
  const words = document.documentElement.lang === "en" ? ["Play", "Pause"] : ["재생하기", "멈추기"];
  let stopped = still;
  const label = () => (button.textContent = words[film.paused ? 0 : 1]);
  film.addEventListener("play", label);
  film.addEventListener("pause", label);
  label();
  button.addEventListener("click", () => {
    stopped = !film.paused;
    stopped ? film.pause() : film.play();
  });
  new IntersectionObserver(([seen]) => {
    if (!seen.isIntersecting) film.pause();
    else if (!stopped) film.play().catch(label);
  }, { threshold: 0.3 }).observe(film);
}

// 보고 있는 폰이나 컴퓨터에 맞는 칸을 금색으로 알려 주고, 켜는 방법도 맨 앞에 펼쳐 놓습니다.
if (document.querySelector(".system")) {
  const mine = /Android/.test(agent) ? "android" : /Windows/.test(agent) ? "windows" : /Mac/.test(agent) ? "mac" : /Linux|X11/.test(agent) ? "linux" : "";
  // 앱 안에서 열면 파일이 안 받아질 수 있어서, 다른 브라우저로 여는 방법을 알려 줍니다.
  const inApp = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|KAKAOTALK|NAVER\(inapp|\bLine\/|Twitter/i.test(agent);
  if (apple) document.getElementById("iphone").hidden = false;
  else if (inApp) document.getElementById("in-app").hidden = false;
  if (mine && !apple) {
    document.getElementById(mine).classList.add("mine");
    const how = document.getElementById(`how-${mine}`);
    how.open = true;
    document.querySelector(".hows").prepend(how);
  }
}

// 주소를 복사합니다. 복사를 막는 앱에서는 주소를 골라 두어 직접 복사할 수 있게 합니다.
for (const button of document.querySelectorAll(".copy")) {
  button.addEventListener("click", async () => {
    const address = button.previousElementSibling;
    try {
      await navigator.clipboard.writeText(`https://${address.textContent}`);
      button.textContent = button.dataset.done;
    } catch {
      getSelection().selectAllChildren(address);
    }
  });
}
