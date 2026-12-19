'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Box, Github, Linkedin, Mail, MessageCircle, Mouse, Pause, Pencil, Play } from 'lucide-react';
import type { Contact, Project } from '@/lib/corpus/types';
import type { Island } from './scene';
import '@fontsource-variable/fredoka';
import './tour.css';

const stops = ['Home', 'Work', 'About', 'Contact'];

function Afro() {
  return <g>
    <path fill="#37231f" d="M10 62Q-2 57 3 43Q-1 29 12 23Q14 10 29 10Q36 0 49 5Q60-1 70 9Q84 8 88 22Q101 28 97 41Q103 56 91 63Q88 78 68 76H30Q10 77 10 62"/>
    <path fill="#ed944e" d="M25 58Q14 53 20 65L26 68Q28 81 50 83Q71 82 74 68Q87 60 76 57L71 57L66 40Q55 42 48 38Q41 44 32 44L28 58"/>
    <path stroke="#261919" strokeWidth="3.5" strokeLinecap="round" d="M33 51q4-3 10-1m14 0q5-2 10 1M39 58v3m21-3v3M41 68h18q-8 11-18 0M44 79q6 2 12 0q-4 10-12 0" fill="white"/>
  </g>;
}

function Sky() {
  return <svg className="sky" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <defs>
      <linearGradient id="mist" x2="0" y2="1"><stop stopColor="white"/><stop offset="1" stopColor="white" stopOpacity=".2"/></linearGradient>
      <path id="cloud" d="M0 80Q2 51 40 51C43 14 95-2 122 30C154-27 241-2 242 49Q284 40 306 78Q150 91 0 80"/>
      <path id="gull" d="M0 0q14 0 20 10Q25-1 40-3" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    </defs>
    <g fill="url(#mist)">
      <use href="#cloud" transform="translate(-98 140) scale(.85)"/>
      <use href="#cloud" transform="translate(622 197) scale(.55)"/>
      <use href="#cloud" transform="translate(1220 230) scale(1.2)"/>
      <use href="#cloud" transform="translate(452 552) scale(.7)" opacity=".65"/>
      <path d="M-10 605Q76 590 96 678Q185 644 230 739Q331 697 410 794Q512 756 651 846Q768 776 880 796Q989 715 1092 749Q1196 615 1273 669Q1339 531 1450 546V910H-10Z"/>
      <path d="M-10 700Q92 683 126 772Q192 728 282 814Q334 778 463 852Q553 806 642 860Q739 793 820 829Q926 785 1044 838Q1170 727 1238 765Q1289 691 1360 709Q1381 648 1450 651V910H-10Z"/>
    </g>
    <g opacity=".66"><use href="#gull" transform="translate(1202 164) rotate(-13)"/><use href="#gull" transform="translate(1260 139) scale(.65) rotate(8)"/><use href="#gull" transform="translate(1271 191) scale(.5) rotate(16)"/></g>
  </svg>;
}

