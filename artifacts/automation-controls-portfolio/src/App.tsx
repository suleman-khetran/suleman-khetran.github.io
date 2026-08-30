import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { ParkuleDiagram } from '@/components/systems/ParkuleDiagram';
import { ParkonforDiagram } from '@/components/systems/ParkonforDiagram';
import { ParkMatrixDiagram } from '@/components/systems/ParkMatrixDiagram';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Cable,
  Check,
  ClipboardList,
  Cpu,
  Download,
  FileText,
  Gauge,
  Globe2,
  HardHat,
  Mail,
  Menu,
  Network,
  PanelTop,
  ScanLine,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

const queryClient = new QueryClient();

type SectionId = 'top' | 'systems' | 'work' | 'systems-delivered' | 'toolkit' | 'profile' | 'about' | 'contact';

const navItems: { id: SectionId; label: string }[] = [
  { id: 'systems', label: 'Systems' },
  { id: 'work', label: 'Experience' },
  { id: 'systems-delivered', label: 'Systems delivered' },
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'profile', label: 'Skill map' },
  { id: 'about', label: 'About' },
];

const systemsDelivered = [
  {
    id: 'parkule',
    photo: '{BASE}systems/parkule.webp',
    photoAlt: 'Cutaway render of a Parkule fully automated parking tower, showing the entry room, lift shaft and stacked bays',
    name: 'Parkule',
    kind: 'Fully automated car parking system',
    summary: 'A tower that moves the car with lifts and shuttles — no ramps, no driving lanes, no driver inside the structure.',
    Diagram: ParkuleDiagram,
    specs: [
      '50% less required parking area than conventional parking',
      'Car weight 2500–3000 kg · platform width 210–240 cm · car height 160–200 cm',
      'CE certified to EN 14010, compliant with 2006/42/EC',
      'Sensor-based protection at every stage of travel',
    ],
    role: 'Commissioned 6 of these robotic systems — lifts, conveyors, and turntables. Programmed the Siemens S7-1200 (TIA Portal) and Allen-Bradley FLEX 5000 (RSLogix 5000) controllers, integrated SICK safety controllers and LMS111 LiDAR scanners plus Leuze DDLS 200 optical data transceivers, and tuned the motion axes to 87 Hz — about 73% more continuous power from the same motor frame. Built the Python + OPC UA SCADA platform and the 3D BabylonJS operator interface that supervise these installations.',
    href: 'https://www.otomatik.com.tr/EN/53-Products/322-Fully-Automated-Car-Parking-Systems/1714-Parkule/',
  },
  {
    id: 'parkonfor',
    photo: '{BASE}systems/parkonfor.webp',
    photoAlt: 'Cutaway render of a Parkonfor 111 PT pit system, showing the pass-through sliding bridge over the shallow pit',
    name: 'Parkonfor 111 PT',
    kind: 'Semi-automatic hydraulic pit system',
    summary: 'A three-level hydraulic stacker that reaches its rear row with a sliding bridge, so the pit only needs to be 25 cm deep instead of fully excavated.',
    Diagram: ParkonforDiagram,
    specs: [
      'Semi-automatic, hydraulic, pit type — up to 3 rows, 10 arrays',
      'Sliding bridge gives rear-row access from a 25 cm pit',
      'No columns at the system entrance from the corridor',
      'Car weight 2200–2800 kg · platform width 230–270 cm · car height 150–205 cm',
      'Remote multi-panel doors, touch-screen operator interface',
    ],
    role: 'Commissioned 9 of these semi-automatic hydraulic stacker systems, using Lenze and GMT controllers.',
    href: 'https://www.otomatik.com.tr/EN/53-Products/323-Parking-Systems-With-Pit/2503-Parkonfor-111-PT/',
  },
  {
    id: 'parkmatrix',
    photo: '{BASE}systems/parkmatrix.webp',
    photoAlt: 'Render of the ParkMatrix self-driven pallet matrix, with pallets carrying cars across a grid',
    name: 'ParkMatrix',
    kind: 'Self-driven stackable pallet system',
    summary: 'A puzzle grid of self-driven pallets that stack and route cars around fixed structural columns, instead of needing a column-free bay.',
    Diagram: ParkMatrixDiagram,
    specs: [
      'Self-driven, stackable pallets — plug-and-play installation',
      'Routes around existing structural columns',
      'Stacked platforms cut unnecessary manoeuvres and energy use',
    ],
    role: 'Led the ParkMatrix AGV development: designed the multi-AGV control architecture over LoRa and selected materials against IEC 61800-5-1, IEC 60204-1, and SIL-3 requirements.',
    href: 'https://park-matrix.com/',
  },
];

const capabilities = [
  {
    number: '01',
    icon: ShieldCheck,
    title: 'Safety & control',
    outcome: 'Machines know when to stop.',
    body: 'Safety logic, interlocks, SICK controllers, LiDAR object detection, and commissioning discipline for the moments that matter.',
    tags: ['SIL-3 thinking', 'SICK safety', 'Structured Text'],
  },
  {
    number: '02',
    icon: Gauge,
    title: 'Motion & drives',
    outcome: 'Motion stays precise under load.',
    body: 'Servo systems, inverters, axes, lifts, conveyors, turntables, and hydraulic stackers tuned for repeatable movement.',
    tags: ['Delta', 'Lenze', 'CANopen DS402'],
  },
  {
    number: '03',
    icon: Network,
    title: 'Industrial networks',
    outcome: 'Every device has a clear signal.',
    body: 'I connect the field layer to the controller layer without hiding the details that keep a production line diagnosable.',
    tags: ['PROFINET', 'EtherNet/IP', 'Modbus'],
  },
  {
    number: '04',
    icon: PanelTop,
    title: 'SCADA & software',
    outcome: 'Operators see what the plant knows.',
    body: 'Database-driven HMIs, OPC UA services, image processing, and practical tools that turn machine data into the next action. In a Factory 4.0 setting, that means connecting the machine floor to useful operational data without losing control of the process.',
    tags: ['Python', 'OPC UA', 'Factory 4.0'],
  },
];

