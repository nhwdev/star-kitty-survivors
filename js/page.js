const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const agent = navigator.userAgent;
const apple = /iPhone|iPad|iPod/.test(agent) || (/Mac/.test(agent) && navigator.maxTouchPoints > 1);

// 아이폰과 아이패드에서는 아직 할 수 없다는 것을 첫 버튼 아래에서 알려 줍니다.
const sorry = document.querySelector(".apple");
if (sorry && apple) sorry.hidden = false;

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
