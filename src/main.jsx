import {
  cards,
  catalogue,
  photos,
  certificates,
  essays,
  channels,
  bilibili,
  specialTitles,
} from "./collection.js";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { Button, Glass } from "glisse";
import "./site.css";

const works = [
  ["film-interior", "影视与短片", "Film & Shorts", "62% 49%"],
  ["stream", "直播", "Live Streaming", "52% 47%"],
  ["theatre", "舞台剧", "Theatre", "48% 40%"],
  ["emcee", "活动主持", "Hosting", "47% 47%"],
  ["immersive", "实景互动", "Immersive Theatre", "42% 35%"],
  ["dance", "舞蹈", "Dance", "62% 46%"],
];
const beyond = [
  ["words", "字里行间", "Writing", "55% 50%"],
  ["lens", "光影手记", "Photography", "49% 48%"],
  ["motion", "动态影像", "Motion", "66% 50%"],
  ["other", "健身教练", "Fitness Coaching", "50% 18%"],
];
function CardName({ index }) {
  const [title, english] = cards[index];
  return (
    <span className="cardName">
      {title} <em lang="en">{english}</em>
    </span>
  );
}
const groups = { works, beyond };
const cardSrc = (i) => "./assets/card-" + (i + 1) + ".webp";
const cycle = (i, n) => (i + n) % n;
const twoDigits = (n) => String(n).padStart(2, "0");