const experience = [
  {
    year: '2022—now',
    role: 'Electrical Automation Engineer',
    company: 'Parkolay',
    description: 'Commissioned 6 robotic parking systems and 9 semi-automatic hydraulic stackers across Türkiye, USA, UAE, Australia, and Israel. Led an 11-person site team from drawings to handover. Led the ParkMatrix AGV development, designing a multi-AGV control architecture over LoRa and selecting materials against IEC 61800-5-1, IEC 60204-1, and SIL-3 requirements.',
    accent: 'orange',
  },
  {
    year: '2021—22',
    role: 'Electronic Engineer',
    company: 'Parkolay',
    description: 'Built the company-wide Python + OPC UA SCADA platform, a 3D BabylonJS operator interface, and tools for vision, RFID, Bluetooth, and non-native protocol integration.',
    accent: 'blue',
  },
  {
    year: '2016—18',
    role: 'Assistant Electrical Engineer',
    company: 'Pakistan Railways',
    description: 'Automated load balancing across two 350 kVA generator sets, revised machine safety programs, and designed a CANopen spring-manufacturing machine.',
    accent: 'blue',
  },
];

const fullTimeline = [
  {
    year: '2022',
    kind: 'Role',
    title: 'Electrical Automation Engineer',
    place: 'Parkolay · Istanbul, Türkiye',
    date: 'March 2022 — Present',
  },
  {
    year: '2021',
    kind: 'Role',
    title: 'Electronic Engineer',
    place: 'Parkolay · Istanbul, Türkiye',
    date: 'February 2021 — March 2022',
  },
  {
    year: '2019',
    kind: 'Research',
    title: 'Research Assistant, Institute of Systems and Robotics',
    place: 'University of Coimbra · Coimbra, Portugal',
    date: '2019 — 2020',
  },
  {
    year: '2018',
    kind: 'Education',
    title: 'MSc Electrical Engineering',
    place: 'Kocaeli University',
    date: '2018 — June 2022',
  },
  {
    year: '2016',
    kind: 'Role',
    title: 'Assistant Electrical Engineer',
    place: 'Pakistan Railways · Rawalpindi, Pakistan',
    date: '2016 — 2018',
  },
  {
    year: '2011',
    kind: 'Education',
    title: 'BE Electrical Engineering',
    place: 'Bahria University',
    date: '2011 — 2016',
  },
];

const toolGroups = [
  { label: 'Controllers', items: ['Siemens S7-1200', 'TIA Portal', 'Allen-Bradley FLEX 5000', 'RSLogix 5000', 'CoDeSys', 'Ladder Logic'] },
  { label: 'Motion & field', items: ['Lenze', 'Delta', 'GMT', 'CANopen DS402', 'Drives / inverters', 'Panel design'] },
  { label: 'Networks', items: ['OPC UA', 'PROFINET', 'EtherNet/IP', 'Modbus RTU / TCP', 'RS-232', 'LoRa'] },
  { label: 'Software layer', items: ['Python', 'C++', 'JavaScript', 'TypeScript', 'SQL', 'Docker', 'PostgreSQL', 'SQLite', 'OpenCV / image processing', 'Linux', 'Git'] },
];

const professionalRadar = [
  { label: 'PLC programming', value: 9 },
  { label: 'SCADA / HMI', value: 9 },
  { label: 'Industrial networks', value: 8 },
  { label: 'Motion control', value: 8 },
  { label: 'Robotics', value: 7 },
  { label: 'Process control', value: 7 },
  { label: 'Instrumentation', value: 6 },
  { label: 'Safety systems', value: 8 },
  { label: 'Electrical design', value: 7 },
  { label: 'Data / IIoT', value: 8 },
];

const personalRadar = [
  { label: 'Communication', value: 8 },
  { label: 'Leadership', value: 7 },
  { label: 'Technical depth', value: 9 },
  { label: 'Creativity', value: 6 },
  { label: 'Time management', value: 8 },
  { label: 'Teamwork', value: 9 },
];

function scrollToSection(id: SectionId) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function downloadCv() {
  // Serves the generated 2-page ATS-safe PDF produced from the resume content
  // pipeline, rather than assembling a plain-text CV in the browser.
  const link = document.createElement('a');
  link.href = `${import.meta.env.BASE_URL}Muhammad-Suleman-Khetran-CV.pdf`;
  link.download = 'Muhammad-Suleman-Khetran-CV.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return <div className={`reveal ${delay ? `reveal-delay-${delay}` : ''} ${className}`}>{children}</div>;
}

function Label({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <div className={`mb-5 flex items-center gap-3 font-mono-ui text-[11px] font-bold uppercase tracking-[.18em] ${dark ? 'text-orange-300' : 'text-slate-500'}`}>
      <span className="h-2 w-2 bg-[hsl(var(--accent))]" />
      {children}
    </div>
  );
}

