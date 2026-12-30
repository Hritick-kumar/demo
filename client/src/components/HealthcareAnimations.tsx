import React, { useState } from 'react';
import { Activity, Calculator, CheckCircle2, Heart, HeartPulse, MessageCircle, Stethoscope, Sun, Thermometer } from 'lucide-react';

export const CartoonDeliveryIllustration: React.FC = () => (
  <svg viewBox="0 0 240 140" className="h-32 w-52 animate-scooter" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Speed lines */}
    <line x1="12" y1="82" x2="48" y2="82" stroke="#10b981" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
    <line x1="22" y1="95" x2="54" y2="95" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
    {/* Road */}
    <line x1="16" y1="122" x2="224" y2="122" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" strokeDasharray="8 6" />
    {/* Delivery Box */}
    <rect x="64" y="48" width="44" height="36" rx="8" fill="#059669" />
    <path d="M86 58V74M78 66H94" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
    {/* Scooter Body */}
    <path d="M72 86H152C164 86 172 95 172 104H64C64 94 67 86 72 86Z" fill="#0d9488" />
    {/* Handle & Shield */}
    <path d="M148 86L160 46H172" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="174" cy="46" r="5" fill="#fbbf24" />
    {/* Rider Cartoon Head & Cap */}
    <circle cx="128" cy="36" r="13" fill="#fde68a" stroke="#0f172a" strokeWidth="2.5" />
    <path d="M115 34C115 24 141 24 141 34H115Z" fill="#059669" />
    {/* Rider Torso */}
    <path d="M118 52C118 48 138 48 138 52L144 84H114L118 52Z" fill="#10b981" />
    {/* Wheels */}
    <circle cx="80" cy="108" r="14" fill="#0f172a" />
    <circle cx="80" cy="108" r="6" fill="#e2e8f0" />
    <circle cx="164" cy="108" r="14" fill="#0f172a" />
    <circle cx="164" cy="108" r="6" fill="#e2e8f0" />
  </svg>
);

export const CartoonCapsuleMascot: React.FC = () => (
  <svg viewBox="0 0 120 120" className="h-24 w-24 animate-float-slow" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="52" fill="#ecfdf5" />
    <g transform="rotate(-12 60 60)">
      <rect x="36" y="22" width="48" height="76" rx="24" fill="white" stroke="#059669" strokeWidth="3" />
      <path d="M36 60H84V74C84 87.2548 73.2548 98 60 98C46.7452 98 36 87.2548 36 74V60Z" fill="#10b981" />
      {/* Cute eyes & smile */}
      <circle cx="51" cy="44" r="3.2" fill="#0f172a" />
      <circle cx="69" cy="44" r="3.2" fill="#0f172a" />
      <path d="M54 52C56.5 55.5 63.5 55.5 66 52" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
    </g>
    <circle cx="96" cy="28" r="5" fill="#fbbf24" />
    <circle cx="22" cy="86" r="4" fill="#34d399" />
  </svg>
);

export const AnimatedHeartbeatBar: React.FC = () => (
  <div className="flex max-w-full items-center gap-2.5 sm:gap-3 rounded-2xl border border-emerald-200 bg-white px-3 sm:px-4 py-2.5 shadow-xs overflow-hidden">
    <Heart className="h-4 w-4 sm:h-5 sm:w-5 text-rose-500 fill-rose-500 animate-heartbeat shrink-0" />
    <svg viewBox="0 0 220 36" className="h-7 sm:h-8 w-28 sm:w-44 shrink" fill="none">
      <path
        d="M0 18H45L58 6L70 30L82 10L92 22L104 18H150L162 6L174 30L186 12L196 18H220"
        stroke="#059669"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="animate-ecg"
      />
    </svg>
    <span className="text-[10px] sm:text-[11px] font-bold text-emerald-800 whitespace-nowrap shrink-0">Live Care Active</span>
  </div>
);

