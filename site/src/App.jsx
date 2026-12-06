import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import Lenis from "lenis";
import { useEffect, useRef, useState } from "react";

const ease = [0.22, 1, 0.36, 1];
const IOS = "https://apps.apple.com/us/app/daze-freeform-chat/id6497405419";
const ANDROID = "https://play.google.com/store/apps/details?id=com.marblemedia.dazechat";
const WEB = "https://daze.chat/web/";
const DISCORD = "https://discord.gg/VqQEWvx4y8";
const WORDS = ["messages", "drawings", "gifs", "voice notes", "videos"];
const STYLES = [
  { id: "puffy", label: "Puffy" },
  { id: "storm", label: "Storm cloud" },
  { id: "sign", label: "Sign" },
  { id: "glow", label: "Glow" },
  { id: "plain", label: "Plain" },
];
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- motion helpers ---------- */
function useSmoothScroll() {
  useEffect(() => {
    if (reduced()) return;
    const lenis = new Lenis({ lerp: 0.1 });
    let id = 0;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      const href = a?.getAttribute("href");
      if (!a || !href || href === "#") return;
      const el = document.querySelector(href);
      if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: 0 }); }
    };
    document.addEventListener("click", onClick);
    return () => { cancelAnimationFrame(id); lenis.destroy(); document.removeEventListener("click", onClick); };
  }, []);
}

function useIsPhone() {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);
  useEffect(() => { const on = () => setM(window.innerWidth < 768); window.addEventListener("resize", on); return () => window.removeEventListener("resize", on); }, []);
  return m;
}

function Reveal({ children, delay = 0, className = "", y = 18, as = "div" }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y, filter: "blur(8px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }} transition={{ duration: 1, delay, ease }}>
      {children}
    </M>
  );
}

function Store({ href, icon, children, className = "" }) {
  return (
    <a href={href} className={`glass-lite flex h-[56px] items-center justify-center gap-3 rounded-full px-6 text-[17px] transition duration-300 hover:-translate-y-0.5 active:scale-[.98] ${className}`}>
      {icon && <img src={`a/${icon}.svg`} alt="" className="h-[22px] w-[22px]" />}{children}
    </a>
  );
}

/* ---------- nav ---------- */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.85);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <motion.header initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}
      className={`fixed inset-x-0 top-7 z-50 transition-[background,box-shadow] duration-500 ${scrolled ? "bg-top/75 shadow-[0_10px_30px_-18px_rgba(16,28,72,.6)] backdrop-blur-xl" : ""}`}>
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-5 sm:h-[72px] sm:px-10">
        <a href="#top" className="sky-text flex items-center gap-2.5 text-[20px] font-bold tracking-[-0.03em] text-white">
          <img src="a/icon.jpg" alt="" className="h-[34px] w-[34px] rounded-[10px] shadow-[0_6px_14px_-4px_rgba(16,28,72,.45)]" />Daze
        </a>
        <nav className="ml-auto flex items-center gap-2">
          <a href="#ipad" className="glass hidden rounded-full px-4 py-2 text-[15px] md:block">iPad</a>
          <a href={DISCORD} className="glass hidden rounded-full px-4 py-2 text-[15px] md:block">Discord</a>
          <a href="#get" className="rounded-full bg-white px-4 py-2 text-[15px] font-bold text-top shadow-[0_10px_20px_-10px_rgba(16,28,72,.6)] transition hover:-translate-y-0.5">Get Daze</a>
        </nav>
      </div>
    </motion.header>
  );
}

