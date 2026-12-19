// DOM interaction tests. No WebGL or video decoder required.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
const { JSDOM, VirtualConsole } = require("jsdom");
const consoleProxy = new VirtualConsole();
consoleProxy.on("jsdomError", (e) => console.warn(e.message.slice(0, 120)));
const { window: w } = new JSDOM(fs.readFileSync("dist/index.html", "utf8"), {
  url: "https://localhost/",
  runScripts: "outside-only",
  pretendToBeVisual: true,
  virtualConsole: consoleProxy,
});
const d = w.document;
w.matchMedia = () => ({
  matches: false,
  addEventListener() {},
  removeEventListener() {},
  addListener() {},
  removeListener() {},
});
w.ResizeObserver = w.IntersectionObserver = class {
  observe() {}
  disconnect() {}
  unobserve() {}
};
w.HTMLElement.prototype.scrollIntoView = function () {
  w.scrollTarget = this.id;
};
w.HTMLDialogElement.prototype.showModal = function () {
  this.setAttribute("open", "");
};
w.HTMLDialogElement.prototype.close = function () {
  this.removeAttribute("open");
};
w.HTMLCanvasElement.prototype.getContext = () => null;
w.HTMLMediaElement.prototype.play = async function () {
  this.dispatchEvent(new w.Event("play"));
};
w.HTMLMediaElement.prototype.pause = function () {
  this.dispatchEvent(new w.Event("pause"));
};
w.addEventListener("error", (e) => {
  console.error(e.message);
  process.exitCode = 1;
});
const wait = () => new Promise((r) => setTimeout(r, 55));
const $ = (s) => d.querySelector(s);
// history.back() dispatches popstate asynchronously, sometimes on the next
// jsdom tick after React commits. Wait for the real view to leave the DOM.
async function waitForDismissal(selector) {
  const deadline = Date.now() + 3500;
  while ($(selector) && Date.now() < deadline) await wait();
  assert(!$(selector), selector + " still open after navigation");
}
const hit = async (s) => {
  assert($(s), s);
  $(s).click();
  if (s === ".exit") return waitForDismissal("dialog[open]");
  if (s === ".inside .back") return waitForDismissal(".inner");
  await wait();
};
function glass() {
  assert(d.querySelectorAll("button").length > 0);
  for (const e of d.querySelectorAll("button"))
    assert(
      e.matches(".lg-glass.lg-button.optic") && (e.textContent.trim() || e.getAttribute("aria-label")),
    );
  for (const e of d.querySelectorAll("img, video"))
    assert(fs.existsSync("dist/" + e.getAttribute("src")));
}
let turns = [];
w.HTMLElement.prototype.animate = function (frames, opts) {
  const a = {
    target: this,
    frames,
    opts,
    playState: "running",
    cancel() {
      this.playState = "idle";
    },
  };
  turns.push(a);
  return a;
};
const event = (el, type, props) =>
  el.dispatchEvent(Object.assign(new w.Event(type, { bubbles: true }), props));