export const InteractiveHealthHub: React.FC<{ storeName: string; whatsapp: string }> = ({
  storeName,
  whatsapp,
}) => {
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(68);
  const [selectedCare, setSelectedCare] = useState<'fever' | 'diabetes' | 'cardiac' | 'vitamins'>('vitamins');

  const bmi = +(weightKg / Math.pow(heightCm / 100, 2)).toFixed(1);
  const bmiLabel =
    bmi < 18.5
      ? { text: 'Underweight', color: 'text-amber-600', bg: 'bg-amber-50' }
      : bmi < 25
        ? { text: 'Healthy Range', color: 'text-emerald-700', bg: 'bg-emerald-50' }
        : bmi < 30
          ? { text: 'Overweight', color: 'text-amber-700', bg: 'bg-amber-50' }
          : { text: 'Needs Care', color: 'text-rose-700', bg: 'bg-rose-50' };

  const CARE_GUIDES = {
    fever: {
      title: 'Fever, Pain & Seasonal Cold',
      tips: 'Keep paracetamol, digital thermometer, and ORS sachets in your home first-aid kit.',
      cta: 'Check Fever & Pain Medicines',
    },
    diabetes: {
      title: 'Diabetes & Blood Sugar Care',
      tips: 'Consistent glucometer checks, timely medication refills, and sugar-free nutrition support.',
      cta: 'Enquire About Sugar Strips & Refills',
    },
    cardiac: {
      title: 'Heart & Blood Pressure Care',
      tips: 'Never skip morning BP doses. Visit our counter for a complimentary blood pressure check.',
      cta: 'Book Monthly BP Refill',
    },
    vitamins: {
      title: 'Daily Immunity & Multivitamins',
      tips: 'Vitamin D3, Calcium, Vitamin C, and Zinc support year-round energy and bone health.',
      cta: 'Explore Wellness Supplements',
    },
  };

  const activeCare = CARE_GUIDES[selectedCare];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Cartoon Mascot + Interactive Care Selector */}
      <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 p-6 shadow-xs lg:col-span-7 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-bold text-emerald-800">
                <Stethoscope className="h-3.5 w-3.5" /> Daily Health Support
              </span>
              <h3 className="font-display mt-2 text-2xl font-extrabold text-slate-900">
                What Health Support Do You Need Today?
              </h3>
            </div>
            <CartoonCapsuleMascot />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                { id: 'vitamins', label: 'Daily Vitamins', icon: Sun },
                { id: 'fever', label: 'Fever & Cold', icon: Thermometer },
                { id: 'diabetes', label: 'Diabetes Care', icon: Activity },
                { id: 'cardiac', label: 'Heart & BP', icon: HeartPulse },
              ] as const
            ).map((tab) => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedCare(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                    selectedCare === tab.id
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50'
                  }`}
                >
                  <TabIcon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {activeCare.title}
            </div>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{activeCare.tips}</p>
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hi ${storeName}, I need help with ${activeCare.title}`)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-900 hover:bg-amber-500 transition"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {activeCare.cta}
            </a>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-emerald-100 pt-4">
          <div className="flex items-center gap-3">
            <CartoonDeliveryIllustration />
            <div className="text-xs">
              <div className="font-bold text-slate-900">30-Min Express Home Delivery</div>
              <div className="text-slate-600">Fast local dispatch for medicines &amp; wellness kits</div>
            </div>
          </div>
          <AnimatedHeartbeatBar />
        </div>
      </div>

      {/* Right: Interactive BMI & Wellness Checker */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold text-teal-800">
              <Calculator className="h-3.5 w-3.5" /> Quick Health Check
            </span>
            <Activity className="h-4 w-4 text-emerald-600" />
          </div>
          <h3 className="font-display mt-3 text-xl font-extrabold text-slate-900">
            Interactive BMI Calculator
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Slide to check your Body Mass Index and get instant wellness guidance.
          </p>

          <div className="mt-5 space-y-4 text-xs">
            <div>
              <div className="flex justify-between font-semibold text-slate-700">
                <span>Height</span>
                <span className="text-emerald-700 font-bold">{heightCm} cm</span>
              </div>
              <input
                type="range"
                min={120}
                max={210}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="mt-1.5 w-full accent-emerald-600"
              />
            </div>

            <div>
              <div className="flex justify-between font-semibold text-slate-700">
                <span>Weight</span>
                <span className="text-emerald-700 font-bold">{weightKg} kg</span>
              </div>
              <input
                type="range"
                min={35}
                max={130}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="mt-1.5 w-full accent-emerald-600"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Your BMI Score</div>
          <div className="mt-1 text-4xl font-extrabold text-slate-900">{bmi}</div>
          <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-bold ${bmiLabel.bg} ${bmiLabel.color}`}>
            {bmiLabel.text}
          </span>
        </div>
      </div>
    </div>
  );
};