/* ---------- hero pieces ---------- */
function RotatingWord({ word }) {
  return (
    <span className="relative -mb-[0.14em] inline-block h-[1.12em] overflow-hidden align-top leading-[1.02]">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={word} className="inline-flex" initial="hidden" animate="show" exit="exit">
          {word.split("").map((ch, k) => (
            <motion.span key={k} className="inline-block whitespace-pre"
              variants={{ hidden: { y: "105%", opacity: 0, filter: "blur(6px)" }, show: { y: 0, opacity: 1, filter: "blur(0px)" }, exit: { y: "-105%", opacity: 0, filter: "blur(6px)", transition: { duration: 0.24, delay: k * 0.008, ease: "easeIn" } } }}
              transition={{ duration: 0.55, delay: k * 0.025, ease }}>{ch}</motion.span>
          ))}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function VideoPill() {
  return (
    <span className="relative mr-[0.18em] inline-block h-[0.8em] w-[1.5em] overflow-hidden rounded-full align-[-0.04em] shadow-[0_0_0_3px_rgba(255,255,255,.75),0_14px_30px_-10px_rgba(16,28,72,.6)]">
      <video src="a/daze-preview.mp4" poster="a/poster.jpg" autoPlay muted loop playsInline aria-hidden className="absolute inset-0 h-full w-full object-cover object-[50%_52%]" />
    </span>
  );
}

function Scenery({ y }) {
  const puffs = [[-12, 74, 52], [60, 72, 54], [18, 84, 46], [42, 90, 62], [-6, 40, 22], [84, 30, 20]];
  const clouds = [[50, 14, 6, 1], [86, 48, 9], [68, 6, 5, 1], [92, 76, 6]];
  const sparks = [[22, 12], [46, 8], [88, 14], [8, 52], [94, 62], [62, 38]];
  return (
    <motion.div style={{ y }} aria-hidden className="pointer-events-none absolute inset-0">
      {puffs.map(([l, t, w], k) => <div key={k} className="puff absolute" style={{ left: `${l}%`, top: `${t}%`, width: `${w}vw`, height: `${w * 0.55}vw`, opacity: t < 50 ? 0.55 : 1 }} />)}
      {clouds.map(([l, t, w, desk], k) => <img key={k} src="a/daze-cloud.png" alt="" className={`absolute ${desk ? "hidden md:block" : ""} drop-shadow-[0_18px_30px_rgba(23,52,92,.18)]`} style={{ left: `${l}%`, top: `${t}%`, width: `${w}vw`, minWidth: 44, animation: `bob ${6 + k}s ease-in-out ${k * 0.7}s infinite` }} />)}
      {sparks.map(([l, t], k) => <div key={k} className="spark absolute" style={{ left: `${l}%`, top: `${t}%`, animationDelay: `${k * 0.5}s` }} />)}
    </motion.div>
  );
}

const SEED_DESK = [
  { text: "Hi", s: "sign", fx: 0.56, fy: 0.24, r: -6 },
  { text: "Pajama party tonight?", s: "puffy", fx: 0.6, fy: 0.46, r: 4 },
  { text: "Yesssss", s: "glow", fx: 0.8, fy: 0.3, r: -8 },
  { text: "drag me anywhere", s: "storm", fx: 0.76, fy: 0.6, r: 4 },
  { text: "wait, this is the whole app?", s: "plain", fx: 0.53, fy: 0.64, r: -3 },
];
const SEED_PHONE = [
  { text: "Hi", s: "sign", fx: 0.07, fy: 0.5, r: -6 },
  { text: "Yesssss", s: "glow", fx: 0.5, fy: 0.47, r: -8 },
  { text: "drag me", s: "plain", fx: 0.38, fy: 0.62, r: 3 },
];

function Message({ m, bounds, i, onTop }) {
  return (
    <motion.div drag dragConstraints={bounds} dragElastic={0.12} dragMomentum={false}
      onPointerDown={onTop} whileDrag={{ scale: 1.08, rotate: m.r + 3 }} whileHover={{ scale: 1.03 }}
      initial={{ opacity: 0, scale: 0.4, rotate: m.r - 10 }} animate={{ opacity: 1, scale: 1, rotate: m.r }}
      transition={{ type: "spring", stiffness: 260, damping: 16, delay: m.seed ? 0.9 + i * 0.12 : 0 }}
      role="img" aria-label={`Message: ${m.text}`}
      className={`m-${m.s} absolute cursor-grab touch-none select-none active:cursor-grabbing`} style={{ left: `${m.fx * 100}%`, top: `${m.fy * 100}%`, zIndex: m.z }}>
      {m.text}
    </motion.div>
  );
}

function useInk(canvasRef, on) {
  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext("2d");
    const size = () => {
      const r = window.devicePixelRatio || 1, img = c.width ? ctx.getImageData(0, 0, c.width, c.height) : null;
      c.width = c.clientWidth * r; c.height = c.clientHeight * r; ctx.setTransform(r, 0, 0, r, 0, 0);
      if (img) ctx.putImageData(img, 0, 0);
    };
    size(); window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, [canvasRef]);
  useEffect(() => {
    const c = canvasRef.current; if (!c || !on) return;
    const ctx = c.getContext("2d"); let down = false;
    const pos = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const d = (e) => { down = true; c.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); };
    const mv = (e) => { if (!down) return; Object.assign(ctx, { strokeStyle: "#fff", lineWidth: 7, lineCap: "round", lineJoin: "round", shadowColor: "#7fa6ff", shadowBlur: 12 }); ctx.lineTo(...pos(e)); ctx.stroke(); };
    const up = () => { down = false; };
    c.addEventListener("pointerdown", d); c.addEventListener("pointermove", mv); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    return () => { c.removeEventListener("pointerdown", d); c.removeEventListener("pointermove", mv); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up); };
  }, [canvasRef, on]);
}

