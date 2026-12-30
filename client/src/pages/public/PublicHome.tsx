import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Activity,
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Droplets,
  FileCheck2,
  HeartPulse,
  Pause,
  Play,
  Search,
  ShieldCheck,
  Snowflake,
  Stethoscope,
  Sun,
  Thermometer,
  Truck,
  Wind,
} from 'lucide-react';
import type { PublicMedicineItem } from '../../../../shared/types';
import { formatDateTime, formatINR } from '../../lib/format';
import { apiFetch } from '../../lib/api';
import { InteractiveHealthHub } from '../../components/HealthcareAnimations';
import { PublicShell } from './PublicShell';
import { StoreHeroVariants } from './StoreHeroVariants';

function getCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes('fever') || c.includes('pain')) return Thermometer;
  if (c.includes('cardiac') || c.includes('bp')) return HeartPulse;
  if (c.includes('vitamin') || c.includes('supplement')) return Sun;
  if (c.includes('allergy') || c.includes('cold')) return Wind;
  if (c.includes('gastric') || c.includes('digestive')) return Droplets;
  if (c.includes('diabetes')) return Activity;
  return ClipboardList;
}

const REEL_SCENES = [
  {
    title: 'Modern Hygienic Dispensing Counter',
    subtitle: 'Temperature-controlled shelves, barcode-verified batches, and zero-error prescription handling.',
    badge: '01 • STORE TOUR',
    image: '/images/pharmacy-interior.jpg',
  },
  {
    title: 'One-on-One Registered Pharmacist Care',
    subtitle: 'Clear dosage counseling, drug interaction checks, and chronic care guidance for your family.',
    badge: '02 • PHARMACIST CARE',
    image: '/images/pharmacist-care.jpg',
  },
  {
    title: '100% Genuine & Batch-Verified Medicines',
    subtitle: 'Direct sourcing from authorized distributors with real-time online stock visibility.',
    badge: '03 • QUALITY PROMISE',
    image: '/images/hero-capsule.jpg',
  },
];

const HEALTH_GUIDES = [
  {
    tag: 'Immunity & Seasonal Care',
    title: 'Managing Seasonal Allergies Safely Without Drowsiness',
    desc: 'Learn how non-sedating antihistamines, saline nasal sprays, and proper hydration help keep seasonal flare-ups under control.',
    readTime: '3 min read',
  },
  {
    tag: 'Medication Safety',
    title: 'Why Completing Your Prescribed Antibiotic Course Matters',
    desc: 'Stopping antibiotics early can trigger resistance. Always follow your doctor’s full schedule and check timing with our pharmacist.',
    readTime: '4 min read',
  },
  {
    tag: 'Chronic Care',
    title: 'Daily Blood Pressure & Sugar Monitoring Best Practices',
    desc: 'Consistent morning readings, proper cuff placement, and timely monthly refills keep hypertension and diabetes well managed.',
    readTime: '3 min read',
  },
];

const TESTIMONIALS = [
  {
    name: 'Anjali Deshmukh',
    role: 'Regular Customer',
    quote: 'I always check medicine availability online before walking in. Everything is genuine, well-stocked, and the pharmacist explains dosages patiently.',
  },
  {
    name: 'Rajiv Malhotra',
    role: 'Chronic Care Patient',
    quote: 'Their monthly diabetes and BP refill reminders save me so much hassle. Same-day doorstep delivery has been a blessing for my parents.',
  },
  {
    name: 'Dr. Kavita Joshi',
    role: 'Neighborhood Physician',
    quote: 'A clean, ethical pharmacy that strictly verifies Schedule H prescriptions and maintains proper cold-chain storage for sensitive medicines.',
  },
];

type SectionKey = 'reel' | 'categories' | 'medicines' | 'healthHub' | 'trust' | 'services' | 'guides' | 'pharmacist';

const STORE_CONFIG: Record<
  string,
  {
    marqueeBg: string;
    accentBtn: string;
    cardAccent: string;
    order: SectionKey[];
  }