function Icon({ name }) {
  const paths = {
    out: <path d="M5 19 19 5H7m12 0v12" />,
    chevron: <path d="M4 8l8 8 8-8" />,
    tv: (
      <>
        <rect x="2" y="6" width="20" height="15" rx="4" />
        <path d="m6 2 4 4m8-4-4 4M7 12v2m10-2v2" />
      </>
    ),
    wechat: <path d="M12 12C6 1-1 2 3 15c3 10 5 4 9-3 6-11 13-10 9 3-3 10-5 4-9-3Z" />,
    zoomIn: (
      <>
        <circle cx="10" cy="10" r="7" />
        <path d="M15 15l6 6M7 10h6M10 7v6" />
      </>
    ),
    zoomOut: (
      <>
        <circle cx="10" cy="10" r="7" />
        <path d="M15 15l6 6M7 10h6" />
      </>
    ),
    prev: <path d="M14.5 5 7.5 12l7 7" />,
    next: <path d="m9.5 5 7 7-7 7" />,
    menu: <path d="M3 5h18M3 12h18M3 19h18" />,
    close: <path d="m5 5 14 14M19 5 5 19" />,
    plus: <path d="M3 12h18M12 3v18" />,
    grid: (
      <>
        {[3, 14].flatMap((x) =>
          [3, 14].map((y) => <rect key={x + ":" + y} x={x} y={y} width="7" height="7" rx="1.4" />),
        )}
      </>
    ),
    list: <path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12" />,
    play: (
      <path
        d="M6 3.7 Q6 2.5 7.3 3.2L21 11.3Q22 12 21 12.7L7.3 20.8Q6 21.5 6 20.3Z"
        stroke="none"
        fill="currentColor"
      />
    ),
    pause: <path d="M7.8 5v14M16.2 5v14" strokeWidth="3.8" />,
    repeat: <path d="M4 5v6h6M4 11a8.2 8.2 0 1 1 1 6" />,
    sound: <path d="M3 9h4l5-4v14l-5-4H3ZM16 8q3 4 0 8m3-11q5 7 0 14" />,
    mute: <path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6" />,
  };
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
function G({ className = "", glyph, children, ...props }) {
  return (
    <Button
      {...props}
      variant="glass"
      className={"optic " + className}
      icon={glyph ? <Icon name={glyph} /> : undefined}
    >
      {children}
    </Button>
  );
}
function Flower() {
  const img = useRef(null),
    run = useRef(null);
  function spin() {
    if (run.current?.playState === "running" || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    run.current = img.current.animate?.(
      [{ transform: "rotate(0turn)" }, { transform: "rotate(2turn)" }],
      { duration: 1750, easing: "cubic-bezier(.35,.02,.24,1)", iterations: 1 },
    );
  }
  // The hit area stays still while the six petals turn.
  return (
    <span
      className="flower"
      aria-hidden="true"
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") spin();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") run.current?.cancel();
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") spin();
      }}
    >
      <img ref={img} src="./assets/flower.svg" alt="" />
    </span>
  );
}
function Brand() {
  return (
    <div className="wordmark" aria-label="Yi Ling">
      <Flower />
      <span>YI LING</span>
    </div>
  );
}
function Intro({ open }) {
  return (
    <G className="intro" onClick={() => open("intro")} aria-label="播放自我介绍，约七秒">
      <Icon name="play" />
      <span>自我介绍</span>
      <span className="soundbars" aria-hidden="true">
        {[4, 9, 15, 8, 12, 20, 10, 16, 6, 11, 18, 7, 14, 9, 4].map((h, i) => (
          <i key={i} style={{ height: h + "px" }} />
        ))}
      </span>
      <time>00:07</time>
    </G>
  );
}
function Home({ open, jump }) {
  return (
    <header className="hero" id="home" aria-label="首页" tabIndex="-1">
      <div className="scene" data-glisse-backdrop="">
        <img className="silk" src="./assets/jade.webp" alt="" />
        <img className="heroPhoto" src="./assets/rose.jpg" alt="壹零的白花写真" fetchPriority="high" />
        <div className="edgeShade"></div>
        <div className="headingShade"></div>
        <div className="bottomShade"></div>
      </div>
      <div className="wrap heroPanel">
        <nav aria-label="主导航">
          <Brand />
          <div className="actions">
            <G className="deskOnly" onClick={() => jump("works")}>
              作品目录
            </G>
            <G onClick={() => open("about")}>关于我</G>
            <G className="round" glyph="menu" aria-label="打开菜单" onClick={() => open("menu")} />
          </div>
        </nav>
        <div className="identity">
          <h1>
            壹零 <em lang="en">Yi Ling</em>
          </h1>
          <p className="motto">
            <em lang="en">Still becoming.</em>
          </p>
          <Intro open={open} />
        </div>
      </div>
    </header>
  );
}
function useSwipe(onStep) {
  const start = useRef(null),
    swiped = useRef(false);
  return {
    onTouchStart(e) {
      swiped.current = false;
      start.current = e.touches.length === 1 ? e.touches[0] : null;
    },
    onTouchCancel() {
      start.current = null;
    },
    onTouchEnd(e) {
      const from = start.current,
        to = e.changedTouches[0];
      start.current = null;
      if (!from || !to) return;
      const dx = to.clientX - from.clientX,
        dy = to.clientY - from.clientY;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        swiped.current = true;
        onStep(dx < 0 ? 1 : -1);
      }
    },
    onClickCapture(e) {
      if (swiped.current && e.detail) {
        e.stopPropagation();
        swiped.current = false;
      }
    },
    onPointerDown() {
      swiped.current = false;
    },
  };
}
function arrowStep(e, step) {
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    step(e.key === "ArrowRight" ? 1 : -1);
  }
}
function CardBook({ index, step, open }) {
  const swipe = useSwipe(step);
  return (
    <section
      id="cards"
      className="cardBook"
      tabIndex="-1"
      aria-labelledby="cardTitle"
      onKeyDown={(e) => arrowStep(e, step)}
    >
      <div className="indexHeading">
        <h2 id="cardTitle">
          个人模卡 <em lang="en">Comp Cards</em>
        </h2>
      </div>
      <div className="cardPreview" {...swipe}>
        <G
          className="cardFrame"
          aria-label={"放大模卡，" + cards[index].join(" ")}
          onClick={() => open("book")}
        >
          <img
            alt={cards[index][0] + "横版模卡"}
            src={cardSrc(index)}
            width="2304"
            height="1296"
            decoding="async"
          />
        </G>
      </div>
      <div className="cardCaption" aria-live="polite" aria-atomic="true">
        <CardName index={index} />
        <span className="count">
          {twoDigits(index + 1)}
          <i />
          {twoDigits(cards.length)}
        </span>
      </div>
      <div className="cardNav">
        <G className="round" glyph="prev" aria-label="上一张模卡" onClick={() => step(-1)} />
        <G className="round" glyph="next" aria-label="下一张模卡" onClick={() => step(1)} />
      </div>
    </section>
  );
}
function Directory({ group, grid, enter }) {
  return (
    <div className={grid ? "directory gallery" : "directory"}>
      {groups[group].map(([id, name, en, pos], i) => (
        <G
          key={id}
          className={"entry " + (group === "works" && i < 2 ? "forest" : "pearl")}
          aria-label={"进入" + name}
          data-entry={id}
          onClick={() => enter(id)}
        >
          <span className="thumb">
            <img
              src={"./assets/" + id + ".webp"}
              alt=""
              loading="lazy"
              style={{ objectPosition: pos }}
            />
          </span>
          <span className="entryText">
            <span>{name}</span>
            <em lang="en">{en}</em>
          </span>
          <span className="expand">
            <Icon name="plus" />
          </span>
        </G>
      ))}
    </div>
  );
}
function Index({ open, jump, index, step, enter }) {
  const [grid, setGrid] = useState(false);
  return (
    <div className="works">
      <img data-glisse-backdrop="" className="jade" src="./assets/jade.webp" alt="" />
      <div className="wrap">
        <CardBook index={index} step={step} open={open} />
        <section id="works" className="sectionBlock" aria-labelledby="contents" tabIndex="-1">
          <div className="indexHeading">
            <h2 id="contents">
              作品目录 <em lang="en">Index</em>
            </h2>
            <div className="layoutSwitch" role="group" aria-label="目录布局">
              <G
                className="round"
                glyph="list"
                aria-pressed={!grid}
                aria-label="列表排列"
                onClick={() => setGrid(false)}
              />
              <G
                className="round"
                glyph="grid"
                aria-pressed={grid}
                aria-label="画廊排列"
                onClick={() => setGrid(true)}
              />
            </div>
          </div>
          <Directory group="works" grid={grid} enter={enter} />
        </section>
        <section id="beyond" className="sectionBlock" aria-labelledby="offTitle" tabIndex="-1">
          <div className="indexHeading">
            <h2 id="offTitle">
              镜头之外 <em lang="en">Off Camera</em>
            </h2>
          </div>
          <Directory group="beyond" grid={grid} enter={enter} />
        </section>
        <footer>
          <span className="signature">
            <Flower />
            <em>Yi Ling</em>
          </span>
          <G className="pearl back" onClick={() => jump("home")}>
            回到首页
          </G>
        </footer>
      </div>
    </div>
  );
}
const pad = (n) => "00:" + twoDigits(n);
function Player() {
  const ref = useRef(null);
  const [playing, play] = useState(false),
    [done, finish] = useState(false),
    [muted, mute] = useState(false),
    [elapsed, tick] = useState(0);
  const [failed, fail] = useState(false),
    [duration, setDuration] = useState(7);
  const start = () => ref.current?.play().catch(() => play(false));
  useEffect(() => {
    start();
  }, []);
  return (
    <div className="player">
      <video
        playsInline
        ref={ref}
        poster="./assets/still-v2.webp"
        data-glisse-backdrop=""
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => tick(e.target.currentTime)}
        onPlay={() => {
          play(true);
          finish(false);
        }}
        onPause={() => play(false)}
        onEnded={() => finish(true)}
        onError={() => fail(true)}
        muted={muted}
        src="./assets/intro-v2.mp4"
        aria-label="壹零的自我介绍"
      />
      <div className="playerControls">
        {failed ? (
          <G
            onClick={() => {
              fail(false);
              ref.current.load();
              start();
            }}
          >
            重新加载
          </G>
        ) : (
          <>
            <G
              className="round"
              glyph={done ? "repeat" : playing ? "pause" : "play"}
              aria-label={done ? "重播" : playing ? "暂停" : "播放"}
              onClick={() => (playing ? ref.current.pause() : start())}
            />
            <div className="progress">
              <span style={{ width: Math.min(100, (elapsed / duration) * 100) + "%" }} />
            </div>
            <time>{pad(Math.max(0, done ? 0 : Math.ceil(duration - elapsed)))}</time>
            <G
              className="round"
              glyph={muted ? "mute" : "sound"}
              aria-label={muted ? "打开声音" : "静音"}
              onClick={() => mute(!muted)}
            />
          </>
        )}
      </div>
    </div>
  );
}
const isVideo = (id) => String(id).startsWith("v");
const srcOf = (id) => "./media/" + (isVideo(id) ? id.slice(1) + ".mp4" : id + ".webp");
const poster = (id) => "./media/t" + String(id).replace(/^v/, "") + ".webp";
const external = (url) => window.open(url, "_blank", "noopener,noreferrer");

