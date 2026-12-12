import { useEffect, useState, useRef, useCallback, CSSProperties } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  Mouse,
  MoveHorizontal,
  Volume2,
  VolumeX,
  Star,
  X,
  Plus,
  Minus,
  Scan,
  Crown,
  CircleHelp,
} from "lucide-react";
import Sections, { Resume } from "@/world/Sections";
import { names, hashes, colors, icons } from "@/world/places";
import { chime } from "@/world/sound";
import type { createGame } from "@/world/game";
import "@/world/world.css";

function section() {
  const hash = location.hash.slice(1);
  return hashes.indexOf(hash === "projects" ? "work" : hash);
}
function savedStars() {
  try {
    return Number(localStorage.getItem("aritra-stars")) & 31;
  } catch {
    return 0;
  }
}
const tallScreen = matchMedia("(max-aspect-ratio: 4/5)");
const tint = (i: number) =>
  ({ "--tint": colors[i] ?? "#abbdff" }) as CSSProperties;
export default function Index() {
  const canvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const controller = useRef<ReturnType<typeof createGame>>();
  const [active, setActive] = useState(section),
    [menu, setMenu] = useState(false);
  const [mode, setMode] = useState<"loading" | "playing" | "list">("loading");
  const [tall, setTall] = useState(tallScreen.matches);
  const [audio, setAudio] = useState(false),
    sound = useRef(false);
  const [stars, setStars] = useState(savedStars),
    score = useRef(stars);
  const [notice, setNotice] = useState(""),
    [near, setNear] = useState(-1);
  const [paused, setPaused] = useState(
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const motionPaused = useRef(paused);
  const count = stars.toString(2).split("1").length - 1;
  const showing = active !== -1 || menu;
  const Heading = icons[active] ?? Menu;
  const open = useCallback((index: number) => {
    setMenu(false);
    setActive(index);
    if (sound.current) chime(index >= 0 ? [440, 660] : [440, 330]);
    const path =
      index < 0 ? location.pathname + location.search : "#" + hashes[index];
    if (index >= 0 && section() === -1)
      history.pushState({ island: true }, "", path);
    else history.replaceState(history.state, "", path);
  }, []);
  const close = () => {
    if (menu) {
      setMenu(false);
      return;
    }
    if (history.state?.island) history.back();
    else open(-1);
  };
  useEffect(() => {
    const hash = () => {
      setActive(section());
      setMenu(false);
    };
    const resize = () => setTall(tallScreen.matches);
    addEventListener("hashchange", hash);
    tallScreen.addEventListener("change", resize);
    return () => {
      removeEventListener("hashchange", hash);
      tallScreen.removeEventListener("change", resize);
    };
  }, []);
  useEffect(() => {
    let gone = false;
    const fail = () => {
      if (!gone) {
        controller.current?.dispose();
        controller.current = undefined;
        setMode("list");
      }
    };
    import("@/world/game")
      .then(({ createGame }) => {
        if (gone) return;
        const game = createGame(
          canvas.current!,
          Array.from(document.querySelectorAll<HTMLButtonElement>(".pin")),
          tall,
          {
            open,
            fail,
            near: setNear,
            collect(i) {
              score.current |= 1 << i;
              try {
                localStorage.setItem("aritra-stars", String(score.current));
              } catch {
                /* private browsing */
              }
              setStars(score.current);
              const won = score.current === 31;
              if (sound.current)
                chime(won ? [523, 659, 784, 1047, 1318] : [659, 988]);
              setNotice(
                won
                  ? "All five stars! Crown unlocked."
                  : names[i] + " star collected!",
              );
            },
          },
        );
        controller.current = game;
        game.configure(score.current);
        game.pause(motionPaused.current);
        game.enter(section());
        setMode("playing");
        setNear(-1);
      })
      .catch(fail);
    return () => {
      gone = true;
      controller.current?.dispose();
      controller.current = undefined;
    };
  }, [tall, open]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 3100);
    return () => clearTimeout(timeout);
  }, [notice]);
  useEffect(() => {
    controller.current?.configure(stars);
    motionPaused.current = paused;
    controller.current?.pause(paused);
  }, [stars, paused, mode, tall]);
  useEffect(() => {
    controller.current?.enter(active);
    const panel = dialog.current!;
    if (showing) {
      if (!panel.open) panel.showModal();
      panel.querySelector(".scroll")?.scrollTo(0, 0);
    } else panel.close();
  }, [active, showing]);
  // Phone keyboards often shrink the visual viewport only. Keep the form
  // and its close button reachable without changing the size of the map.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!showing || !viewport) return;
    const panel = dialog.current!;
    const fit = () => {
      const inset = window.innerHeight - viewport.height - viewport.offsetTop;
      const typing = viewport.scale === 1 && inset > 80;
      panel.style.setProperty("--keyboard", typing ? inset + "px" : "0px");
      panel.style.setProperty(
        "--available",
        typing ? viewport.height + "px" : "100dvh",
      );
      if (typing && panel.contains(document.activeElement))
        document.activeElement?.scrollIntoView({ block: "nearest" });
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
    };
  }, [showing]);

  const toggleAudio = () => {
    sound.current = !audio;
    if (sound.current) chime([523, 659, 784]);
    setAudio(sound.current);
  };
  return (
    <main
      className={"orbit " + mode + (showing ? " reading" : "")}
      data-paused={paused}
    >
      <canvas
        ref={canvas}
        tabIndex={-1}
        aria-label="A 3D space map. Choose a station or move the astronaut with the arrow keys."
      />
      <header>
        <button
          className="identity"
          onClick={() => open(0)}
          aria-label="About Aritra Saha"
        >
          <img src="/explorer.svg" alt="" />
          <span>
            <strong>Aritra Saha</strong>
            <small>Founder, Vene Health</small>
          </span>
        </button>
        <div className="actions">
          <button
            className="round audio"
            onClick={toggleAudio}
            aria-label={audio ? "Mute sound effects" : "Enable sound effects"}
            title={audio ? "Mute sound effects" : "Enable sound effects"}
          >
            {audio ? <Volume2 /> : <VolumeX />}
          </button>
          <Resume />
          <button
            className="round"
            aria-label="Open menu"
            title="Menu"
            onClick={() => setMenu(true)}
          >
            <Menu />
          </button>
        </div>
      </header>
      {mode === "loading" && (
        <div className="loader" role="status">
          <img src="/explorer.svg" alt="" />
          Entering orbit…
        </div>
      )}
      <nav className="stations" aria-label="Portfolio">
        {names.map((name, i) => {
          const Icon = icons[i];
          return (
            <button
              key={i}
              style={tint(i)}
              className="pin"
              onClick={() => open(i)}
            >
              <span>
                <Icon />
                {name}
              </span>
            </button>
          );
        })}
      </nav>
      {mode === "playing" && (
        <>
          <div className="status" role="status">
            {notice && <span>{notice}</span>}
          </div>
          <footer>
            <button
              className="score"
              aria-label={count + " of 5 stars collected. How to play"}
              title="Star hunt and controls"
              onClick={() => setMenu(true)}
            >
              {stars === 31 ? <Crown /> : <Star />}
              <strong>{count}</strong> / 5
            </button>
            <div className="controls">
              <span>
                <kbd>W</kbd>
                <kbd>A</kbd>
                <kbd>S</kbd>
                <kbd>D</kbd>Move
              </span>
              <span>
                <kbd>Space</kbd>Jump
              </span>
              <span>
                <MoveHorizontal />
                Drag to orbit
              </span>
              {near >= 0 ? (
                <button onClick={() => open(near)}>
                  <kbd>E</kbd>
                  {names[near]}
                </button>
              ) : (
                <span>
                  <Mouse />
                  Scroll to zoom
                </span>
              )}
            </div>
            <button
              className="tips"
              aria-label="How to play"
              onClick={() => setMenu(true)}
            >
              <CircleHelp size={18} />
              <span>How to play</span>
            </button>
            <div className="view">
              <button
                className="round"
                aria-label="Reset view"
                title="Reset view"
                onClick={() => controller.current?.reset()}
              >
                <Scan />
              </button>
              <div>
                <button
                  aria-label="Zoom out"
                  onClick={() => controller.current?.changeZoom(0.8)}
                >
                  <Minus />
                </button>
                <button
                  aria-label="Zoom in"
                  onClick={() => controller.current?.changeZoom(1.25)}
                >
                  <Plus />
                </button>
              </div>
            </div>
          </footer>
        </>
      )}
      <dialog
        ref={dialog}
        className="panel"
        aria-labelledby="station"
        style={tint(active)}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <article>
          <div className="titlebar">
            <Heading />
            <h2 id="station">{menu ? "Mission control" : names[active]}</h2>
            <button className="round" aria-label="Close" onClick={close}>
              <X />
            </button>
          </div>
          <div className="scroll" key={menu ? "menu" : active}>
            {menu ? (
              <>
                <div className="rows">
                  {names.map((name, i) => {
                    const Icon = icons[i];
                    return (
                      <button key={i} onClick={() => open(i)}>
                        <Icon color={colors[i]} />
                        {name}
                        <ArrowRight />
                      </button>
                    );
                  })}
                </div>
                <Resume />
                {mode === "playing" && (
                  <>
                    <h4>
                      <Star />
                      Star hunt · {count}/5
                    </h4>
                    <p>
                      {stars === 31
                        ? "You found all five stars! The crown is yours."
                        : "Find one gold star on each asteroid to earn a crown. Tap a star or walk up to it. Your progress stays on this device."}
                    </p>
                    <div className="starlist">
                      {names.map((n, i) => (
                        <span
                          key={i}
                          className={stars & (1 << i) ? "found" : ""}
                        >
                          <Star />
                          {n}
                        </span>
                      ))}
                    </div>
                    <h4>Controls</h4>
                    <p>
                      Tap a label to open a section or tap the ground to walk.
                      The four outer islands open as you arrive. Drag to orbit,
                      pinch or scroll to zoom, and drag Jupiter to spin it.
                    </p>
                    <p className="keyboard-tips">
                      Use WASD or the arrow keys to move and Space to jump.
                      Escape closes a section. Press E to reopen it nearby.
                    </p>
                    <div className="links">
                      <button onClick={toggleAudio}>
                        Sound effects {audio ? "on" : "off"}
                      </button>
                      <button onClick={() => setPaused(!paused)}>
                        {paused ? "Resume motion" : "Pause motion"}
                      </button>
                    </div>
                  </>
                )}
              </>
            ) : (
              active >= 0 && <Sections id={active} go={open} />
            )}
          </div>
          {!menu && (
            <div className="next">
              <button onClick={() => open((active + 4) % 5)}>
                <ChevronLeft />
                <span>{names[(active + 4) % 5]}</span>
              </button>
              <button onClick={() => open((active + 1) % 5)}>
                <span>{names[(active + 1) % 5]}</span>
                <ChevronRight />
              </button>
            </div>
          )}
        </article>
      </dialog>
    </main>
  );
}