> = {
  'standard-pharmacy': {
    marqueeBg: 'bg-emerald-600 border-emerald-100',
    accentBtn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    cardAccent: 'hover:border-emerald-200',
    order: ['reel', 'categories', 'medicines', 'healthHub', 'trust', 'services', 'guides', 'pharmacist'],
  },
  'nizamgarh-care': {
    marqueeBg: 'bg-amber-600 border-amber-200',
    accentBtn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    cardAccent: 'hover:border-amber-300 bg-amber-50/20',
    order: ['services', 'medicines', 'reel', 'categories', 'pharmacist'],
  },
  'metroplus-chemists': {
    marqueeBg: 'bg-cyan-600 border-cyan-200',
    accentBtn: 'bg-cyan-600 hover:bg-cyan-700 text-white',
    cardAccent: 'hover:border-cyan-300',
    order: ['medicines', 'categories', 'healthHub', 'reel', 'guides', 'pharmacist'],
  },
  'aarogya-wellness': {
    marqueeBg: 'bg-emerald-700 border-lime-200',
    accentBtn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    cardAccent: 'hover:border-lime-300 bg-lime-50/20',
    order: ['healthHub', 'guides', 'medicines', 'trust', 'pharmacist'],
  },
  'greencross-medimart': {
    marqueeBg: 'bg-rose-700 border-rose-200',
    accentBtn: 'bg-slate-900 hover:bg-slate-800 text-white',
    cardAccent: 'hover:border-rose-300',
    order: ['medicines', 'trust', 'services', 'categories', 'pharmacist'],
  },
};