function Motion() {
  const [expanded, set] = useState(true);
  return (
    <div className="motionList">
      <G className="slab network" disabled={!bilibili} onClick={() => bilibili && external(bilibili)}>
        <Icon name="tv" />
        <span>B站个人空间</span>
        {bilibili ? <Icon name="out" /> : <small>待上线</small>}
      </G>
      <Glass className="channels" variant="clear">
        <G
          className="slab network"
          aria-expanded={expanded}
          aria-controls="clips"
          onClick={() => set(!expanded)}
        >
          <Icon name="wechat" />
          <span>微信视频号</span>
          <Icon name="chevron" />
        </G>
        <div id="clips" hidden={!expanded}>
          {channels.map((url, i) => (
            <G className="slab clip" key={url} onClick={() => external(url)}>
              <span className="tinyPlay">
                <Icon name="play" />
              </span>
              <span>作品 {twoDigits(i + 1)}</span>
              <Icon name="out" />
            </G>
          ))}
        </div>
      </Glass>
    </div>
  );
}
function Albums({ id, open }) {
  const cert = id === "other",
    album = cert ? certificates : photos;
  const title = cert ? "健身教练" : "光影手记";
  return (
    <div className={cert ? "documents" : "prints"}>
      {album.map(([key, label], i) => (
        <G
          key={key}
          className="print"
          aria-label={"查看" + label}
          onClick={() => open({ title, album, index: i })}
        >
          <img
            src={cert ? srcOf(key) : poster(key)}
            loading={i < 6 ? "eager" : "lazy"}
            decoding="async"
            alt={label}
          />
        </G>
      ))}
    </div>
  );
}
function Projects({ id, open }) {
  return catalogue[id].map(([name, en, rows], i) => (
    <section className={"chapter " + (i ? "light" : "dark")} key={name}>
      {name && (
        <h2>
          {name}
          <em lang="en">{en}</em>
        </h2>
      )}
      <div className="projects">
        {rows.map(([title, ...ids]) => {
          const key = ids[0],
            video = isVideo(key);
          return (
            <G
              key={key}
              className={"slab project " + (i ? "pearl" : "")}
              aria-label={title + (video ? "，视频" : "，图片")}
              onClick={() =>
                open({ title, index: 0, album: ids.map((k) => [k, specialTitles[k] || title]) })
              }
            >
              <span className="still">
                <img src={poster(key)} alt="" loading="lazy" />
                {video && (
                  <span className="tinyPlay">
                    <Icon name="play" />
                  </span>
                )}
              </span>
              <span>{title}</span>
              <Icon name="plus" />
            </G>
          );
        })}
      </div>
    </section>
  ));
}
function Inner({ entry, open, back }) {
  const [id, name, en] = entry;
  const long = catalogue[id]?.length > 1;
  return (
    <article className={"inner " + (long ? "divided " : "") + "page-" + id}>
      <img data-glisse-backdrop="" className="stone" src="./assets/jade.webp" alt="" />
      <div className="inside wrap">
        <nav aria-label="内页导航">
          <G className="round" glyph="prev" aria-label="返回" onClick={back} />
          <Brand />
          <G className="round" glyph="menu" aria-label="打开菜单" onClick={() => open("menu")} />
        </nav>
        <header>
          <h1 tabIndex="-1">
            {name}
            <em lang="en">{en}</em>
          </h1>
        </header>
        <div className="collection">
          {catalogue[id] && <Projects id={id} open={open} />}
          {id === "words" && (
            <div className="essays">
              {essays.map(([title, url]) => (
                <G key={url} className="slab essay" aria-label={title} onClick={() => external(url)}>
                  <span>
                    {title.match(/[^！，]+[！，]?/g)?.map((phrase, i) => (
                      <span key={i} className="phrase">{phrase}</span>
                    ))}
                  </span>
                  <Icon name="out" />
                </G>
              ))}
            </div>
          )}
          {id === "motion" && <Motion />}
          {(id === "lens" || id === "other") && <Albums id={id} open={open} />}
        </div>
        <footer>
          <span className="signature">
            <Flower />
            <em>Yi Ling</em>
          </span>
          <G className="pearl back" onClick={back}>
            返回目录
          </G>
        </footer>
      </div>
    </article>
  );
}

