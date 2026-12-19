'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Github, Linkedin, Mail, MessageCircle, Mouse, Pause, Play, X } from 'lucide-react';
import type { Contact, Job, Project } from '@/lib/corpus/types';
import { useAskMe } from '../AskMeProvider';
import ChatBox from '../ChatBox';
import PortfolioCanvas from '../PortfolioCanvas';
import { stops } from './stops';
import type { Studio } from './scene';
import '@fontsource-variable/fredoka';
import './tour.css';

function Afro() {
  return <g>
    <path fill="#37231f" d="M10 62Q-2 57 3 43Q-1 29 12 23Q14 10 29 10Q36 0 49 5Q60-1 70 9Q84 8 88 22Q101 28 97 41Q103 56 91 63Q88 78 68 76H30Q10 77 10 62"/>
    <path fill="#ed944e" d="M25 58Q14 53 20 65L26 68Q28 81 50 83Q71 82 74 68Q87 60 76 57L71 57L66 40Q55 42 48 38Q41 44 32 44L28 58"/>
    <path stroke="#261919" strokeWidth="3.5" strokeLinecap="round" d="M33 51q4-3 10-1m14 0q5-2 10 1M39 58v3m21-3v3M41 68h18q-8 11-18 0M44 79q6 2 12 0q-4 10-12 0" fill="white"/>
  </g>;
}

function Illustration() {
  return (
    <svg viewBox="-30 -20 160 230" role="img" aria-label="Noah waving">
      <ellipse cx="50" cy="179" rx="60" ry="7" fill="#669897" opacity=".25"/>
      <path d="M38 125l-3 49m28-49 3 49" stroke="#efad25" strokeWidth="17"/>
      <path d="M22 177H44M56 177H78" stroke="#fff8e8" strokeWidth="6" strokeLinecap="round"/>
      <path d="M19 176Q18 164 34 164Q47 164 47 176ZM53 176Q53 164 66 164Q82 164 81 176Z" fill="#232232"/>
      <path d="M26 101Q22 121 16 137M76 98Q98 111 108 83" fill="none" stroke="#ed944e" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M26 132L29 112L14 106Q22 80 50 81Q76 78 86 99L71 110L73 132Z" fill="#ff6038"/>
      <Afro/>
    </svg>
  );
}

const navigation = { Home: 0, Work: 1, About: 2, Contact: 4 };
const next = ['Explore my work', 'Head downstairs', 'Enter server aisle', 'Take the tube up'];

