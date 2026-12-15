import React from 'react';
import { Activity, CalendarCheck, FileCheck2, MessageCircle, Pill, ShieldCheck, Truck } from 'lucide-react';
import { PublicShell } from './PublicShell';

const SERVICES = [
  {
    title: 'Prescription Dispensing & Verification',
    desc: 'Accurate dispensing of acute and chronic prescriptions under registered pharmacist supervision with clear dosage labeling.',
    icon: FileCheck2,
    tag: 'In-Store & WhatsApp',
  },
  {
    title: 'Fast Local Home Delivery',
    desc: 'Same-day doorstep delivery for local residents, senior citizens, and emergency medicine needs within our service area.',
    icon: Truck,
    tag: 'Same-Day Delivery',
  },
  {
    title: 'Monthly Chronic Care Refills',
    desc: 'Automated monthly refill reminders for diabetes, blood pressure, thyroid, and cardiac medications so you never miss a dose.',
    icon: CalendarCheck,
    tag: 'Refill Care',
  },
  {
    title: 'Free BP & Blood Sugar Check',
    desc: 'Walk-in blood pressure monitoring and glucometer sugar screening available at our pharmacy counter.',
    icon: Activity,
    tag: 'Walk-In Care',
  },
  {
    title: 'Wellness, Nutrition & Baby Care',
    desc: 'Curated range of vitamins, protein supplements, diabetic nutrition, skincare, and mother & baby essentials.',
    icon: Pill,
    tag: 'Wellness Store',
  },
  {
    title: 'Pharmacist Dosage Consultation',
    desc: 'Have a question about medicine timing, side effects, or generic equivalents? Speak directly with our qualified pharmacist.',
    icon: ShieldCheck,
    tag: 'Expert Advice',
  },
];

export const PublicServices: React.FC<{ defaultSlug?: string; basePath?: string }> = ({ defaultSlug, basePath }) => {
  return (
    <PublicShell defaultSlug={defaultSlug} basePath={basePath}>
      {({ profile }) => (
        <div>
          <section className="bg-gradient-to-b from-emerald-50/70 to-white py-14">
            <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
              <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
                Our Healthcare Services
              </span>
              <h1 className="font-display mt-4 text-3xl font-extrabold text-slate-900 sm:text-5xl">
                Complete Pharmacy Care Beyond Just Medicines
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-slate-600">
                From fast prescription fulfillment to chronic care refills and doorstep delivery, {profile.name} is
                here for your everyday health needs.
              </p>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((srv) => {
                const Icon = srv.icon;
                return (
                  <div
                    key={srv.title}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-emerald-300 hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                          {srv.tag}
                        </span>
                      </div>
                      <h3 className="font-display mt-4 text-lg font-bold text-slate-900">{srv.title}</h3>
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed">{srv.desc}</p>
                    </div>
                    <a
                      href={`https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(`Hi ${profile.name}, I would like to enquire about ${srv.title}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Enquire on WhatsApp →
                    </a>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </PublicShell>
  );
};