export default function IslandTour({ projects, contact }: { projects: Project[]; contact: Contact }) {
  const track = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const island = useRef<Island | null>(null);
  const [stop, setStop] = useState(0);
  const [clay, setClay] = useState(false);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [visited, setVisited] = useState(false);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setPaused(media.matches);
    const update = () => {
      const { top, height, bottom } = track.current!.getBoundingClientRect();
      if (bottom > 0) setVisited(true);
      setStop(Math.max(0, Math.min(stops.length - 1, Math.round(-top * stops.length / height))));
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
  }, []);

  useEffect(() => {
    if (!visited || !window.WebGL2RenderingContext) return;
    let active = true;
    import('./scene').then(({ createIsland }) => {
      if (!active) return;
      island.current = createIsland(host.current!, () => {
        island.current?.dispose();
        island.current = null;
        setReady(false);
      });
      setReady(true);
    }).catch(error => {
      console.warn('Island unavailable, showing the illustration', error);
    });
    return () => {
      active = false;
      island.current?.dispose();
    };
  }, [visited]);

  useEffect(() => {
    island.current?.pose(stop, clay, paused);
  }, [stop, clay, paused, ready]);

  function go(index: number) {
    const { top, height } = track.current!.getBoundingClientRect();
    window.scrollBy({ top: top + index * height / stops.length, behavior: 'instant' });
  }

  return <section className="island-track" ref={track} aria-label="Island tour">
    <div className="tour" data-stop={stop} data-still={paused}>
      <Sky />
      <div className="tour-head">
        <button className="tour-brand" onClick={() => go(0)}><svg viewBox="0 0 100 90" aria-hidden><Afro /></svg>Noah Rijkaard</button>
        <nav aria-label="Tour stops">
          {stops.map((name, i) => <button key={name} onClick={() => go(i)} aria-current={i === stop ? 'step' : undefined}>{name}</button>)}
        </nav>
        <a className="tour-ask" href="#ask-me"><MessageCircle size={19}/>Ask me anything</a>
      </div>
      <div className="tour-main">
        <div className="tour-copy" aria-live="polite">
          <div key={stop}>
            {stop === 0 && <>
              <h2>Hey, I’m<br/><span>Noah!<svg viewBox="0 0 320 31" aria-hidden><path fill="#ffb51b" d="M3 24Q79-10 291 7Q338 15 300 19Q146 10 14 30Q-1 31 3 24"/><path fill="#ffb51b" d="M57 28Q174 11 259 22Q282 26 271 29Q199 20 57 28"/></svg></span></h2>
              <p>A full-stack developer based in<br/>Kuala Lumpur, Malaysia.</p>
              <button className="tour-action" onClick={() => go(1)}>Explore my work <ArrowDown/></button>
            </>}
            {stop === 1 && <>
              <h2>My work</h2>
              <div className="tour-projects">{projects.map(project => <a key={project.slug} href={project.url} target="_blank" rel="noreferrer">{project.title}<ArrowUpRight size={19}/></a>)}</div>
            </>}
            {stop === 2 && <>
              <h2>Off screen</h2>
              <p>I’m into CAD and 3D printing. At home, I run my own servers with Proxmox and Unraid.</p>
              <a className="tour-action" href="#story">More of my story <ArrowDown/></a>
            </>}
            {stop === 3 && <>
              <h2>Say hi!</h2>
              <p>Have a project in mind? Drop me a line.</p>
              <a className="tour-action" href={'mailto:' + contact.email}>{contact.email} <ArrowUpRight/></a>
            </>}
          </div>
        </div>
        <div className="tour-art">
          <div ref={host} hidden={!ready} />
          {ready ? <button aria-label="Wave at Noah" onClick={() => island.current?.wave()} disabled={paused || clay}/> :
            <svg viewBox="-30 -20 160 230" role="img" aria-label="Noah waving">
              <ellipse cx="50" cy="179" rx="60" ry="7" fill="#669897" opacity=".25"/>
              <path d="M38 125l-3 49m28-49 3 49" stroke="#efad25" strokeWidth="17"/>
              <path d="M44 175H23m35 0h20" stroke="#232232" strokeWidth="12"/>
              <path d="M26 101L16 137M76 98l15 9 17-24" fill="none" stroke="#ed944e" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M26 132L29 112L14 106Q22 80 50 81Q76 78 86 99L71 110L73 132Z" fill="#ff6038"/>
              <Afro/>
            </svg>}
        </div>
      </div>
      <div className="tour-foot">
        <div className="tour-socials">
          <a href={contact.github} aria-label="GitHub"><Github/></a>
          <a href={contact.linkedin} aria-label="LinkedIn"><Linkedin/></a>
          <a href={'mailto:' + contact.email} aria-label="Email"><Mail/></a>
        </div>
        <button className="tour-scroll" onClick={() => go(stop + 1)}><Mouse size={21}/>{stop === 3 ? 'Full profile' : 'Scroll to explore'}<ArrowDown size={16}/></button>
        {ready && <div className="tour-tools">
          <div>
            <button aria-pressed={!clay} onClick={() => setClay(false)}><Pencil/> Sketch</button>
            <button aria-pressed={clay} onClick={() => setClay(true)}><Box/> Clay</button>
          </div>
          <button aria-label={paused ? 'Play animation' : 'Pause animation'} onClick={() => setPaused(!paused)}>{paused ? <Play/> : <Pause/>}</button>
        </div>}
      </div>
    </div>
  </section>;
}