export default function StudioTour({ jobs, projects, contact }: { jobs: Job[]; projects: Project[]; contact: Contact }) {
  const { mode } = useAskMe();
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const studio = useRef<Studio | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<'Ask me anything' | 'Projects' | null>(null);
  const [{ room, topic, manual }, setTour] = useState({ room: 0, topic: -1, manual: false });
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState(0);
  const view = ready && !paused ? entered : room;
  const { exhibits } = stops[room];
  const current = exhibits[topic];
  const company = room === 1 ? current : stops[1].exhibits[1];
  const job = view === 1 ? jobs.find(j => j.company.startsWith(company.name)) : null;
  const home = mode === 'home';

  useEffect(() => {
    if (!home) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setPaused(media.matches);
    const update = () => {
      const { top, height } = track.current!.getBoundingClientRect();
      const index = Math.max(0, Math.min(stops.length - 1, Math.round(-top * stops.length / height)));
      setTour(view => index === view.room ? view : {
        room: index, topic: index === 0 ? -1 : index === 1 ? 1 : 0, manual: false,
      });
    };
    motion();
    update();
    media.addEventListener('change', motion);
    window.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      media.removeEventListener('change', motion);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [home]);

  useEffect(() => {
    if (!home || !window.WebGL2RenderingContext) return;
    let active = true;
    import('./scene').then(({ createStudio }) => {
      if (!active) return;
      studio.current = createStudio(stage.current!, () => {
        studio.current?.dispose();
        studio.current = null;
        setReady(false);
      }, setEntered);
      setReady(true);
    }).catch(error => console.warn('Showing the illustrated tour', error));
    return () => {
      active = false;
      studio.current?.dispose();
      studio.current = null;
      setReady(false);
    };
  }, [home]);

  useEffect(() => {
    if (!ready || paused || panel || exhibits.length < 2) return;
    const timer = window.setTimeout(() => {
      setTour({ room, topic: (Math.max(0, topic) + 1) % exhibits.length, manual: false });
    }, manual ? 12000 : 8500);
    return () => window.clearTimeout(timer);
  }, [room, topic, manual, exhibits, paused, panel, ready]);

  useLayoutEffect(() => {
    if (ready && home) studio.current?.pose(room, Math.max(0, topic), paused || !!panel, manual);
  }, [room, topic, paused, panel, manual, ready, home]);

  useEffect(() => {
    if (!panel) return;
    dialog.current!.showModal();
    dialog.current!.querySelector('input')?.focus();
  }, [panel]);

  function go(index: number) {
    const { top, height } = track.current!.getBoundingClientRect();
    window.scrollBy({ top: top + index * height / stops.length, behavior: 'instant' });
  }

  function controls(index: number) {
    const select = () => setTour({ room, topic: index, manual: true });
    return {
      'aria-pressed': index === topic,
      onClick: select, onFocus: select,
      onPointerEnter: (event: React.PointerEvent) => { if (event.pointerType === 'mouse') select(); },
    };
  }

  if (!home) return <PortfolioCanvas />;

  return <main ref={track} className="tour-track" style={{ height: `calc(${stops.length} * var(--page))` }}>
    <section className="tour" data-room={view} data-still={paused} aria-label="Portfolio tour">
      <header>
        <button className="tour-brand" onClick={() => go(0)}><svg viewBox="0 0 100 90" aria-hidden><Afro /></svg>Noah Rijkaard</button>
        <nav aria-label="Portfolio">
          {Object.entries(navigation).map(([name, index]) => <button key={name} onClick={() => go(index)} aria-current={(room === 3 ? 2 : room) === index ? 'step' : undefined}>{name}</button>)}
        </nav>
        <button className="tour-ask" onClick={() => setPanel('Ask me anything')}><MessageCircle size={20}/>Ask me anything</button>
      </header>
      <div className="tour-main">
        <div className="tour-copy" key={view} inert={room !== view}>
          {view === 0 && <>
            <h1>Hi, I’m <br/><span>Noah!<svg viewBox="0 0 320 31" aria-hidden><path fill="#ffb51b" d="M3 24Q79-10 291 7Q338 15 300 19Q146 10 14 30Q-1 31 3 24"/><path fill="#ffb51b" d="M57 28Q174 11 259 22Q282 26 271 29Q199 20 57 28"/></svg></span></h1>
            <p>I’m a full-stack developer based in Kuala Lumpur, Malaysia.</p>
          </>}
          {view === 1 && <>
            <h1>My <span>work</span></h1>
            <div className="companies">{stops[1].exhibits.map(({name}, i) => <button key={name} {...controls(i)}>{name}</button>)}</div>
            {job && <a className="tour-role" href={job.url} target="_blank" rel="noreferrer">{job.role} <small>{job.period} <ArrowUpRight size={16}/></small></a>}
          </>}
          {view === 2 && <><h1>The <span>lab</span></h1><p>My 3D printers and robots share this space with the servers down the aisle.</p></>}
          {view === 3 && <><h1>Server <span>aisle</span></h1><p>I run my own servers with Proxmox and Unraid, and package apps with Docker.</p></>}
          {view === 4 ? <>
            <h1>Say <span>hi!</span></h1>
            <p>Have a project in mind? I’d love to hear from you.</p>
            <a className="tour-action" aria-label="Email Noah" href={'mailto:' + contact.email}>{contact.email} <ArrowUpRight/></a>
          </> : <button className="tour-action" onClick={() => go(view + 1)}>{next[view]} <ArrowRight/></button>}
          {view === 0 && <svg className="scribble" aria-hidden viewBox="0 0 130 70"><path d="M4 22C30 57 79 59 80 30C81 9 54 23 67 43Q89 73 124 15M100 21L126 10L127 37"/></svg>}
          {(view === 1 || view === 3) && <button className="projects" onClick={() => setPanel('Projects')}>Projects <ArrowUpRight size={17}/></button>}
          {view === 3 && <div><button className="workshop-link" onClick={() => go(2)}>Back to workshop</button></div>}
        </div>
        <div className="tour-art" data-ready={ready} ref={stage}>
          {!ready && <Illustration/>}
          <div className="tour-pins">
            {room === 4 ? <a href={'mailto:' + contact.email} aria-label="Send a letter"><span>Mailbox</span></a> :
              exhibits.map(({name}, i) => <button key={name} aria-label={room === 1 ? 'Explore ' + name : name} {...controls(i)}>
                <span>{name}</span>
              </button>)}
          </div>
          {ready && (room === 1 || room === 2) && <button className="tour-back" aria-label={room === 1 ? 'Walk back to the office' : 'Ride the lift upstairs'} onClick={() => go(room-1)}/>}
          {ready && room < 4 && <button className="tour-link" aria-label={['Walk through the office door', 'Ride the lift', 'Explore server aisle', 'Launch to the mailbox'][room]} onClick={() => go(room+1)}>
            {room === 2 && <ArrowRight/>}
          </button>}
          {ready && <button className="tour-wave" aria-label="Wave at Noah" disabled={paused} onClick={() => studio.current?.wave()}/>}
          <div role="status" aria-live={manual ? 'polite' : 'off'} className="tour-speech">{current?.note}</div>
        </div>
      </div>
      <footer>
        <div className="tour-socials">
          <a href={contact.github} aria-label="GitHub"><Github/></a>
          <a href={contact.linkedin} aria-label="LinkedIn"><Linkedin/></a>
          <a href={'mailto:' + contact.email} aria-label="Email"><Mail/></a>
        </div>
        <button className="tour-scroll" onClick={() => go((room + 1) % stops.length)}><Mouse size={21}/>{room === 4 ? 'Back to the office' : 'Scroll to explore'}<ArrowDown size={16}/></button>
        <div className="tour-controls">
          <div className="tour-progress">{stops.map(({name}, i) => <button key={name} aria-label={'Go to ' + name} aria-current={i === room ? 'step' : undefined} onClick={() => go(i)}/>)}</div>
          {ready && <button className="tour-pause" aria-label={paused ? 'Play animation' : 'Pause animation'} onClick={() => setPaused(!paused)}>
            {paused ? <Play/> : <Pause/>}
          </button>}
        </div>
      </footer>
    </section>
    {panel && <dialog ref={dialog} className="tour-dialog" aria-label={panel} onClose={() => setPanel(null)}
      onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
      <div>
        <button aria-label="Close" onClick={() => dialog.current?.close()}><X/></button>
        <h2>{panel === 'Projects' ? 'Public projects' : panel}</h2>
        {panel === 'Projects' ? projects.map(({ slug, title, url }) =>
          <a key={slug} href={url} target="_blank" rel="noreferrer">{title}<ArrowUpRight size={19}/></a>) :
          <ChatBox onSubmitted={() => setPanel(null)}/>}
      </div>
    </dialog>}
  </main>;
}