function Hero() {
  const ref = useRef(null), inkRef = useRef(null), inputRef = useRef(null);
  const phone = useIsPhone();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const ySky = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const yText = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const [i, setI] = useState(0);
  const [style, setStyle] = useState("puffy");
  const [pen, setPen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const z = useRef(10);
  useEffect(() => { const t = setInterval(() => setI((v) => v + 1), 2600); return () => clearInterval(t); }, []);
  useEffect(() => { setMsgs((phone ? SEED_PHONE : SEED_DESK).map((m, k) => ({ ...m, id: `seed-${k}`, seed: true, z: 10 + k }))); }, [phone]);
  useInk(inkRef, pen);

  const send = (e) => {
    e.preventDefault();
    const t = inputRef.current.value.trim();
    if (!t) { inputRef.current.focus(); return; }
    const fx = phone ? 0.06 + Math.random() * 0.42 : 0.52 + Math.random() * 0.3;
    const fy = phone ? 0.46 + Math.random() * 0.16 : 0.22 + Math.random() * 0.4;
    setMsgs((v) => [...v, { id: `m-${Date.now()}`, text: t, s: style, fx, fy, r: Math.round(Math.random() * 14 - 7), z: ++z.current }]);
    inputRef.current.value = "";
  };
  const top = (id) => setMsgs((v) => v.map((m) => (m.id === id ? { ...m, z: ++z.current } : m)));

  const line = (k) => ({ initial: { opacity: 0, y: 28, filter: "blur(10px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, transition: { duration: 1.1, delay: 0.1 + k * 0.09, ease } });

  return (
    <section id="top" ref={ref} aria-label="Try Daze: type a message and drag it anywhere"
      className="sky-bg relative h-[100svh] min-h-[700px] overflow-hidden sm:min-h-[760px]">
      <Scenery y={ySky} />
      <motion.div style={{ y: yText, opacity: fade }} className="pointer-events-none relative z-[2] mx-auto max-w-[1320px] px-5 pt-[92px] sm:px-10 sm:pt-[128px]">
        <h1 className="sky-text text-[clamp(44px,12.4vw,58px)] font-bold leading-[0.98] tracking-[-0.05em] text-white md:text-[clamp(64px,7.2vw,116px)] md:leading-[0.94]">
          <motion.span className="block" {...line(0)}>Place your</motion.span>
          <motion.span className="block" {...line(1)}><RotatingWord word={WORDS[i % WORDS.length]} /></motion.span>
          <motion.span className="block" {...line(2)}><VideoPill />anywhere.</motion.span>
        </h1>
        <motion.p {...line(3)} className="sky-text mt-5 max-w-[30ch] text-[17px] leading-[1.42] text-white md:mt-7 md:max-w-[34ch] md:text-[21px]">
          Daze is a chat with no rows. Type something, then drag it anywhere on the screen. Try it right here.
        </motion.p>
        <motion.div {...line(4)} className="pointer-events-auto mt-8 hidden gap-3 md:flex">
          <Store href={IOS} icon="apple" className="w-[250px]">Download for iPhone</Store>
          <Store href={ANDROID} icon="android" className="w-[230px]">Get it on Android</Store>
        </motion.div>
      </motion.div>

      <div className="absolute inset-0 z-[3]">
        {msgs.map((m, k) => <Message key={m.id} m={m} i={k} bounds={ref} onTop={() => top(m.id)} />)}
      </div>
      <canvas ref={inkRef} aria-hidden className={`absolute inset-0 z-[4] h-full w-full ${pen ? "cursor-crosshair touch-none" : "pointer-events-none"}`} />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.55, ease }}
        className="absolute inset-x-0 bottom-[max(20px,env(safe-area-inset-bottom))] z-[6] mx-auto grid w-full max-w-[600px] justify-items-center gap-3 px-4 md:bottom-8">
        <div role="group" aria-label="Message style" className="-mx-4 flex max-w-[100vw] gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:overflow-visible">
          {STYLES.map((s) => (
            <button key={s.id} type="button" aria-pressed={style === s.id} onClick={() => { setStyle(s.id); setPen(false); inputRef.current?.focus({ preventScroll: true }); }}
              className={`shrink-0 rounded-full px-4 py-2 text-[15px] transition ${style === s.id ? "bg-white text-top shadow-[0_8px_18px_-8px_rgba(16,28,72,.6)]" : "glass"}`}>{s.label}</button>
          ))}
        </div>
        <form onSubmit={send} className="glass flex w-full items-center gap-2 rounded-full py-[7px] pl-5 pr-[7px]">
          <input ref={inputRef} maxLength={40} placeholder="Aa" aria-label="Type a message" autoComplete="off" enterKeyHint="send"
            className="min-w-0 flex-1 bg-transparent text-[18px] text-white outline-none placeholder:text-white/85" />
          <button type="button" aria-pressed={pen} aria-label="Draw" onClick={() => setPen((v) => !v)}
            className={`grid h-[44px] w-[44px] shrink-0 place-items-center rounded-full transition ${pen ? "bg-white text-top" : "bg-white/18 text-white"}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 21c3-1 5-4 8-4s3 3 6 2 3-5 4-7" /><path d="M14 4l6 6" /></svg>
          </button>
          <button aria-label="Send" className="grid h-[44px] w-[44px] shrink-0 place-items-center rounded-full bg-white text-top transition active:scale-90">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 11.5 20 4l-5 17-3.5-7.5L3 11.5z" /></svg>
          </button>
        </form>
        <p className="text-[13px] text-ink/55">{pen ? "Draw anywhere on the sky. Tap the pen again to stop." : "Send it, then drag it anywhere. The pen draws."}</p>
      </motion.div>
    </section>
  );
}

/* ---------- real screens marquee ---------- */
const SCREENS = [
  { src: "a/shot1.jpg", alt: "A group chat called Buddies: 'Pajama party tonight?' and a giant 'Yesssss' over a video" },
  { src: "a/t11.5.jpg", alt: "From the Daze App Store video: 'However you want' with friends standing on a column" },
  { src: "a/shot2.jpg", alt: "A chat with Willem covered in Hi messages in different styles around a cat photo" },
  { src: "a/t15.5.jpg", alt: "From the Daze App Store video: a cat photo surrounded by Hi in six styles" },
  { src: "a/shot3.jpg", alt: "A chat with Lilly: 'I'm in love with you' in a storm cloud above a floating island" },
];
function Screens() {
  const items = [...SCREENS, ...SCREENS];
  return (
    <section className="relative bg-cloud pb-6 pt-16 md:pt-24" aria-label="Screens from the app">
      <Reveal className="mx-auto mb-8 max-w-[1320px] px-5 sm:px-10">
        <p className="max-w-[440px] text-[17px] leading-[1.45] text-soft md:text-[19px]"><span className="text-ink">Every screen here is from the app.</span> Real chats from the App Store listing and its preview video.</p>
      </Reveal>
      <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_5%,#000_95%,transparent)]">
        <div className="flex w-max gap-4 pl-4 hover:[animation-play-state:paused] md:gap-6" style={{ animation: "ticker 46s linear infinite" }}>
          {items.map((s, k) => (
            <figure key={k} className="group aspect-[9/16] w-[46vw] shrink-0 overflow-hidden rounded-[26px] bg-mid shadow-[0_30px_50px_-30px_rgba(20,10,40,.55)] transition duration-500 hover:-translate-y-2 sm:w-[230px] md:rounded-[30px]">
              <img src={s.src} alt={k < SCREENS.length ? s.alt : ""} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- the app's own video ---------- */
function Watch() {
  const ref = useRef(null), vid = useRef(null);
  const [playing, setPlaying] = useState(true);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rot = useTransform(scrollYProgress, [0, 1], [5, -3]);
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const toggle = () => { const v = vid.current; if (!v) return; if (v.paused) { v.play(); setPlaying(true); } else { v.pause(); setPlaying(false); } };
  return (
    <section ref={ref} className="relative overflow-hidden bg-cloud py-20 md:py-32">
      <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 sm:px-10 md:grid-cols-[minmax(0,1.1fr)_minmax(0,.9fr)] md:gap-20">
        <div>
          <Reveal as="h2" className="text-[clamp(40px,10.6vw,52px)] font-bold leading-[0.98] tracking-[-0.05em] md:text-[clamp(56px,5.8vw,86px)]">The most fun place to chat.</Reveal>
          <Reveal delay={0.08} className="mt-6 max-w-[40ch] text-[18px] leading-[1.5] text-soft md:text-[20px]">
            <p>Daze is a chat where you can say whatever you want, however you want. Pick a font, draw on top, drop in video, voice notes and gifs.</p>
            <p className="mt-4">Then put each one exactly where it belongs, with friends or with AI characters.</p>
          </Reveal>
          <Reveal delay={0.16} className="mt-8 flex flex-wrap gap-3">
            <a href={IOS} className="flex h-[52px] items-center gap-2.5 rounded-full bg-top px-6 text-[16px] font-bold text-white shadow-[0_16px_30px_-14px_rgba(61,99,209,.9)] transition hover:-translate-y-0.5"><img src="a/apple.svg" alt="" className="h-5 w-5" />Download</a>
            <a href={WEB} className="flex h-[52px] items-center rounded-full border border-ink/12 bg-white px-6 text-[16px] font-bold transition hover:-translate-y-0.5">Try it on the web</a>
          </Reveal>
        </div>
        <motion.div style={{ rotate: rot, y }} className="relative mx-auto w-[min(78vw,330px)]">
          <Reveal y={40}>
            <div className="relative aspect-[480/1040] overflow-hidden rounded-[36px] bg-mid shadow-[0_50px_90px_-40px_rgba(16,28,72,.7)]">
              <video ref={vid} src="a/daze-preview.mp4" poster="a/poster.jpg" autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" aria-label="The Daze App Store preview video" />
              <button onClick={toggle} className="glass absolute bottom-4 right-4 rounded-full px-4 py-2 text-[14px]">{playing ? "Pause" : "Play"}</button>
            </div>
          </Reveal>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- feature bands ---------- */
const BANDS = [
  { cls: "bg-[linear-gradient(180deg,#f7f9ff_0%,#d9b6e4_18%,#c983b9_60%,#b56aa8_100%)]", img: "a/shot1.jpg", h: "Friends and AI characters", p: "Group chats where a reply can be a giant “Yesssss” over a video, not another grey bubble.", alt: "Buddies group chat with a giant Yesssss over a video" },
  { cls: "bg-[linear-gradient(180deg,#b56aa8_0%,#8b5fc4_45%,#5a63d6_100%)]", img: "a/shot2.jpg", h: "Your fonts, your mess", p: "Pick a font, draw on top, drop in video, voice notes and gifs. Then put each one exactly where it belongs.", alt: "Hi messages in many styles around a cat photo", flip: true },
  { cls: "bg-[linear-gradient(180deg,#5a63d6_0%,#c7577f_40%,#e8663d_75%,#f39a4e_100%)]", img: "a/shot3.jpg", h: "Show how you really feel", p: "Some messages need a storm cloud and a lake of lava. Daze lets you send that.", alt: "I'm in love with you, in a storm cloud above a floating island over lava" },
];
function Band({ b }) {
  const ref = useRef(null);
  const phone = useIsPhone();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);
  return (
    <section ref={ref} className={`relative overflow-hidden px-5 py-20 sm:px-10 md:py-28 ${b.cls}`}>
      <div className={`mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)] items-center gap-10 md:gap-20 ${b.flip ? "md:grid-cols-[minmax(0,1fr)_minmax(0,400px)]" : "md:grid-cols-[minmax(0,400px)_minmax(0,1fr)]"}`}>
        <motion.div style={phone ? undefined : { y }} className={`mx-auto w-[min(72vw,360px)] md:w-full ${b.flip ? "md:order-2" : ""}`}>
          <Reveal y={30}><img src={b.img} alt={b.alt} loading="lazy" className="block w-full rounded-[34px] shadow-[0_40px_70px_-30px_rgba(20,10,40,.6)] transition duration-500 hover:-translate-y-2 hover:rotate-[-1deg]" /></Reveal>
        </motion.div>
        <div className="text-white">
          <Reveal as="h2" className="sky-text text-[clamp(38px,10vw,48px)] font-bold leading-[0.98] tracking-[-0.05em] md:text-[clamp(52px,5.4vw,80px)]">{b.h}</Reveal>
          <Reveal delay={0.08} as="p" className="mt-5 max-w-[30ch] text-[18px] leading-[1.5] opacity-95 md:text-[21px]">{b.p}</Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- iPad ---------- */
function IPad() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rot = useTransform(scrollYProgress, [0, 1], [-9, -2]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  return (
    <section id="ipad" ref={ref} className="overflow-hidden bg-[linear-gradient(180deg,#f39a4e_0%,#f6c9a2_14%,#cfe0ff_40%,#99bffa_100%)] px-5 pb-28 pt-24 text-white sm:px-10 md:pb-36 md:pt-32">
      <div className="mx-auto max-w-[1120px] text-center">
        <Reveal as="h2" className="sky-text text-[clamp(44px,12vw,56px)] font-bold leading-[0.95] tracking-[-0.05em] md:text-[clamp(64px,7vw,104px)]">Now on iPad</Reveal>
        <Reveal delay={0.08} as="p" className="sky-text mx-auto mt-5 max-w-[32ch] text-[18px] leading-[1.45] md:text-[21px]">Your chats, side by side with the canvas, on the big screen.</Reveal>
        <motion.figure style={{ rotate: rot, scale }} className="mx-auto mt-12 max-w-[600px] md:mt-16">
          <img src="a/ipad.jpg" alt="Daze on iPad: 'However you want' in cloud letters above a rainbow and a floating island" loading="lazy"
            className="block w-full rounded-[28px] border-[10px] border-[#101425] shadow-[0_50px_80px_-30px_rgba(16,28,72,.6)] md:border-[12px]" />
        </motion.figure>
      </div>
    </section>
  );
}

/* ---------- get it ---------- */
function Get() {
  return (
    <section id="get" className="bg-[linear-gradient(180deg,#99bffa,#3d63d1)] px-5 py-24 text-center text-white sm:px-10 md:py-28">
      <Reveal as="h2" className="sky-text text-[clamp(44px,12vw,56px)] font-bold tracking-[-0.05em] md:text-[clamp(56px,6vw,88px)]">Get Daze</Reveal>
      <Reveal delay={0.08} className="mx-auto mt-9 grid max-w-[320px] gap-3 md:flex md:max-w-none md:justify-center">
        <Store href={IOS} icon="apple" className="md:w-[260px]">iPhone and iPad</Store>
        <Store href={ANDROID} icon="android" className="md:w-[220px]">Android</Store>
        <Store href={WEB} className="md:w-[220px]">On the web</Store>
      </Reveal>
      <Reveal delay={0.14} className="mt-7 flex flex-wrap justify-center gap-2">
        <a href={DISCORD} className="glass flex items-center gap-2 rounded-full px-4 py-2 text-[15px]"><img src="a/discord.svg" alt="" className="h-4 w-4" />Join our Discord</a>
        <a href="https://daze.chat" className="glass rounded-full px-4 py-2 text-[15px]">Contact support</a>
      </Reveal>
    </section>
  );
}

/* ---------- why ---------- */
function Why() {
  return (
    <section className="bg-cloud px-5 pb-10 pt-20 sm:px-10 md:pt-24">
      <div className="mx-auto grid max-w-[1000px] grid-cols-2 items-center gap-5 md:grid-cols-[200px_200px_minmax(0,1fr)] md:gap-8">
        <Reveal as="figure" className="text-center text-[14px] text-soft"><img src="a/before390.jpg" alt="daze.chat today on a phone: clouds and three loading dots" className="mb-3 w-full rounded-[22px] shadow-[0_18px_30px_-16px_rgba(16,28,72,.45)]" />daze.chat today, on a phone</Reveal>
        <Reveal as="figure" delay={0.06} className="text-center text-[14px] text-soft"><img src="a/after390.jpg" alt="This version on a phone: headline, live chat canvas and composer" className="mb-3 w-full rounded-[22px] shadow-[0_18px_30px_-16px_rgba(16,28,72,.45)]" />This version</Reveal>
        <Reveal delay={0.12} className="col-span-2 md:col-span-1">
          <h3 className="text-[24px] font-bold tracking-[-0.03em]">Why I rebuilt it</h3>
          <p className="mt-3 max-w-[48ch] text-[17px] leading-[1.55] text-soft">On a phone, daze.chat shows clouds and three loading dots while a 3D scene loads, and never says what Daze is. This version keeps your sky, your type and your links, says it in one line, plays your own App Store video, and lets people try the core trick before they download.</p>
        </Reveal>
      </div>
    </section>
  );
}

function ConceptStrip() {
  return (
    <div className="fixed inset-x-0 top-0 z-[60] flex h-7 items-center justify-center gap-1.5 border-b border-white/10 bg-[#0b0b0c] px-3 text-center text-[12px] leading-none text-white/80" style={{ fontFamily: "system-ui, sans-serif" }}>
      <span>Concept by <a href="https://dhruvpaleja.vercel.app" className="text-white underline underline-offset-2">Dhruv Paleja</a> &middot; not Daze&rsquo;s official site</span>
    </div>
  );
}

export default function App() {
  useSmoothScroll();
  return (
    <>
      <ConceptStrip />
      <Nav />
      <main>
        <Hero />
        <Screens />
        <Watch />
        {BANDS.map((b) => <Band key={b.h} b={b} />)}
        <IPad />
        <Get />
        <Why />
      </main>
      <footer className="bg-cloud px-5 pb-10 pt-4 text-center text-[13px] text-soft">
        Unsolicited concept by <a className="underline underline-offset-2" href="https://dhruvpaleja.vercel.app">Dhruv Paleja</a>, not affiliated with Daze or Marble Media. Screens, video, icon, cloud art and font belong to Daze.
      </footer>
    </>
  );
}
