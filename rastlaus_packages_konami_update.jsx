import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Cpu, PenTool, LineChart, Rocket, SquareCode, PlugZap, Mail, Users2, Joystick, AlertTriangle } from "lucide-react";

/**
 * RASTLAUS — Retro 8/16‑bit Console UI Landing (self‑contained)
 * Landing page + Packages + Konami easter egg + Mini‑Invaders arcade.
 * Single file to avoid cross‑file import errors.
 *
 * Includes small dev‑time tests for:
 *  - matchesKonami(sequence: string[]): boolean
 *  - isValidEmail(email: string): boolean
 */

// ---------- Pure helpers (with tiny test cases) ----------
export const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
export function matchesKonami(seq) {
  if (!Array.isArray(seq)) return false;
  if (seq.length < KONAMI.length) return false;
  const tail = seq.slice(-KONAMI.length);
  return tail.every((k, i) => k === KONAMI[i]);
}
export function isValidEmail(s) {
  if (typeof s !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
}

// Dev-time smoke tests (won't block build; only logs in non-prod)
if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production') {
  console.assert(matchesKonami(KONAMI) === true, 'KONAMI exact should pass');
  console.assert(matchesKonami(['x','y',...KONAMI]) === true, 'KONAMI at tail should pass');
  console.assert(matchesKonami(['ArrowUp']) === false, 'Too short should fail');
  console.assert(isValidEmail('a@b.com') === true, 'Valid email passes');
  console.assert(isValidEmail(' not@space.com ') === true, 'Trimmed valid email passes');
  console.assert(isValidEmail('not-an-email') === false, 'Invalid email fails');
  console.assert(isValidEmail('') === false, 'Empty email fails');
}

// ---------- UI helpers ----------
const PixelBox = ({ title, children, className = "" }) => (
  <div className={`relative bg-[#101418] text-zinc-100 border-4 border-[#2aff8a] [box-shadow:0_0_0_4px_#0b2a1d,8px_8px_0_0_#2aff8a] p-3 sm:p-4 ${className}`}>
    {title && (
      <div className="absolute -top-3 left-2 bg-[#101418] px-2 text-[10px] tracking-widest uppercase">
        <span className="text-[#2aff8a]">◆</span> {title}
      </div>
    )}
    {children}
  </div>
);

const PixelButton = ({ children, as:Tag='button', className = "", ...props }) => (
  <Tag
    className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-bold uppercase tracking-wider bg-[#2aff8a] text-black border-4 border-black [box-shadow:4px_4px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:[box-shadow:2px_2px_0_0_#000] ${className}`}
    {...props}
  >
    {children}
  </Tag>
);

const CRT = ({ enabled = true, opacity = 0.3 }) => (
  enabled ? (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 mix-blend-soft-light"
      style={{
        opacity,
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0, rgba(255,255,255,.05) 1px, transparent 1px, transparent 3px)",
      }}
    />
  ) : null
);

const GridBG = () => (
  <div
    aria-hidden
    className="fixed inset-0 -z-10 bg-[#0b0f12]"
    style={{
      backgroundImage:
        "linear-gradient(rgba(42,255,138,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(42,255,138,0.04) 1px, transparent 1px)",
      backgroundSize: "16px 16px, 16px 16px",
      backgroundPosition: "center center",
    }}
  />
);

const Glitch = ({ children, className = "" }) => (
  <div className={`relative ${className}`}>
    <span className="relative z-10">{children}</span>
    <span className="absolute inset-0 -z-0 translate-x-[1px] translate-y-[1px] text-[#2aff8a] opacity-70 select-none" aria-hidden>{children}</span>
    <span className="absolute inset-0 -z-0 -translate-x-[1px] -translate-y-[1px] text-[#2aff8a] opacity-50 select-none" aria-hidden>{children}</span>
  </div>
);