function SectionHeading({ kicker, title, body, dark = false }: { kicker: string; title: ReactNode; body?: string; dark?: boolean }) {
  return (
    <div className="max-w-3xl">
      <Label dark={dark}>{kicker}</Label>
      <h2 className={`font-display text-4xl leading-[.98] tracking-[-.04em] sm:text-6xl ${dark ? 'text-[hsl(var(--primary-foreground))]' : 'text-[hsl(var(--foreground))]'}`} data-testid={`heading-${kicker.toLowerCase().replaceAll(' ', '-')}`}>
        {title}
      </h2>
      {body && <p className={`mt-6 max-w-2xl text-lg leading-8 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{body}</p>}
    </div>
  );
}

function RadarChart({ data, color, fill, label }: { data: { label: string; value: number }[]; color: string; fill: string; label: string }) {
  const width = 520;
  const height = 400;
  const centerX = width / 2;
  const centerY = 184;
  const radius = 128;
  const angleFor = (index: number) => -Math.PI / 2 + (index * Math.PI * 2) / data.length;
  const pointFor = (index: number, value: number) => {
    const angle = angleFor(index);
    const distance = radius * (value / 10);
    return {
      x: centerX + Math.cos(angle) * distance,
      y: centerY + Math.sin(angle) * distance,
    };
  };
  const polygonPoints = (valueFor: (item: { label: string; value: number }) => number) =>
    data.map((item, index) => {
      const point = pointFor(index, valueFor(item));
      return `${point.x},${point.y}`;
    }).join(' ');

  return (
    <div className="radar-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="h-auto w-full">
        {[2, 4, 6, 8, 10].map((ring) => (
          <polygon key={ring} points={polygonPoints(() => ring)} fill="none" stroke="hsla(210, 32%, 19%, .14)" strokeWidth="1" />
        ))}
        {data.map((item, index) => {
          const outer = pointFor(index, 10);
          const labelPoint = pointFor(index, 12.2);
          const angle = angleFor(index);
          const anchor = Math.abs(Math.cos(angle)) < 0.2 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end';
          return (
            <g key={item.label}>
              <line x1={centerX} y1={centerY} x2={outer.x} y2={outer.y} stroke="hsla(210, 32%, 19%, .16)" strokeWidth="1" />
              <text x={labelPoint.x} y={labelPoint.y} textAnchor={anchor} dominantBaseline="middle" fill="hsl(210, 18%, 40%)" fontSize="10" fontFamily="DM Sans, sans-serif">{item.label}</text>
            </g>
          );
        })}
        <polygon points={polygonPoints((item) => item.value)} fill={fill} stroke={color} strokeWidth="2.5" />
        {data.map((item, index) => {
          const point = pointFor(index, item.value);
          return <circle key={`${item.label}-point`} cx={point.x} cy={point.y} r="4" fill={color} />;
        })}
        <text x={centerX} y={centerY + 4} textAnchor="middle" fill={color} fontSize="11" fontWeight="700" fontFamily="Space Mono, monospace">01—10</text>
      </svg>
      <div className="flex items-center justify-between border-t border-[hsl(var(--border))] pt-3 font-mono-ui text-[9px] uppercase tracking-[.12em] text-slate-400">
        <span>Working range</span>
        <span>Reference scale / 10</span>
      </div>
    </div>
  );
}

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('top');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sections = ['top', ...navItems.map((item) => item.id), 'contact'];
    const observers = sections.map((id) => {
      const node = document.getElementById(id);
      if (!node) return null;
      const observer = new IntersectionObserver(
        ([entry]) => { if (entry.isIntersecting) setActiveSection(id as SectionId); },
        { rootMargin: '-35% 0px -55% 0px' },
      );
      observer.observe(node);
      return observer;
    });
    return () => observers.forEach((observer) => observer?.disconnect());
  }, []);

  useEffect(() => {
    const revealNodes = Array.from(document.querySelectorAll('.reveal'));
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('is-visible'); }),
      { threshold: 0.12 },
    );
    revealNodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const systemSteps = useMemo(() => [
    { id: '01', title: 'Drawing', detail: 'circuits, P&IDs, panel logic', icon: ClipboardList },
    { id: '02', title: 'Safety', detail: 'interlocks, scanners, stop states', icon: ShieldCheck },
    { id: '03', title: 'Control', detail: 'PLC, motion, networks', icon: Cpu },
    { id: '04', title: 'Commission', detail: 'test, tune, train, hand over', icon: HardHat },
  ], []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText('suleman.0101@gmail.com');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="portfolio-shell min-h-[100dvh] overflow-x-hidden">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[hsl(var(--border) / .75)] bg-[hsl(var(--background) / .86)] backdrop-blur-md">
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 sm:px-8 lg:px-10">
          <button onClick={() => scrollToSection('top')} className="group flex items-center gap-3 text-left" data-testid="button-home">
            <span className="flex h-9 w-9 items-center justify-center bg-[hsl(var(--primary))] font-mono-ui text-xs font-bold text-[hsl(var(--accent))]">MSK</span>
            <span className="hidden text-sm font-bold tracking-tight sm:block">Muhammad Suleman<br /><span className="font-normal text-slate-500">Automation & Controls</span></span>
          </button>
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`relative py-2 text-[13px] font-semibold transition-colors ${activeSection === item.id ? 'text-[hsl(var(--foreground))]' : 'text-slate-500 hover:text-[hsl(var(--foreground))]'}`}
                data-testid={`link-${item.id}`}
              >
                {item.label}
                {activeSection === item.id && <span className="absolute -bottom-[1px] left-0 right-0 h-[2px] bg-[hsl(var(--accent))]" />}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={downloadCv} className="hidden items-center gap-2 border border-[hsl(var(--border))] px-4 py-2.5 text-xs font-bold transition-colors hover:border-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))] sm:flex" data-testid="button-download-cv">
              <Download size={14} /> Download CV
            </button>
            <button onClick={() => setMenuOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center border border-[hsl(var(--border))] md:hidden" aria-label="Toggle navigation" data-testid="button-menu">
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--background))] px-5 py-4 md:hidden">
            {navItems.map((item) => (
              <button key={item.id} onClick={() => { scrollToSection(item.id); setMenuOpen(false); }} className="block w-full border-b border-[hsl(var(--border))] py-4 text-left text-sm font-semibold" data-testid={`mobile-link-${item.id}`}>
                {item.label}
              </button>
            ))}
            <button onClick={downloadCv} className="mt-4 flex items-center gap-2 text-xs font-bold text-[hsl(var(--accent-foreground))]" data-testid="mobile-button-download-cv"><Download size={14} /> Download CV</button>
          </div>
        )}
      </header>

      <main id="top">
        <section className="mx-auto grid min-h-[760px] max-w-[1240px] items-center gap-12 px-5 pb-20 pt-36 sm:px-8 lg:grid-cols-[1.08fr_.92fr] lg:gap-20 lg:px-10 lg:pb-24">
          <div className="relative z-10">
            <Reveal><Label>Automation / Controls / Industrial software</Label></Reveal>
            <Reveal delay={1}>
              <h1 className="max-w-4xl font-display text-[clamp(3.8rem,9vw,8.3rem)] leading-[.84] tracking-[-.075em] text-[hsl(var(--foreground))]" data-testid="text-hero-title">
                From<br /><span className="text-[hsl(var(--accent-foreground))] [text-shadow:3px_3px_0_hsl(var(--accent))]">drawing</span><br />to motion.
              </h1>
            </Reveal>
            <Reveal delay={2}>
              <p className="mt-9 max-w-xl text-lg leading-8 text-slate-600 sm:text-xl">Muhammad Suleman Khetran is an Automation & Controls Engineer in Istanbul. He takes industrial systems from electrical intent to a commissioned machine that works for people.</p>
            </Reveal>
            <Reveal delay={3}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <button onClick={() => scrollToSection('work')} className="group flex items-center gap-3 bg-[hsl(var(--primary))] px-5 py-3.5 text-sm font-bold text-[hsl(var(--primary-foreground))] transition-transform hover:-translate-y-1" data-testid="button-view-experience">
                  View experience <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </button>
                <button onClick={() => scrollToSection('contact')} className="flex items-center gap-2 border border-[hsl(var(--border))] px-5 py-3.5 text-sm font-bold transition-colors hover:border-[hsl(var(--accent))] hover:bg-[hsl(var(--accent))]" data-testid="button-contact-hero">
                  Start a conversation <ArrowUpRight size={16} />
                </button>
              </div>
            </Reveal>
            <Reveal delay={3}>
              <div className="mt-14 flex items-center gap-6 font-mono-ui text-[10px] uppercase tracking-[.16em] text-slate-500">
                <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-600" /> Based in Istanbul, Türkiye</span>
                <span className="hidden sm:block">EN / TR / PT</span>
              </div>
            </Reveal>
          </div>
          <Reveal className="relative" delay={2}>
            <div className="hero-machine flex min-h-[430px] flex-col p-6 sm:p-8">
              <div className="relative z-10 flex items-start justify-between">
                <span className="font-mono-ui text-[10px] uppercase tracking-[.18em] text-orange-300">System / 001</span>
                <span className="flex items-center gap-2 font-mono-ui text-[10px] uppercase tracking-[.16em] text-slate-300"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> Live logic</span>
              </div>
              <div className="relative z-10 mt-14">
                <p className="font-mono-ui text-xs uppercase tracking-[.2em] text-orange-300">The working layer</p>
                <h2 className="mt-4 max-w-sm font-display text-5xl leading-[.92] tracking-[-.05em] sm:text-6xl">Electrical intent, made physical.</h2>
              </div>
              <div className="blueprint-card relative z-10 mt-10 min-h-[178px] flex-1 border border-[hsl(var(--primary-foreground) / .18)] p-5">
                <svg viewBox="0 0 420 178" className="h-full w-full" fill="none" aria-label="Control system schematic">
                  <path d="M16 116H82V58H146V116H218V38H282V116H345V78H404" stroke="hsla(43,76%,91%,.5)" strokeWidth="1.5" />
                  <path d="M16 137H110V158H194V137H274V158H404" stroke="hsl(31,88%,52%)" strokeWidth="2" className="route-dash" />
                  {[['16', '116'], ['82', '58'], ['146', '116'], ['218', '38'], ['282', '116'], ['345', '78'], ['404', '78']].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="5" fill="hsl(31,88%,52%)" />)}
                  <rect x="76" y="22" width="72" height="25" stroke="hsla(43,76%,91%,.45)" /><text x="88" y="38" fill="hsla(43,76%,91%,.7)" fontSize="9" fontFamily="Space Mono">SAFETY</text>
                  <rect x="211" y="2" width="72" height="25" stroke="hsla(43,76%,91%,.45)" /><text x="223" y="18" fill="hsla(43,76%,91%,.7)" fontSize="9" fontFamily="Space Mono">PLC / CPU</text>
                  <text x="16" y="174" fill="hsla(43,76%,91%,.55)" fontSize="8" fontFamily="Space Mono">FIELD INPUT</text>
                  <text x="332" y="174" fill="hsla(43,76%,91%,.55)" fontSize="8" fontFamily="Space Mono">MOTION OUT</text>
                </svg>
              </div>
            </div>
          </Reveal>
        </section>

        <div className="signal-line border-y border-[hsl(var(--border))] bg-[hsl(var(--secondary))]">
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 divide-x divide-[hsl(var(--border))] sm:grid-cols-4">
            {[
              ['08', 'years in industry'],
              ['06', 'robotic systems'],
              ['09', 'hydraulic stackers'],
              ['11', 'person site team led'],
            ].map(([value, label], index) => (
              <div key={label} className={`px-5 py-9 sm:px-8 lg:px-10 lg:py-11 ${index === 3 ? 'col-span-2 sm:col-span-1' : ''}`} data-testid={`stat-${index}`}>
                <strong className="block font-display text-6xl leading-none tracking-[-.06em] text-[hsl(var(--foreground))] lg:text-7xl">{value}</strong>
                <span className="mt-3 block max-w-[160px] font-mono-ui text-[11px] uppercase leading-5 tracking-[.14em] text-slate-600">{label}</span>
              </div>
            ))}
          </div>
        </div>

        <section id="systems" className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-28 sm:px-8 lg:px-10 lg:py-36">
          <Reveal><SectionHeading kicker="A systems view" title={<>The whole machine,<br /><span className="text-slate-400">not just the code.</span></>} body="A production system is a chain of decisions. Muhammad works across each layer so the handoff from one discipline to the next does not become a fault in disguise." /></Reveal>
          <div className="mt-16 grid gap-px border border-[hsl(var(--border))] bg-[hsl(var(--border))] md:grid-cols-4">
            {systemSteps.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.id} delay={(index % 3) + 1} className="h-full">
                  <div className="system-node group relative h-full min-h-[200px] bg-[hsl(var(--background))] p-6 sm:p-8" data-testid={`system-step-${step.id}`}>
                    <span className="font-mono-ui text-[10px] text-slate-400">{step.id}</span>
                    <Icon size={25} strokeWidth={1.5} className="mt-12 text-[hsl(var(--accent-foreground))]" />
                    <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500 group-hover:text-[hsl(var(--accent-foreground))]">{step.detail}</p>
                    {index < systemSteps.length - 1 && <ArrowRight size={16} className="absolute bottom-7 right-7 hidden text-slate-400 md:block" />}
                  </div>
                </Reveal>
              );
            })}
          </div>
          <Reveal className="mt-16 grid gap-8 border-l-2 border-[hsl(var(--accent))] pl-6 sm:grid-cols-[1fr_1fr] sm:pl-8" delay={1}>
            <p className="font-display text-2xl leading-tight tracking-[-.03em] sm:text-3xl">“I like the moment a drawing becomes motion — when a system stops being a diagram and starts working for people.”</p>
            <p className="self-end text-sm leading-7 text-slate-500">That means keeping the operator in view, making faults legible, and staying calm when the commissioning plan meets the production floor.</p>
          </Reveal>
        </section>

        <section id="work" className="scroll-mt-24 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
          <div className="mx-auto max-w-[1240px] px-5 py-28 sm:px-8 lg:px-10 lg:py-36">
            <Reveal><SectionHeading dark kicker="Selected experience" title={<>The proof is<br /><span className="text-orange-300">in the handover.</span></>} body="Roles that moved between design office, control cabinet, site floor, and the software layer. Always with a working system as the finish line." /></Reveal>
            <div className="mt-20">
              {experience.map((item, index) => (
                <Reveal key={item.company + item.year} delay={(index % 3) + 1}>
                  <article className="group grid border-t border-[hsl(var(--primary-foreground) / .16)] py-8 md:grid-cols-[150px_1fr_1.15fr] md:gap-10 lg:py-10" data-testid={`experience-${index}`}>
                    <div className="font-mono-ui text-[11px] uppercase tracking-[.15em] text-orange-300">{item.year}</div>
                    <div className="mt-4 md:mt-0">
                      <h3 className="font-display text-3xl tracking-[-.04em] transition-colors group-hover:text-orange-300">{item.role}</h3>
                      <p className="mt-2 text-sm font-semibold text-slate-300">{item.company}</p>
                    </div>
                    <p className="mt-5 max-w-xl text-[15px] leading-7 text-slate-300 md:mt-0">{item.description}</p>
                  </article>
                </Reveal>
              ))}
              <div className="border-t border-[hsl(var(--primary-foreground) / .16)] pt-7">
                <button onClick={downloadCv} className="group flex items-center gap-3 font-mono-ui text-[11px] font-bold uppercase tracking-[.16em] text-orange-300" data-testid="button-download-cv-experience">
                  Download the full CV <ArrowRight size={16} className="transition-transform group-hover:translate-x-2" />
                </button>
              </div>
            </div>
          </div>
        </section>

        <section id="systems-delivered" className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-28 sm:px-8 lg:px-10 lg:py-36">
          <Reveal>
            <SectionHeading
              kicker="Systems delivered"
              title={<>Three machines,<br /><span className="text-slate-400">built and commissioned.</span></>}
              body="Real automated and semi-automated parking systems, with the mechanism behind each one and the part of it he was responsible for."
            />
          </Reveal>
          <div className="mt-16 space-y-16">
            {systemsDelivered.map((system, index) => {
              const Diagram = system.Diagram;
              return (
                <Reveal key={system.id} delay={(index % 3) + 1}>
                  <article className="grid gap-8 border border-[hsl(var(--border))] bg-[hsl(var(--card) / .65)] p-6 sm:p-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12" data-testid={`system-${system.id}`}>
                    <div>
                      <p className="font-mono-ui text-[10px] uppercase tracking-[.16em] text-[hsl(var(--accent-foreground))]">{system.kind}</p>
                      <h3 className="mt-3 font-display text-4xl tracking-[-.04em]">{system.name}</h3>
                      <p className="mt-4 max-w-md text-[15px] leading-7 text-slate-600">{system.summary}</p>

                      <ul className="mt-6 space-y-2 border-t border-[hsl(var(--border))] pt-5">
                        {system.specs.map((spec) => (
                          <li key={spec} className="flex gap-3 text-sm leading-6 text-slate-500">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[hsl(var(--accent))]" />
                            {spec}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6 border-t border-[hsl(var(--border))] pt-5">
                        <p className="font-mono-ui text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">His role</p>
                        <p className="mt-2 text-sm leading-7 text-slate-600">{system.role}</p>
                      </div>

                      <a
                        href={system.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 inline-flex items-center gap-2 font-mono-ui text-[11px] font-bold uppercase tracking-[.14em] text-[hsl(var(--accent-foreground))] underline underline-offset-4"
                        data-testid={`link-${system.id}`}
                      >
                        Official product page <ArrowUpRight size={14} />
                      </a>
                    </div>
                    <div className="flex flex-col gap-5">
                      <figure className="m-0 overflow-hidden border border-[hsl(var(--border))] bg-[hsl(var(--background))]">
                        <img
                          src={system.photo.replace('{BASE}', import.meta.env.BASE_URL)}
                          alt={system.photoAlt}
                          loading="lazy"
                          decoding="async"
                          className="block h-auto w-full"
                          data-testid={`photo-${system.id}`}
                        />
                        <figcaption className="border-t border-[hsl(var(--border))] px-4 py-2 font-mono-ui text-[10px] uppercase tracking-[.12em] text-slate-500">
                          Manufacturer render · used with permission
                        </figcaption>
                      </figure>
                      <div className="flex items-center border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-4 sm:p-6">
                        <Diagram />
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        <section id="toolkit" className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-28 sm:px-8 lg:px-10 lg:py-36">
          <Reveal><SectionHeading kicker="The working toolkit" title={<>Specific tools.<br /><span className="text-slate-400">Practical outcomes.</span></>} body="A broad stack is only useful when it makes a machine safer, easier to diagnose, or quicker to commission." /></Reveal>
          <div className="mt-16 grid gap-4 sm:grid-cols-2">
            {capabilities.map((item, index) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.number} delay={(index % 3) + 1}>
                  <article className="capability-card h-full border border-[hsl(var(--border))] bg-[hsl(var(--card) / .65)] p-6 sm:p-8" data-testid={`capability-${item.number}`}>
                    <div className="flex items-start justify-between">
                      <Icon size={28} strokeWidth={1.5} className="text-[hsl(var(--accent-foreground))]" />
                      <span className="font-mono-ui text-[10px] text-slate-400">{item.number}</span>
                    </div>
                    <h3 className="mt-14 font-display text-3xl tracking-[-.04em]">{item.title}</h3>
                    <p className="mt-2 text-lg font-semibold text-[hsl(var(--accent-foreground))]">{item.outcome}</p>
                    <p className="mt-4 max-w-md text-sm leading-7 text-slate-600">{item.body}</p>
                    <div className="mt-7 flex flex-wrap gap-2">
                      {item.tags.map((tag) => <span key={tag} className="border border-[hsl(var(--border))] px-2.5 py-1.5 font-mono-ui text-[9px] uppercase tracking-[.1em] text-slate-500">{tag}</span>)}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
          <Reveal className="mt-20" delay={1}>
            <div className="border-y border-[hsl(var(--border))] py-8">
              <p className="mb-6 font-mono-ui text-[10px] uppercase tracking-[.16em] text-slate-500">Also in the toolbox</p>
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {toolGroups.map((group) => (
                  <div key={group.label}>
                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold"><span className="h-1.5 w-1.5 bg-[hsl(var(--accent))]" />{group.label}</h3>
                    <ul className="space-y-2 text-sm text-slate-500">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        <section id="profile" className="border-y border-[hsl(var(--border))] bg-[hsl(var(--secondary))] scroll-mt-24">
          <div className="mx-auto max-w-[1240px] px-5 py-28 sm:px-8 lg:px-10 lg:py-36">
            <Reveal>
              <SectionHeading
                kicker="Two views of the work"
                title={<>Professional range.<br /><span className="text-slate-400">Personal signal.</span></>}
                body="A quick visual read of the capabilities and working qualities Muhammad brings to a project. The scale is a reference map, not a substitute for context."
              />
            </Reveal>
            <div className="mt-16 grid gap-5 lg:grid-cols-2">
              <Reveal delay={1}>
                <article className="border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-5 sm:p-8" data-testid="radar-professional">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono-ui text-[10px] uppercase tracking-[.16em] text-[hsl(var(--accent-foreground))]">Professional persona</p>
                      <h3 className="mt-3 font-display text-3xl tracking-[-.04em]">Industrial automation & controls</h3>
                    </div>
                    <span className="font-mono-ui text-[10px] text-slate-400">01</span>
                  </div>
                  <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">The shape comes from work across PLC programming, SCADA/HMI, networks, motion, robotics, safety, electrical design, process control, instrumentation, and data systems.</p>
                  <div className="mt-5">
                    <RadarChart data={professionalRadar} color="hsl(31 88% 52%)" fill="hsla(31, 88%, 52%, .16)" label="Professional automation and controls skill radar chart" />
                  </div>
                </article>
              </Reveal>
              <Reveal delay={2}>
                <article className="border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-5 sm:p-8" data-testid="radar-personal">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono-ui text-[10px] uppercase tracking-[.16em] text-[hsl(var(--accent-foreground))]">Personal persona</p>
                      <h3 className="mt-3 font-display text-3xl tracking-[-.04em]">How the work gets done</h3>
                    </div>
                    <span className="font-mono-ui text-[10px] text-slate-400">02</span>
                  </div>
                  <p className="mt-4 max-w-md text-sm leading-6 text-slate-500">Clear communication, dependable teamwork, leadership on site, technical depth, practical creativity, and enough time discipline to get a system safely over the line.</p>
                  <div className="mt-5">
                    <RadarChart data={personalRadar} color="hsl(199 72% 46%)" fill="hsla(199, 72%, 46%, .15)" label="Personal working style radar chart" />
                  </div>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="border-y border-[hsl(var(--border))] bg-[hsl(var(--secondary))]">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:px-10 lg:py-32">
            <Reveal><SectionHeading kicker="One project, many layers" title={<>A parking system<br />is never <span className="text-[hsl(var(--accent-foreground))]">just a PLC.</span></>} /></Reveal>
            <Reveal delay={1}>
              <div className="relative min-h-[360px] border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-5 sm:p-8">
                <div className="flex justify-between font-mono-ui text-[10px] uppercase tracking-[.15em] text-slate-400"><span>Parkolay / system map</span><span>field → operator</span></div>
                <div className="relative mt-12 flex min-h-[235px] items-center justify-between gap-2 sm:gap-5">
                  <div className="space-y-16">
                    <span className="flex items-center gap-2 text-xs font-semibold"><ScanLine size={18} className="text-[hsl(var(--accent-foreground))]" /> SICK / LiDAR</span>
                    <span className="flex items-center gap-2 text-xs font-semibold"><Cable size={18} className="text-[hsl(var(--accent-foreground))]" /> Field devices</span>
                  </div>
                  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 500 240" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M10 52 C120 52, 135 120, 225 120 S340 52, 490 52" className="route-dash" stroke="hsl(31,88%,52%)" strokeWidth="1.5" fill="none" />
                    <path d="M10 184 C120 184, 135 120, 225 120 S340 184, 490 184" className="route-dash" stroke="hsl(210,32%,19%)" strokeWidth="1.5" fill="none" />
                    <circle cx="225" cy="120" r="10" fill="hsl(31,88%,52%)" />
                  </svg>
                  <div className="relative z-10 flex h-28 w-28 flex-col items-center justify-center border-2 border-[hsl(var(--accent))] bg-[hsl(var(--primary))] text-center text-[hsl(var(--primary-foreground))] sm:h-36 sm:w-36">
                    <Cpu size={25} className="mb-2 text-orange-300" />
                    <span className="font-mono-ui text-[9px] uppercase tracking-[.12em]">S7-1200 /<br />TIA Portal</span>
                  </div>
                  <div className="space-y-16 text-right">
                    <span className="flex items-center gap-2 text-xs font-semibold">Motion <Bot size={18} className="text-[hsl(var(--accent-foreground))]" /></span>
                    <span className="flex items-center gap-2 text-xs font-semibold">SCADA <PanelTop size={18} className="text-[hsl(var(--accent-foreground))]" /></span>
                  </div>
                </div>
                <p className="mt-6 max-w-md text-sm leading-6 text-slate-500">Safety controllers, optical transceivers, payment and vehicle-guidance subsystems, drives, and the operator interface have to agree on one moving reality.</p>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-[1240px] scroll-mt-24 px-5 py-28 sm:px-8 lg:px-10 lg:py-36">
          <div className="grid gap-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-24">
            <Reveal>
               <Label>Professional + personal</Label>
              <div className="relative max-w-md">
                <div className="absolute -left-4 -top-4 h-24 w-24 border-l border-t border-[hsl(var(--accent))]" />
                <h2 className="relative font-display text-5xl leading-[.94] tracking-[-.055em] sm:text-7xl">Calm in the fault.<br /><span className="text-slate-400">Curious after.</span></h2>
              </div>
              <div className="mt-14 flex flex-wrap gap-2">
                {['English', 'Turkish', 'Portuguese'].map((language) => <span key={language} className="flex items-center gap-2 border border-[hsl(var(--border))] px-3 py-2 text-xs font-semibold"><Globe2 size={14} className="text-[hsl(var(--accent-foreground))]" /> {language}</span>)}
              </div>
            </Reveal>
            <Reveal delay={1}>
              <div className="space-y-8 text-lg leading-8 text-slate-600">
                 <p><span className="font-mono-ui text-[10px] font-bold uppercase tracking-[.16em] text-[hsl(var(--accent-foreground))]">Professional persona</span><br />There is a particular kind of attention the production floor teaches you. A neat diagram is a beginning; the real test is a sensor in dust, an operator at 02:00, a drive that needs to stop now, or a site team that needs the fault to be obvious.</p>
                 <p><span className="font-mono-ui text-[10px] font-bold uppercase tracking-[.16em] text-[hsl(var(--accent-foreground))]">Personal persona</span><br />Muhammad is thoughtful, calm under pressure, and curious after the fault is fixed. He works comfortably between electrical schematics, PLCs, motion systems, industrial networks, and software—and enjoys the human problem of making complex systems easier to understand.</p>
                <div className="border-l-2 border-[hsl(var(--accent))] py-2 pl-6 font-display text-2xl leading-tight tracking-[-.03em] text-[hsl(var(--foreground))]">The system should be robust in the cabinet and readable from the operator’s chair.</div>
              </div>
            </Reveal>
          </div>
          <Reveal className="mt-24 grid gap-10 border-t border-[hsl(var(--border))] pt-10 md:grid-cols-2" delay={1}>
            <div>
              <Label>Education</Label>
              <div className="space-y-6">
                <div className="flex gap-5"><span className="font-mono-ui text-[10px] text-slate-400">2018—22</span><div><h3 className="font-semibold">MSc Electrical Engineering</h3><p className="mt-1 text-sm text-slate-500">Kocaeli University</p></div></div>
                <div className="flex gap-5"><span className="font-mono-ui text-[10px] text-slate-400">2019—20</span><div><h3 className="font-semibold">Erasmus exchange</h3><p className="mt-1 text-sm text-slate-500">University of Coimbra</p></div></div>
                <div className="flex gap-5"><span className="font-mono-ui text-[10px] text-slate-400">2011—16</span><div><h3 className="font-semibold">BE Electrical Engineering</h3><p className="mt-1 text-sm text-slate-500">Bahria University</p></div></div>
              </div>
            </div>
            <div>
              <Label>Published work</Label>
              <div className="space-y-5">
                <div className="flex gap-5"><FileText size={18} className="mt-1 shrink-0 text-[hsl(var(--accent-foreground))]" /><p className="text-sm leading-6">Efficient Fault Detection Technique in Power System by Machine Learning using Fault Indicator Patterns <span className="block font-mono-ui text-[10px] uppercase tracking-[.1em] text-slate-400">ICOMNAS · 2021</span></p></div>
                <div className="flex gap-5"><FileText size={18} className="mt-1 shrink-0 text-[hsl(var(--accent-foreground))]" /><p className="text-sm leading-6">Efficient Jamming of Electromagnetic Spectrum of Frequency Modulation Technique <span className="block font-mono-ui text-[10px] uppercase tracking-[.1em] text-slate-400">2018</span></p></div>
              </div>
            </div>
          </Reveal>
        </section>

        <section id="timeline" className="scroll-mt-24 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
          <div className="mx-auto max-w-[1240px] px-5 py-28 sm:px-8 lg:px-10 lg:py-36">
                 <div data-testid="timeline">
                   <div className="flex flex-wrap items-end justify-between gap-5">
                     <div>
                       <p className="font-mono-ui text-[10px] uppercase tracking-[.16em] text-orange-300">The full record</p>
                       <h3 className="mt-3 font-display text-4xl leading-none tracking-[-.05em] sm:text-5xl">Every role, research post, and degree.</h3>
                     </div>
                     <p className="max-w-xs text-sm leading-6 text-slate-400">One continuous line from electrical foundations to international commissioning and industrial software.</p>
                   </div>
                   <div className="mt-10">
                     {fullTimeline.map((item) => (
                       <article key={`${item.year}-${item.title}`} className="group grid gap-4 border-t border-[hsl(var(--primary-foreground) / .16)] py-7 sm:grid-cols-[90px_1fr_190px] sm:items-start sm:gap-6" data-testid={`timeline-${item.year}-${item.kind.toLowerCase()}`}>
                         <span className="font-display text-3xl tracking-[-.04em] text-orange-300">{item.year}</span>
                         <div>
                           <div className="flex flex-wrap items-center gap-3">
                             <span className="border border-[hsl(var(--primary-foreground) / .25)] px-2 py-1 font-mono-ui text-[9px] uppercase tracking-[.12em] text-slate-300">{item.kind}</span>
                             <h4 className="font-display text-2xl tracking-[-.03em] transition-colors group-hover:text-orange-300">{item.title}</h4>
                           </div>
                           <p className="mt-2 text-sm text-slate-400">{item.place}</p>
                         </div>
                         <span className="font-mono-ui text-[10px] uppercase leading-5 tracking-[.1em] text-slate-400 sm:pt-2 sm:text-right">{item.date}</span>
                       </article>
                     ))}
                   </div>
                 </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-24 bg-[hsl(var(--accent))]">
          <div className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8 lg:px-10 lg:py-32">
            <Reveal>
              <div className="grid items-end gap-12 lg:grid-cols-[1.2fr_.8fr]">
                <div>
                  <Label>Next system</Label>
                  <h2 className="max-w-3xl font-display text-6xl leading-[.87] tracking-[-.07em] text-[hsl(var(--accent-foreground))] sm:text-8xl">Have a machine<br />that needs to work?</h2>
                </div>
                <div>
                  <p className="text-lg leading-8 text-[hsl(var(--accent-foreground) / .78)]">Open to automation and controls engineering, commissioning and site engineering, and PLC/SCADA roles. For a difficult system, or a thoughtful conversation about one, start here.</p>
                  <a href="mailto:suleman.0101@gmail.com?subject=Automation%20%26%20Controls%20role" className="mt-8 inline-flex items-center gap-3 border-2 border-[hsl(var(--accent-foreground))] px-5 py-3.5 text-sm font-bold text-[hsl(var(--accent-foreground))] transition-colors hover:bg-[hsl(var(--accent-foreground))] hover:text-[hsl(var(--accent))]" data-testid="link-email">
                    <Mail size={16} /> suleman.0101@gmail.com
                  </a>
                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-mono-ui text-[11px] font-bold uppercase tracking-[.14em] text-[hsl(var(--accent-foreground))]">
                    <a href="https://www.linkedin.com/in/Suleman0101" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4" data-testid="link-linkedin">LinkedIn</a>
                    <a href="https://github.com/suleman-khetran" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4" data-testid="link-github">GitHub</a>
                    <a href="https://orcid.org/0000-0002-5983-3555" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4" data-testid="link-orcid">ORCID</a>
                    <button onClick={copyEmail} className="underline underline-offset-4" data-testid="button-copy-email">{copied ? 'Email copied' : 'Copy email'}</button>
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal className="mt-20 flex flex-col justify-between gap-6 border-t border-[hsl(var(--accent-foreground) / .25)] pt-6 text-[hsl(var(--accent-foreground))] sm:flex-row sm:items-center" delay={1}>
              <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono-ui text-[10px] uppercase tracking-[.14em]"><span>Istanbul, Türkiye</span><span>English / Turkish / Portuguese</span></div>
              <div className="flex gap-5">
                <button onClick={downloadCv} className="flex items-center gap-2 text-xs font-bold underline underline-offset-4" data-testid="button-download-cv-footer"><Download size={14} /> CV</button>
                <button onClick={() => scrollToSection('top')} className="flex items-center gap-2 text-xs font-bold underline underline-offset-4" data-testid="button-back-top"><ArrowDown size={14} className="rotate-180" /> Back to top</button>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <footer className="bg-[hsl(var(--primary))] px-5 py-5 text-[hsl(var(--primary-foreground))] sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 font-mono-ui text-[10px] uppercase tracking-[.12em] text-slate-400">
          <span>MSK / Controls in the real world</span>
          <span>© {new Date().getFullYear()} Muhammad Suleman Khetran</span>
        </div>
      </footer>
    </div>
  );
}

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;