function Overlay({ page, open, close, jump, index, step }) {
  const dialog = useRef(null);
  const isCover = typeof page === "object",
    book = page === "book";
  const entries = isCover ? page.album : [];
  const [id, title] = isCover ? entries[page.index] : [];
  const video = isVideo(id);
  const count = book ? cards.length : entries.length;
  const number = book ? index : page?.index;
  const [zoom, setZoom] = useState(false);
  const zoomed = (book || isCover) && zoom;
  const stage = useRef(null);
  useLayoutEffect(() => {
    if (!zoomed) return;
    const node = stage.current;
    node.scrollLeft = 0;
    node.scrollTop = (node.scrollHeight - node.clientHeight) / 2;
  }, [zoomed]);
  const next = (offset) => {
    if (count < 2) return;
    setZoom(false);
    if (book) step(offset);
    else open({ ...page, index: cycle(page.index + offset, entries.length) });
  };
  const swipe = useSwipe(next);
  const label = isCover
    ? title
    : { menu: "导航菜单", about: "关于我", intro: "自我介绍", book: "个人模卡" }[page];
  useLayoutEffect(() => {
    const node = dialog.current;
    const before = document.activeElement;
    const saved = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    node.showModal();
    return () => {
      node.close();
      document.body.style.overflow = saved;
      before?.focus({ preventScroll: true });
    };
  }, []);
  useLayoutEffect(() => {
    dialog.current.querySelector(".exit")?.focus({ preventScroll: true });
  }, [isCover ? "photo" : page]);
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onCancel={(ev) => {
        ev.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        if ((isCover || book) && e.target.tagName !== "VIDEO") arrowStep(e, next);
      }}
      className={"veil " + (isCover ? "coverMode" : page + "Mode")}
    >
      <div className="overlayContent">
        <img className="wash" alt="" data-glisse-backdrop="" src="./assets/jade.webp" />
        <G className="round exit" glyph="close" aria-label="关闭" onClick={close} />
        {page === "menu" && (
          <div className="menuOptions">
            <Brand />
            <G onClick={() => jump("home")}>
              首页 <em>Home</em>
            </G>
            <G onClick={() => open("intro")}>
              自我介绍 <em>Intro</em>
            </G>
            <G onClick={() => jump("cards")}>
              个人模卡 <em>Comp Cards</em>
            </G>
            <G onClick={() => jump("works")}>
              作品目录 <em>Index</em>
            </G>
            <G onClick={() => jump("beyond")}>
              镜头之外 <em>Off Camera</em>
            </G>
          </div>
        )}
        {page === "about" && (
          <div className="aboutCard">
            <img src="./assets/about-v2.webp" alt="壹零在绿树前身穿白裙，回头向镜头伸手" />
            <h2>
              壹零 <em>Yi Ling</em>
            </h2>
            <p className="roles">
              演员 <b>/</b> 主持人
            </p>
            <Intro open={open} />
          </div>
        )}
        {page === "intro" && <Player />}
        {(book || (isCover && !video)) && (
          <G
            className="round magnify"
            glyph={zoomed ? "zoomOut" : "zoomIn"}
            aria-label={zoomed ? "还原大小" : "放大细节"}
            onClick={() => setZoom(!zoom)}
          />
        )}
        {(isCover || book) && (
          <div className={zoomed ? "cover magnified" : "cover"}>
            <div className="coverStage" ref={stage} {...(zoomed || video ? {} : swipe)}>
              {book ? (
                <img className="coverArt" src={cardSrc(index)} alt={cards[index][0] + "横版模卡"} />
              ) : video ? (
                <video
                  key={id}
                  className="coverArt"
                  controls
                  playsInline
                  autoPlay
                  poster={poster(id)}
                  src={srcOf(id)}
                  aria-label={title}
                />
              ) : (
                <img key={id} className="coverArt" alt={title} src={srcOf(id)} />
              )}
            </div>
            <h2 aria-live="polite">
              {book ? <CardName index={index} /> : String(id).startsWith("p") ? "光影手记" : title}
              {count > 1 && <em lang="en">{twoDigits(number + 1) + " / " + twoDigits(count)}</em>}
            </h2>
            {count > 1 && (
              <div className="switchCover">
                <G onClick={() => next(-1)}>{book ? "上一张" : "上一个"}</G>
                <G onClick={() => next(1)}>{book ? "下一张" : "下一个"}</G>
              </div>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
const sections = [...works, ...beyond];
const current = () => sections.find(([id]) => location.hash === "#" + id);
const homeTitle = document.title;
function App() {
  const [page, show] = useState(null),
    [entry, setEntry] = useState(current);
  const [index, setIndex] = useState(0);
  const step = (offset) => setIndex((i) => cycle(i + offset, cards.length));

  function open(value) {
    if (typeof value === "object" && entry) {
      const method = page ? "replaceState" : "pushState";
      history[method]({ ...history.state, viewer: value }, "");
    }
    show(value);
  }
  function close() {
    if (history.state?.viewer) history.back();
    else show(null);
  }
  function jump(id) {
    show(null);
    if (entry) {
      history.pushState(null, "", location.pathname + location.search + "#" + id);
      setEntry(null);
    }
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (!target) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({
        behavior: entry || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
    });
  }
  function enter(id) {
    history.replaceState({ position: window.scrollY, focus: id }, "");
    history.pushState({ fromHome: true }, "", "#" + id);
    setEntry(current());
  }
  function back() {
    if (history.state?.fromHome) history.back();
    else jump(works.includes(entry) ? "works" : "beyond");
  }
  useEffect(() => {
    history.scrollRestoration = "manual";
    const pop = () => {
      const dest = current(),
        state = history.state;
      show(state?.viewer || null);
      setEntry(dest);
      if (!dest)
        requestAnimationFrame(() => {
          if (state?.focus) {
            document.querySelector('[data-entry="' + state.focus + '"]')?.focus({ preventScroll: true });
            window.scrollTo(0, state.position);
          } else document.getElementById(location.hash.slice(1) || "home")?.scrollIntoView();
        });
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useLayoutEffect(() => {
    document.title = entry ? entry[1] + " · 壹零 Yi Ling" : homeTitle;
    if (entry) {
      window.scrollTo(0, 0);
      document.querySelector(".inside h1").focus({ preventScroll: true });
    }
  }, [entry]);
  return (
    <>
      <main>
        <div hidden={!!entry}>
          <Home open={open} jump={jump} />
          <Index index={index} step={step} open={open} enter={enter} jump={jump} />
        </div>
        {entry && <Inner entry={entry} open={open} back={back} />}
      </main>
      {page !== null && (
        <Overlay index={index} step={step} page={page} open={open} close={close} jump={jump} />
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