const key = (key) => event($("dialog"), "keydown", { key });
const swipe = async (selector, x, y) => {
  const el = $(selector);
  event(el, "touchstart", { touches: [{ clientX: 210, clientY: 120 }] });
  event(el, "touchend", { changedTouches: [{ clientX: 210 + x, clientY: 120 + y }] });
  await wait();
};
(async () => {
  const entry = $('script[type="module"]').getAttribute("src");
  w.eval(fs.readFileSync("dist/" + entry, "utf8"));
  await wait();
  glass();
  for (const selector of ["nav .flower", "footer .flower"]) {
    const el = $(selector);
    assert(el && !el.closest("button,a"));
    event(el, "pointerover", { pointerType: "mouse" });
    const a = turns.at(-1);
    assert.equal(a.target, el.querySelector("img"));
    assert.equal(a.frames.at(-1).transform, "rotate(2turn)");
    assert.equal(a.opts.iterations, 1);
    event(el, "pointerout", { pointerType: "mouse", relatedTarget: d.body });
    assert.equal(a.playState, "idle");
    event(el, "pointerdown", { pointerType: "touch" });
    const b = turns.at(-1);
    assert.notEqual(a, b);
    event(el, "pointerout", { pointerType: "touch", relatedTarget: d.body });
    assert.equal(b.playState, "running");
    event(el, "pointerdown", { pointerType: "touch" });
    assert.equal(turns.at(-1), b);
  }
  assert.deepEqual(
    [...d.querySelectorAll("#works .entryText>span")].map((el) => el.textContent),
    ["影视与短片", "直播", "舞台剧", "活动主持", "实景互动", "舞蹈"],
  );
  assert.deepEqual(
    [...d.querySelectorAll("#beyond .entryText>span")].map((el) => el.textContent),
    ["字里行间", "光影手记", "动态影像", "健身教练"],
  );
  assert.equal(d.querySelectorAll(".entry").length, 10);
  assert.equal($("#works .thumb img").getAttribute("src"), "./assets/film-interior.webp");
  await hit('[aria-label="画廊排列"]');
  assert.equal(d.querySelectorAll(".gallery").length, 2);
  await hit('[aria-label="列表排列"]');
  assert(!$(".gallery"));
  const links = [];
  w.open = (url) => links.push(url);
  w.scrollTo = () => {};
  for (const [i, name] of [
    "影视与短片",
    "直播",
    "舞台剧",
    "活动主持",
    "实景互动",
    "舞蹈",
    "字里行间",
    "光影手记",
    "动态影像",
    "健身教练",
  ].entries()) {
    await hit('[aria-label="进入' + name + '"]');
    glass();
    assert($(".inside h1").textContent.startsWith(name));
    const rows = [...d.querySelectorAll(".project")];
    assert.equal(rows.length, [11, 2, 4, 7, 2, 3, 0, 0, 0, 0][i]);
    for (const row of rows) {
      row.click();
      await wait();
      glass();
      assert($("dialog[open] .coverArt"));
      if ($(".switchCover")) {
        const first = $(".coverArt").src;
        let steps = 0;
        do {
          assert(++steps <= 3, "Unexpected project media count");
          await hit(".switchCover button:last-child");
          glass();
        } while ($(".coverArt").src !== first);
      }
      await hit(".exit");
      assert(!$("dialog[open]"));
    }
    if (i === 6) {
      assert.equal(d.querySelectorAll(".essay").length, 2);
      for (const row of d.querySelectorAll(".essay")) row.click();
    }
    if (i === 8) {
      assert($(".network").disabled);
      assert($('.lg-glass.channels[data-variant="clear"]'));
      assert.equal(d.querySelectorAll(".channels button[data-within]").length, 3);
      await hit(".channels .network");
      assert($("#clips").hidden);
      await hit(".channels .network");
      assert(!$("#clips").hidden);
      for (const row of d.querySelectorAll(".clip")) row.click();
    }
    if (i === 7 || i === 9) {
      assert.equal(d.querySelectorAll(".print").length, i === 7 ? 29 : 4);
      await hit(".print");
      assert($(".coverArt").src.endsWith(i === 7 ? "p17.webp" : "56.webp"));
      await hit(".magnify");
      assert($(".magnified"));
      await hit(".magnify");
      await swipe(".coverStage", -110, 3);
      glass();
      assert($(".coverArt").src.endsWith(i === 7 ? "p39.webp" : "98.webp"));
      await hit(".exit");
    }
    await hit(".inside .back");
    assert(!$(".inner"));
  }
  assert.deepEqual(links, [
    "https://mp.weixin.qq.com/s/EGUFSqmyrsqbiXJfNBEERg",
    "https://mp.weixin.qq.com/s/9HuznKp2q_O4m8qIAyLe5g",
    "https://weixin.qq.com/sph/AIXNEX7E0P",
    "https://weixin.qq.com/sph/AQ0NKzKthZ",
  ]);
  assert.equal($(".identity .motto em").textContent, "Still becoming.");
  assert(!$(".identity .roles"));
  const names = ["花信 Bloom", "青黛 Indigo", "鎏金 Gilded", "棱镜 Prism", "竹韵 Bamboo"];
  const frame = () => $(".cardFrame img").getAttribute("src");
  for (let i = 1; i <= 5; i++) {
    assert.equal($(".cardCaption .cardName").textContent, names[i - 1]);
    assert.equal(frame(), "./assets/card-" + i + ".webp");
    glass();
    await hit('[aria-label="下一张模卡"]');
  }
  assert.equal(frame(), "./assets/card-1.webp");
  await swipe(".cardPreview", 40, 125);
  assert.equal(frame(), "./assets/card-1.webp");
  await swipe(".cardPreview", -60, 5);
  assert.equal(frame(), "./assets/card-2.webp");
  await hit(".cardFrame");
  glass();
  assert($(".bookMode"));
  assert.equal($(".bookMode .cardName").textContent, names[1]);
  await hit(".magnify");
  assert($(".magnified"));
  await swipe(".coverStage", -120, 10);
  assert.equal($(".coverArt").getAttribute("src"), "./assets/card-2.webp");
  await hit(".magnify");
  assert(!$(".magnified"));
  key("ArrowRight");
  await wait();
  assert.equal($(".coverArt").getAttribute("src"), "./assets/card-3.webp");
  await swipe(".coverStage", 80, 0);
  assert.equal($(".coverArt").getAttribute("src"), "./assets/card-2.webp");
  await hit(".exit");
  assert.equal(frame(), "./assets/card-2.webp");
  await hit('[aria-label="上一张模卡"]');
  assert.equal(frame(), "./assets/card-1.webp");
  for (const [i, id] of [
    [3, "cards"],
    [4, "works"],
    [5, "beyond"],
    [1, "home"],
  ]) {
    await hit('[aria-label="打开菜单"]');
    glass();
    assert(!$(".menuOptions").textContent.includes("关于我"));
    assert($(".menuOptions").textContent.includes("自我介绍"));
    await hit(".menuOptions button:nth-of-type(" + i + ")");
    assert.equal(w.scrollTarget, id);
  }
  await hit("nav .actions button:nth-child(2)");
  assert($(".aboutCard"));
  glass();
  assert.equal($(".aboutCard img").getAttribute("src"), "./assets/about-v2.webp");
  await hit(".aboutCard .intro");
  glass();
  assert($("video"));
  assert.equal($("video").getAttribute("src"), "./assets/intro-v2.mp4");
  await hit('[aria-label="静音"]');
  assert($("video").muted);
  await hit('[aria-label="暂停"]');
  await hit('[aria-label="播放"]');
  await hit(".exit");
  await hit(".deskOnly");
  assert.equal(w.scrollTarget, "works");
  await hit(".back");
  assert.equal(w.scrollTarget, "home");
  console.log(
    "Passed: 2 flowers, 5 comp cards, 10 collections, 29 projects, 29 photographs, 4 certificates and 4 links, swipes, keyboard, both layouts, Glisse, menu, about, intro and jumps.",
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => {
    w.close();
    process.exit(process.exitCode || 0);
  });