// ---------- Main Component (self-contained) ----------
export default function RastlausLanding() {
  const [crtOn, setCrtOn] = React.useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);
  const [seq, setSeq] = React.useState([]);
  const [konamiActive, setKonamiActive] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(!!mq.matches);
    onChange();
    if (mq.addEventListener) mq.addEventListener('change', onChange); else mq.addListener(onChange);
    return () => { if (mq.removeEventListener) mq.removeEventListener('change', onChange); else mq.removeListener(onChange); };
  }, []);

  React.useEffect(() => {
    const onKey = (e) => {
      setSeq(s => {
        const next = [...s, e.key];
        if (matchesKonami(next)) setKonamiActive(true);
        return next;
      });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLeadSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = fd.get('name');
    const email = fd.get('email');
    const project = fd.get('project');
    const brief = fd.get('brief');
    if (!isValidEmail(email)) { alert('Please enter a valid email.'); return; }
    const subject = encodeURIComponent(`Rastlaus intro — ${project || 'General'}`);
    const body = encodeURIComponent(`Name: ${name || ''}\nProject: ${project || ''}\n\nBrief:\n${brief || ''}`);
    window.location.href = `mailto:hello@rastlaus.studio?subject=${subject}&body=${body}`;
  };

  return (
    <div className={`min-h-[100dvh] text-zinc-100 ${konamiActive ? 'saturate-150 contrast-125' : ''}`}>
      <GridBG />
      <CRT enabled={crtOn} opacity={prefersReducedMotion ? 0.15 : 0.3} />

      {/* Top ribbon */}
      <div className="w-full bg-[#2aff8a] text-black text-[11px] font-bold tracking-wider uppercase border-b-4 border-black">
        <div className="mx-auto max-w-6xl px-3 py-1 flex items-center justify-between">
          <div className="flex items-center gap-2"><Joystick className="w-4 h-4"/> <span>Rastlaus System v1.0</span></div>
          <div className="hidden sm:flex items-center gap-4">
            <span>Insert coin ▸</span>
            <span className="animate-pulse">▮</span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-20 backdrop-blur supports-[backdrop-filter]:bg-black/20 border-b border-[#2aff8a]/30">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 bg-black text-[#2aff8a] px-3 py-1 border-2 border-[#2aff8a]">Skip to content</a>
        <div className="mx-auto max-w-6xl px-3">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <div className="grid place-items-center w-9 h-9 bg-[#2aff8a] text-black border-4 border-black [box-shadow:4px_4px_0_0_#000] font-black">R/</div>
              <Glitch className="text-xl sm:text-2xl font-extrabold tracking-wider">RASTLAUS</Glitch>
            </div>
            <nav className="hidden sm:flex items-center gap-5 text-xs uppercase tracking-wider">
              <a href="#services" className="hover:text-[#2aff8a]">Services</a>
              <a href="#collective" className="hover:text-[#2aff8a]">Collective</a>
              <a href="#work" className="hover:text-[#2aff8a]">Work</a>
              <a href="#packages" className="hover:text-[#2aff8a]">Packages</a>
              {konamiActive && <a href="#arcade" className="hover:text-[#2aff8a]">Arcade</a>}
              <a href="#contact" className="hover:text-[#2aff8a]">Contact</a>
            </nav>
            <div className="hidden sm:flex items-center gap-2">
              <PixelButton onClick={() => setCrtOn(v => !v)} className="bg-transparent text-[#2aff8a] border-[#2aff8a]">{crtOn ? 'CRT On' : 'CRT Off'}</PixelButton>
              <PixelButton as="a" href="#contact">Start <ArrowRight className="w-4 h-4"/></PixelButton>
            </div>
          </div>
        </div>
      </header>

      {/* Konami banner */}
      {konamiActive && (
        <div className="sticky top-[52px] z-20">
          <div className="mx-auto max-w-6xl px-3">
            <PixelBox title="HARD MODE" className="bg-[#0e1317]">
              <div className="flex items-center gap-2 text-sm text-[#2aff8a]"><AlertTriangle className="w-4 h-4"/> READY++ — Konami mode active. Scanlines boosted, focus on craft.</div>
            </PixelBox>
          </div>
        </div>
      )}

      {/* Hero */}
      <section id="main" className="relative">
        <div className="mx-auto max-w-6xl px-3 pt-12 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl sm:text-6xl font-black leading-tight">
                <Glitch>
                  Restless by Design
                </Glitch>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-zinc-300 max-w-prose">
                Rastlaus is an agency/collective of technologists, designers, and business developers.
                We ship ambitious products and systems—fast—guided by evidence, code, and taste.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <PixelButton as="a" href="#services">See Services <ArrowRight className="w-4 h-4"/></PixelButton>
                <PixelButton as="a" href="#work" className="bg-transparent text-[#2aff8a] border-[#2aff8a]">View Work</PixelButton>
              </div>
              <div className="mt-6 text-[11px] uppercase tracking-widest text-zinc-400">
                <span className="mr-2">8‑bit ethics</span>◆<span className="mx-2">16‑bit craft</span>◆<span className="ml-2">32‑bit speed</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                {['SMB SaaS','E‑commerce','Industry','Public','Pro‑services'].map(tag => (
                  <span key={tag} className="px-2 py-1 border border-[#2aff8a]/50 text-[#2aff8a] bg-black/30 uppercase tracking-wider">{tag}</span>
                ))}
              </div>
            </div>

            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: prefersReducedMotion ? 'tween' : 'spring', stiffness: 80, damping: 12 }}
              className="relative"
            >
              <PixelBox title="console" className="">
                <div className="grid grid-cols-3 gap-3 text-[11px]">
                  {[
                    { label: "Tech", value: "Engineering" },
                    { label: "Design", value: "Product & Brand" },
                    { label: "Biz", value: "Strategy" },
                    { label: "Stack", value: "Web · Data · AI" },
                    { label: "Mode", value: "Sprint to Ship" },
                    { label: "Focus", value: "Impact & Clarity" },
                  ].map((it, i) => (
                    <div key={i} className="p-3 bg-black/40 border border-[#2aff8a]/40">
                      <div className="text-zinc-400">{it.label}</div>
                      <div className="font-bold">{it.value}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2"><span className="text-[#2aff8a]">●</span> {konamiActive ? 'HARD MODE' : 'READY'}</div>
                  <div className="font-mono">FPS: 60</div>
                </div>
              </PixelBox>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="relative py-12 sm:py-20 border-y border-[#2aff8a]/30">
        <div className="mx-auto max-w-6xl px-3">
          <div className="mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wider uppercase"><Glitch>Services</Glitch></h2>
            <p className="mt-2 text-sm text-zinc-300">From zero‑to‑one to scale‑up: we bring modern engineering, design craft, and commercial sense.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <ServiceCard icon={Rocket} title="Discovery & Launch Sprints" bullets={["Idea shaping","Scope & plan","Ship v1"]} />
            <ServiceCard icon={SquareCode} title="Product & Platform" bullets={["Full‑stack apps","APIs & data","Cloud infra"]} />
            <ServiceCard icon={PenTool} title="Brand & Experience" bullets={["Design systems","UX flows","Motion & micro‑copy"]} />
            <ServiceCard icon={Cpu} title="AI & Automation" bullets={["Agentic flows","Copilot UX","Prompt ops"]} />
            <ServiceCard icon={PlugZap} title="Integration & Data" bullets={["Pipelines","Event logs","Process mining"]} />
            <ServiceCard icon={LineChart} title="Value & Strategy" bullets={["North‑star metrics","Pricing & GTM","Ops playbooks"]} />
          </div>
        </div>
      </section>

      {/* Collective */}
      <section id="collective" className="relative py-12 sm:py-20">
        <div className="mx-auto max-w-6xl px-3">
          <div className="mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wider uppercase"><Glitch>Collective</Glitch></h2>
            <p className="mt-2 text-sm text-zinc-300 max-w-prose">
              Rastlaus operates as a flexible guild: senior makers across engineering, design, and business.
              Assemble the right party for the quest, then sprint like a speedrun.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              { role: "Technologists", blurb: "Full‑stack, data, AI, cloud—builders who love constraints." },
              { role: "Designers", blurb: "Product thinkers, brand stylists, and motion nerds." },
              { role: "Business developers", blurb: "From discovery to deals. Value first, slides second." },
            ].map((p, i) => (
              <PixelBox key={i} title={p.role}>
                <p className="text-sm text-zinc-300">{p.blurb}</p>
                <div className="mt-3 text-[11px] uppercase tracking-widest text-zinc-400">Mode: Contract · Fractional · Venture</div>
              </PixelBox>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <PixelButton as="a" href="#contact"><Users2 className="w-4 h-4"/> Join the Collective</PixelButton>
            <PixelButton as="a" href="#contact" className="bg-transparent text-[#2aff8a] border-[#2aff8a]"><Mail className="w-4 h-4"/> Book an Intro</PixelButton>
          </div>
        </div>
      </section>

      {/* Work */}
      <section id="work" className="relative py-12 sm:py-20 border-y border-[#2aff8a]/30">
        <div className="mx-auto max-w-6xl px-3">
          <div className="mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wider uppercase"><Glitch>Selected Work</Glitch></h2>
            <p className="mt-2 text-sm text-zinc-300">Recent speedruns and long‑plays. Redacted where needed.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[1,2,3].map((i) => (
              <PixelBox key={i} title={`case‑0${i}`}>
                <div className="aspect-video bg-black/50 border border-[#2aff8a]/30 grid place-items-center text-zinc-500 text-xs">placeholder cover</div>
                <div className="mt-3">
                  <div className="font-bold uppercase tracking-wider">Project {i}</div>
                  <p className="text-sm text-zinc-300">Short teaser about impact, stack, and craft. NDA friendly.</p>
                </div>
              </PixelBox>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="packages" className="relative py-16 border-y border-[#2aff8a]/30">
        <div className="mx-auto max-w-6xl px-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wider uppercase mb-8"><Glitch>Packages</Glitch></h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {name:'Sprint',desc:'Rapid discovery & MVP ship‑outs in 10 days. Clear scope, measurable outcome.'},
              {name:'Build',desc:'Cross‑functional build team embedding design + code + validation. From prototype to platform.'},
              {name:'Scale',desc:'Ops, data, and automation to scale impact and value. Continuous improvement mode.'},
            ].map((p,i)=>(
              <PixelBox key={i} title={p.name}>
                <p className="text-sm text-zinc-300">{p.desc}</p>
                <div className="mt-3 flex gap-2">
                  <PixelButton as="a" href="#contact" onClick={(e)=>{ e.preventDefault(); const sel=document.querySelector('select[name=\"project\"]'); if(sel){ sel.value = `${p.name === 'Sprint' ? 'Discovery sprint' : p.name}`; sel.dispatchEvent(new Event('change',{bubbles:true})); } document.getElementById('contact')?.scrollIntoView({behavior:'smooth'}); }}>Choose {p.name}</PixelButton>
                  <span className="text-[11px] uppercase tracking-widest text-zinc-400 grid place-items-center">Outcome: time‑to‑value</span>
                </div>
              </PixelBox>
            ))}
          </div>
        </div>
      </section>

      {/* Arcade (revealed by Konami) */}
      {konamiActive && (
        <section id="arcade" className="relative py-16 border-b border-[#2aff8a]/30">
          <div className="mx-auto max-w-6xl px-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wider uppercase mb-4"><Glitch>Arcade</Glitch></h2>
            <PixelBox title="Mini‑Invaders">
              <div className="grid md:grid-cols-[auto_1fr] gap-4 items-start">
                <div className="[image-rendering:pixelated] border border-[#2aff8a]/40 bg-black inline-block">
                  <MiniInvaders />
                </div>
                <div className="text-sm text-zinc-300">
                  <div className="font-bold uppercase tracking-wider mb-2">How to play</div>
                  <ul className="list-[square] list-inside space-y-1">
                    <li>← → move</li>
                    <li>Space to shoot</li>
                    <li>Clear all invaders to win the round</li>
                  </ul>
                  <div className="mt-3 text-[11px] uppercase tracking-widest text-zinc-400">Built just for fun — Konami unlock only</div>
                </div>
              </div>
            </PixelBox>
          </div>
        </section>
      )}

      {/* Contact */}
      <section id="contact" className="relative py-12 sm:py-20">
        <div className="mx-auto max-w-6xl px-3">
          <PixelBox title="contact">
            <div className="grid md:grid-cols-3 gap-6 items-start">
              <div className="md:col-span-2">
                <h3 className="text-xl sm:text-2xl font-extrabold uppercase tracking-wider"><Glitch>Start a Quest</Glitch></h3>
                <p className="mt-2 text-sm text-zinc-300">Tell us the boss fight. We’ll bring the party, ship the level, and leave you with repeatable moves.</p>
                <form className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3" onSubmit={handleLeadSubmit}>
                  <input name="name" placeholder="Your name" className="px-3 py-2 bg-black/40 border border-[#2aff8a]/40 outline-none focus:border-[#2aff8a]" />
                  <input name="email" placeholder="Email *" required type="email" className="px-3 py-2 bg-black/40 border border-[#2aff8a]/40 outline-none focus:border-[#2aff8a]" />
                  <select name="project" className="px-3 py-2 bg-black/40 border border-[#2aff8a]/40 outline-none focus:border-[#2aff8a]">
                    <option>Discovery sprint</option>
                    <option>Product build</option>
                    <option>AI & automation</option>
                    <option>Integration & data</option>
                    <option>Other</option>
                  </select>
                  <div className="sm:col-span-2">
                    <textarea name="brief" placeholder="Short brief (what’s the boss?)" rows={4} className="w-full px-3 py-2 bg-black/40 border border-[#2aff8a]/40 outline-none focus:border-[#2aff8a]" />
                  </div>
                  <div className="sm:col-span-2 flex items-center gap-3">
                    <PixelButton type="submit"><ArrowRight className="w-4 h-4"/> Send intro</PixelButton>
                    <PixelButton as="a" href="mailto:hello@rastlaus.studio" className="bg-transparent text-[#2aff8a] border-[#2aff8a]"><Mail className="w-4 h-4"/> Or email us</PixelButton>
                  </div>
                </form>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-zinc-400">Signal</div>
                <ul className="mt-2 text-sm space-y-1">
                  <li>Time‑to‑first‑value &lt; 2 weeks</li>
                  <li>Impact per dollar as a metric</li>
                  <li>Clean handover, docs, and ops</li>
                </ul>
              </div>
            </div>
          </PixelBox>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10">
        <div className="mx-auto max-w-6xl px-3 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid place-items-center w-8 h-8 bg-[#2aff8a] text-black border-4 border-black [box-shadow:4px_4px_0_0_#000] font-black">R/</div>
            <div className="text-xs text-zinc-400">© {new Date().getFullYear()} Rastlaus. Built with love for pixels.</div>
          </div>
          <div className="text-xs uppercase tracking-wider text-zinc-400">Press ⌘/Ctrl + K for cheat sheet</div>
        </div>
      </footer>

      {/* Floating cheat sheet */}
      <CheatSheet />
    </div>
  );
}

// ---------- Subcomponents ----------
function ServiceCard({ icon:Icon, title, bullets }) {
  return (
    <PixelBox title={title}>
      <div className="flex items-center gap-2 text-[#2aff8a] mb-2">
        <Icon className="w-5 h-5"/>
        <span className="text-[11px] uppercase tracking-widest">Module</span>
      </div>
      <ul className="text-sm text-zinc-300 space-y-1 list-[square] list-inside">
        {bullets.map((b, i) => <li key={i}>{b}</li>)}
      </ul>
    </PixelBox>
  );
}

// --- Tiny retro mini‑game ---
function MiniInvaders(){
  const canvasRef = React.useRef(null);
  const reqRef = React.useRef(0);
  const stateRef = React.useRef(null);
  const keys = React.useRef({left:false,right:false,fire:false});

  const WIDTH=320, HEIGHT=240;
  const PLAYER_W=16, PLAYER_H=8, SPEED=2.2, BULLET_H=6, BULLET_W=2;
  const INV_W=12, INV_H=8, ROWS=3, COLS=8, GAP_X=8, GAP_Y=12, OFFSET_X=20, OFFSET_Y=30;

  const reset=()=>{
    stateRef.current={
      player:{x:WIDTH/2-PLAYER_W/2,y:HEIGHT-24,cooldown:0},
      bullets:[],
      invaders:Array.from({length:ROWS*COLS},(_,i)=>({
        x:OFFSET_X+(i%COLS)*(INV_W+GAP_X),
        y:OFFSET_Y+Math.floor(i/COLS)*(INV_H+GAP_Y),
        alive:true
      })),
      dir:1,
      stepTimer:0,
      score:0,
      win:false
    };
  };

  React.useEffect(()=>{ reset();
    const onKey=(e)=>{
      if(e.key==='ArrowLeft') keys.current.left = e.type==='keydown';
      if(e.key==='ArrowRight') keys.current.right = e.type==='keydown';
      if(e.key===' ') keys.current.fire = e.type==='keydown';
    };
    window.addEventListener('keydown',onKey);
    window.addEventListener('keyup',onKey);
    const loop=()=>{ tick(); draw(); reqRef.current=requestAnimationFrame(loop); };
    reqRef.current=requestAnimationFrame(loop);
    return()=>{ cancelAnimationFrame(reqRef.current); window.removeEventListener('keydown',onKey); window.removeEventListener('keyup',onKey); };
  },[]);

  const tick=()=>{
    const s=stateRef.current; if(!s) return;
    const p=s.player;
    if(keys.current.left) p.x=Math.max(0,p.x-SPEED);
    if(keys.current.right) p.x=Math.min(WIDTH-PLAYER_W,p.x+SPEED);

    // fire
    if(p.cooldown>0) p.cooldown--; else if(keys.current.fire){
      s.bullets.push({x:p.x+PLAYER_W/2-BULLET_W/2,y:p.y-4});
      p.cooldown=12;
    }

    // bullets update
    s.bullets.forEach(b=>b.y-=3.5);
    s.bullets=s.bullets.filter(b=>b.y>-10);

    // invader movement
    let minX=Infinity,maxX=-Infinity;
    s.invaders.forEach(inv=>{ if(!inv.alive) return; inv.x += 0.6*s.dir; minX=Math.min(minX,inv.x); maxX=Math.max(maxX,inv.x+INV_W); });
    if(minX<4 || maxX>WIDTH-4){ s.dir*=-1; s.invaders.forEach(inv=>{ inv.y+=6; }); }

    // collisions
    for(const b of s.bullets){
      for(const inv of s.invaders){
        if(!inv.alive) continue;
        if(b.x < inv.x+INV_W && b.x+BULLET_W > inv.x && b.y < inv.y+INV_H && b.y+BULLET_H > inv.y){
          inv.alive=false; b.y=-999; s.score+=10; break;
        }
      }
    }

    // win condition
    if(s.invaders.every(inv=>!inv.alive)) s.win=true;
  };

  const draw=()=>{
    const c=canvasRef.current; if(!c) return; const ctx=c.getContext('2d');
    const s=stateRef.current; if(!s) return;
    ctx.fillStyle='#000'; ctx.fillRect(0,0,WIDTH,HEIGHT);
    // player
    ctx.fillStyle='#2aff8a'; ctx.fillRect(s.player.x,s.player.y,PLAYER_W,PLAYER_H);
    // bullets
    ctx.fillRect(0,0,0,0); // nudge for safari
    s.bullets.forEach(b=>{ ctx.fillRect(b.x,b.y,BULLET_W,BULLET_H); });
    // invaders
    s.invaders.forEach(inv=>{ if(!inv.alive) return; ctx.fillRect(inv.x,inv.y,INV_W,INV_H); });
    // hud
    ctx.font='10px monospace'; ctx.fillText(`SCORE ${s.score}`,6,10);
    if(s.win){ ctx.fillText('ROUND CLEAR! Press Space to play again', 40, HEIGHT/2); if(keys.current.fire){ reset(); } }
  };

  return (
    <div className="p-2">
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="w-[320px] h-[240px]"/>
      <div className="mt-2 text-[11px] uppercase tracking-widest text-zinc-400">← → move • Space fire</div>
    </div>
  );
}

function CheatSheet() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(v => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <PixelButton onClick={() => setOpen(v => !v)} className="bg-[#2aff8a]">Cheat Sheet</PixelButton>
      {open && (
        <div className="mt-2 max-w-xs">
          <PixelBox title="Cheats" className="bg-[#0e1317]">
            <div className="text-sm text-zinc-300">
              <div className="mb-2 font-bold uppercase tracking-wider">Shortcuts</div>
              <ul className="space-y-1 list-[square] list-inside">
                <li>⌘/Ctrl + K — Toggle cheats</li>
                <li>↑↑↓↓←→←→ BA — Activate HARD MODE</li>
                <li>Focus on value, not vanity</li>
              </ul>
            </div>
          </PixelBox>
        </div>
      )}
    </div>
  );
}