export const PublicHome: React.FC<{ defaultSlug?: string; basePath?: string }> = ({ defaultSlug, basePath }) => {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || defaultSlug || 'standard-pharmacy';
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [medicines, setMedicines] = useState<PublicMedicineItem[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState('');
  const [activeScene, setActiveScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [quickMed, setQuickMed] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickSent, setQuickSent] = useState(false);

  useEffect(() => {
    if (!slug) return;
    apiFetch<any>(`/public/${slug}/medicines`)
      .then((json) => {
        if (json) {
          setMedicines(json.items || []);
          setLastSyncedAt(json.lastSyncedAt || '');
        }
      })
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveScene((prev) => (prev + 1) % REEL_SCENES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const base = basePath !== undefined ? basePath : `/store/${slug}`;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`${base}/products${search ? `?search=${encodeURIComponent(search)}` : ''}`);
  };

  return (
    <PublicShell defaultSlug={defaultSlug} basePath={basePath}>
      {({ profile, categories }) => {
        const infoUrl = `${window.location.origin}${base}/info`;
        const currentScene = REEL_SCENES[activeScene];
        const cfg = STORE_CONFIG[profile.slug] || STORE_CONFIG['standard-pharmacy'];

        const sections: Record<SectionKey, React.ReactNode> = {
          reel: (
            <section key="reel" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
              <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 shadow-xl">
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  <div className="relative h-72 sm:h-96 lg:col-span-7 overflow-hidden">
                    <img
                      key={currentScene.image}
                      src={currentScene.image}
                      alt={currentScene.title}
                      className="h-full w-full object-cover animate-ken-burns transition-opacity duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
                        <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                        Virtual Store Tour
                      </span>
                    </div>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      aria-label={isPlaying ? 'Pause showcase' : 'Play showcase'}
                      className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white transition"
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                    </button>
                    <div className="absolute bottom-4 left-4 right-16 text-white">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                        {currentScene.badge}
                      </div>
                      <h3 className="font-display mt-1 text-xl sm:text-2xl font-bold">{currentScene.title}</h3>
                      <p className="mt-1 text-xs text-slate-200 line-clamp-2">{currentScene.subtitle}</p>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between bg-slate-900 p-6 sm:p-8 text-white lg:col-span-5">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                        Inside {profile.name}
                      </span>
                      <h2 className="font-display mt-2 text-2xl font-extrabold">
                        Experience Modern, Transparent Pharmacy Care
                      </h2>
                      <div className="mt-6 space-y-3">
                        {REEL_SCENES.map((scene, idx) => (
                          <button
                            key={scene.badge}
                            onClick={() => {
                              setActiveScene(idx);
                              setIsPlaying(false);
                            }}
                            className={`w-full rounded-2xl border p-3.5 text-left transition ${
                              activeScene === idx
                                ? 'border-emerald-500 bg-emerald-500/15'
                                : 'border-slate-800 bg-slate-800/50 hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-bold">
                              <span className={activeScene === idx ? 'text-emerald-300' : 'text-slate-300'}>
                                {scene.title}
                              </span>
                              <span className="text-[10px] text-slate-400">0{idx + 1}</span>
                            </div>
                            {activeScene === idx && isPlaying && (
                              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-700">
                                <div className="h-full bg-emerald-400 animate-progress-fill" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                      <Link to={`${base}/about`} className="text-xs font-bold text-emerald-400 hover:text-emerald-300">
                        Read Our Quality Standards →
                      </Link>
                      <Link to={`${base}/contact`} className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500">
                        Visit Store
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ),

          categories: (
            <section key="categories" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-slate-900">Browse by Category</h2>
                <Link to={`${base}/products`} className="text-xs font-bold text-emerald-700 hover:underline">
                  All Products →
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {categories.map((c) => (
                  <Link
                    key={c.category}
                    to={`${base}/products?category=${encodeURIComponent(c.category)}`}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/50 transition"
                  >
                    {c.category} ({c.count})
                  </Link>
                ))}
              </div>
            </section>
          ),

          medicines: (
            <section key="medicines" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Popular Medicines &amp; Wellness
                  </h2>
                  <p className="text-xs text-slate-500">
                    Real-time store stock availability • Synced {formatDateTime(lastSyncedAt || profile.lastSyncedAt)}
                  </p>
                </div>
                <Link
                  to={`${base}/products`}
                  className={`inline-flex items-center gap-1 rounded-xl px-4 py-2 text-xs font-bold transition ${cfg.accentBtn}`}
                >
                  View Full Catalogue ({medicines.length}) <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {medicines.slice(0, 6).map((m) => {
                  const CatIcon = getCategoryIcon(m.category);
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:-translate-y-1 hover:shadow-md transition duration-300 ${cfg.cardAccent}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                            <CatIcon className="h-3.5 w-3.5 text-emerald-600" />
                            {m.category}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              m.stockStatus === 'In Stock'
                                ? 'bg-emerald-50 text-emerald-700'
                                : m.stockStatus === 'Low Stock'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {m.stockStatus}
                            {m.availableQty !== undefined ? ` (${m.availableQty})` : ''}
                          </span>
                        </div>
                        <h3 className="mt-3 text-base font-bold text-slate-900">{m.name}</h3>
                        <p className="text-xs font-medium text-emerald-700">
                          {m.genericName} • {m.brand}
                        </p>
                        <p className="mt-1.5 text-xs text-slate-500 line-clamp-2">{m.composition}</p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <div className="text-sm font-bold text-slate-900">
                          {m.mrp ? `MRP ${formatINR(m.mrp)}` : 'Check at store'}
                        </div>
                        {m.prescriptionRequired ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                            <ClipboardList className="h-3 w-3" /> Rx Required
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                            <BadgeCheck className="h-3 w-3" /> OTC Available
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ),

          healthHub: (
            <section key="healthHub" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
              <InteractiveHealthHub storeName={profile.name} whatsapp={profile.whatsapp} />
            </section>
          ),

          trust: (
            <section
              key="trust"
              className="border-y border-slate-100 bg-gradient-to-br from-emerald-50/60 via-white to-teal-50/40 py-10"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
                <div className="relative overflow-hidden rounded-3xl border border-emerald-100 shadow-lg">
                  <img
                    src="/images/pharmacy-interior.jpg"
                    alt="Clean Pharmacy Shelves"
                    className="h-80 w-full object-cover animate-ken-burns"
                  />
                  <div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 px-4 py-2.5 shadow-md backdrop-blur-xs">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                      <Snowflake className="h-4 w-4 text-teal-600" />
                      2°C–8°C Cold-Chain Monitored Storage
                    </div>
                  </div>
                </div>

                <div>
                  <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                    Why Choose {profile.name}
                  </span>
                  <h2 className="font-display mt-3 text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Accuracy, Transparency &amp; Care in Every Prescription
                  </h2>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    We combine trusted neighborhood pharmacist guidance with modern batch-level inventory verification so
                    your family receives authentic, unexpired medicines every single time.
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                      <div className="text-2xl font-extrabold text-emerald-600">10,000+</div>
                      <div className="mt-0.5 text-xs font-medium text-slate-600">Prescriptions Fulfilled</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                      <div className="text-2xl font-extrabold text-teal-600">100%</div>
                      <div className="mt-0.5 text-xs font-medium text-slate-600">Batch &amp; Expiry Checked</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                      <div className="text-2xl font-extrabold text-emerald-600">30 Min</div>
                      <div className="mt-0.5 text-xs font-medium text-slate-600">Local Express Delivery</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                      <div className="text-2xl font-extrabold text-amber-500">4.9 ★</div>
                      <div className="mt-0.5 text-xs font-medium text-slate-600">Community Rating</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          ),

          services: (
            <section key="services" className="bg-slate-50 py-10">
              <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <h2 className="font-display text-2xl font-bold text-slate-900">Our Pharmacy Services</h2>
                  <Link to={`${base}/services`} className="text-xs font-bold text-emerald-700 hover:underline">
                    Explore All Services →
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:-translate-y-1 transition">
                    <FileCheck2 className="h-7 w-7 text-emerald-600" />
                    <h3 className="mt-3 text-base font-bold text-slate-900">Prescription Dispensing</h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      Accurate dispensing supervised by our registered pharmacist with clear dosage labeling.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:-translate-y-1 transition">
                    <Truck className="h-7 w-7 text-teal-600" />
                    <h3 className="mt-3 text-base font-bold text-slate-900">Local Doorstep Delivery</h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      Same-day delivery for local orders, senior citizens, and monthly chronic care refills.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:-translate-y-1 transition">
                    <Stethoscope className="h-7 w-7 text-emerald-600" />
                    <h3 className="mt-3 text-base font-bold text-slate-900">Pharmacist Consultation</h3>
                    <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                      Direct advice on medication timing, interactions, and wellness supplements.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          ),

          guides: (
            <section key="guides" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
              <div className="text-center max-w-2xl mx-auto mb-8">
                <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                  <BookOpen className="h-3.5 w-3.5" /> Health &amp; Wellness Guides
                </span>
                <h2 className="font-display mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Helpful Medication Tips from Our Pharmacist
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {HEALTH_GUIDES.map((g) => (
                  <div
                    key={g.title}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-emerald-200 hover:shadow-md transition"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span className="text-emerald-700">{g.tag}</span>
                        <span className="text-slate-400">{g.readTime}</span>
                      </div>
                      <h3 className="font-display mt-2.5 text-base font-bold text-slate-900">{g.title}</h3>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">{g.desc}</p>
                    </div>
                    <Link to={`${base}/contact`} className="mt-4 text-xs font-bold text-emerald-700 hover:underline">
                      Ask Our Pharmacist →
                    </Link>
                  </div>
                ))}
              </div>

              <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
                {TESTIMONIALS.map((t) => (
                  <div key={t.name} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                          {t.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">{t.name}</div>
                          <div className="text-[11px] text-slate-500">{t.role}</div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        <BadgeCheck className="h-3 w-3" /> Verified
                      </span>
                    </div>
                    <p className="mt-3.5 text-xs text-slate-700 italic leading-relaxed">"{t.quote}"</p>
                  </div>
                ))}
              </div>
            </section>
          ),

          pharmacist: (
            <section key="pharmacist" className="border-t border-slate-100 bg-slate-50/60 py-10">
              <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-3">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
                  <div className="flex flex-col sm:flex-row items-start gap-5">
                    <img
                      src="/images/pharmacist-care.jpg"
                      alt={profile.pharmacistName}
                      className="h-28 w-28 rounded-2xl object-cover shadow-sm shrink-0"
                    />
                    <div className="flex-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                        <Award className="h-3 w-3" /> Registered Pharmacist
                      </span>
                      <h3 className="font-display mt-1.5 text-xl font-bold text-slate-900">
                        {profile.pharmacistName}
                      </h3>
                      <p className="text-xs font-semibold text-slate-600">
                        Reg. No: {profile.pharmacistRegNo} • {profile.pharmacistQualification}
                      </p>
                      <p className="mt-2.5 text-sm text-slate-600">{profile.pharmacistBio}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                    <Link
                      to={`${base}/about`}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      About Our Pharmacy
                    </Link>
                    <Link to={`${base}/contact`} className={`rounded-xl px-4 py-2 text-xs font-semibold ${cfg.accentBtn}`}>
                      Contact &amp; Directions
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-between rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-xs">
                  <div>
                    <div className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
                      <ShieldCheck className="h-3.5 w-3.5" /> Scan Store Info QR
                    </div>
                    <h3 className="font-display mt-2 text-lg font-bold text-slate-900">
                      Verify Licence &amp; Pharmacist
                    </h3>
                  </div>
                  <div className="my-4 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
                    <QRCodeSVG value={infoUrl} size={130} />
                  </div>
                  <Link to={`${base}/info`} className={`w-full rounded-xl px-4 py-2.5 text-xs font-semibold ${cfg.accentBtn}`}>
                    Open Licence &amp; QR Poster
                  </Link>
                </div>
              </div>
            </section>
          ),
        };

        return (
          <div>
            {/* 1. Distinct Store Hero Design per Demo Profile */}
            {profile.slug !== 'standard-pharmacy' ? (
              <StoreHeroVariants
                profile={profile}
                base={base}
                search={search}
                setSearch={setSearch}
                onSearch={handleSearch}
              />
            ) : (
              <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-emerald-950 to-teal-950 pt-10 pb-14 text-white">
                <div className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-teal-400/15 blur-3xl" />
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.06]"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                  }}
                />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
                  <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-7 text-center lg:text-left">
                      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300 backdrop-blur-md">
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                        {profile.name} • Live Connected Pharmacy
                      </div>

                      <h1 className="font-display mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px] leading-[1.1]">
                        Healthcare You Can{' '}
                        <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 bg-clip-text text-transparent">
                          Verify Live
                        </span>{' '}
                        Before You Step In.
                      </h1>

                      <p className="mx-auto lg:mx-0 mt-4 max-w-xl text-sm sm:text-base text-slate-300 leading-relaxed">
                        {profile.about}
                      </p>

                      <form
                        onSubmit={handleSearch}
                        className="mx-auto lg:mx-0 mt-7 flex w-full max-w-xl items-center rounded-2xl border border-white/15 bg-white/10 p-1.5 shadow-2xl backdrop-blur-md focus-within:border-emerald-400/60 focus-within:bg-white/15 transition"
                      >
                        <Search className="ml-3.5 h-4 w-4 text-emerald-300 shrink-0" />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search any medicine, salt, or brand (e.g., Dolo 650, Pan-D)..."
                          className="w-full bg-transparent px-3 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-300/70 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="shrink-0 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:from-emerald-300 hover:to-teal-300 transition shadow-lg shadow-emerald-500/20"
                        >
                          Check Stock →
                        </button>
                      </form>

                      <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-2 text-[11px]">
                        <span className="text-slate-400 font-medium">Popular:</span>
                        {['Fever & Pain', 'Vitamins & Supplements', 'Diabetes Care', 'Cardiac & BP'].map((cat) => (
                          <Link
                            key={cat}
                            to={`${base}/products?category=${encodeURIComponent(cat)}`}
                            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-semibold text-slate-200 hover:border-emerald-400/50 hover:bg-emerald-500/20 transition"
                          >
                            {cat}
                          </Link>
                        ))}
                      </div>

                      <div className="mt-8 grid grid-cols-3 gap-3 border-t border-white/10 pt-6 text-left">
                        <div>
                          <div className="text-lg sm:text-2xl font-extrabold text-emerald-300">10,000+</div>
                          <div className="text-[11px] text-slate-400">Prescriptions Fulfilled</div>
                        </div>
                        <div>
                          <div className="text-lg sm:text-2xl font-extrabold text-amber-300">30 Min</div>
                          <div className="text-[11px] text-slate-400">Local Home Delivery</div>
                        </div>
                        <div>
                          <div className="text-lg sm:text-2xl font-extrabold text-teal-300">2°C–8°C</div>
                          <div className="text-[11px] text-slate-400">Cold-Chain Verified</div>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-5">
                      <div className="mx-auto max-w-md overflow-hidden rounded-3xl border border-white/15 bg-white text-slate-900 shadow-2xl">
                        <div className="relative h-40 w-full overflow-hidden">
                          <img
                            src="/images/pharmacy-interior.jpg"
                            alt={profile.name}
                            className="h-full w-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                                Store Counter Open
                              </div>
                              <div className="text-sm font-bold">{profile.businessHours}</div>
                            </div>
                            <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-[10px] font-bold text-white">
                              OPEN
                            </span>
                          </div>
                        </div>

                        <div className="p-5">
                          <h3 className="font-display text-base font-bold text-slate-900">
                            Quick Medicine &amp; Refill Request
                          </h3>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Request availability or home delivery directly from our pharmacist.
                          </p>

                          {quickSent ? (
                            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
                              <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                                Request received! Our pharmacist will contact you shortly.
                              </div>
                              <button
                                type="button"
                                onClick={() => setQuickSent(false)}
                                className="mt-2 text-[11px] font-bold text-emerald-700 underline"
                              >
                                Send another request
                              </button>
                            </div>
                          ) : (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                setQuickSent(true);
                                setQuickMed('');
                                setQuickPhone('');
                              }}
                              className="mt-4 space-y-2.5 text-xs"
                            >
                              <input
                                required
                                type="text"
                                value={quickMed}
                                onChange={(e) => setQuickMed(e.target.value)}
                                placeholder="Medicine name(s) or prescription note..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                              />
                              <input
                                required
                                type="tel"
                                value={quickPhone}
                                onChange={(e) => setQuickPhone(e.target.value)}
                                placeholder="Your mobile / WhatsApp number..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
                              />
                              <button
                                type="submit"
                                className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition"
                              >
                                Request Availability / Delivery →
                              </button>
                            </form>
                          )}

                          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                            <span>Call: {profile.phone}</span>
                            <Link to={`${base}/info`} className="font-bold text-emerald-700 hover:underline">
                              Licence &amp; QR →
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Animated Marquee Trust Ticker (Store-Themed) */}
            <div className={`overflow-hidden border-y py-2.5 text-xs font-semibold text-white ${cfg.marqueeBg}`}>
              <div className="animate-marquee gap-10 whitespace-nowrap">
                {[
                  `✓ ${profile.name} — Licensed Retail Pharmacy`,
                  '✓ 100% Genuine Batch-Verified Medicines',
                  '✓ 30-Min Local Express Delivery',
                  '✓ 2°C–8°C Cold-Chain Monitored Storage',
                  `✓ Pharmacist: ${profile.pharmacistName}`,
                  '✓ Free BP & Blood Sugar Checkup',
                  `✓ ${profile.name} — Licensed Retail Pharmacy`,
                  '✓ 100% Genuine Batch-Verified Medicines',
                  '✓ 30-Min Local Express Delivery',
                ].map((item, idx) => (
                  <span key={idx} className="inline-block px-4">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Store-Specific Section Ordering & Styling */}
            {cfg.order.map((secKey) => sections[secKey])}
          </div>
        );
      }}
    </PublicShell>
  );
};
