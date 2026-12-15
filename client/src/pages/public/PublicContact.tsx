import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { PublicShell } from './PublicShell';

export const PublicContact: React.FC<{ defaultSlug?: string; basePath?: string }> = ({ defaultSlug, basePath }) => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <PublicShell defaultSlug={defaultSlug} basePath={basePath}>
      {({ profile }) => (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
              Contact &amp; Store Location
            </span>
            <h1 className="font-display mt-3 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Visit {profile.name} or Send a Medicine Enquiry
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Reach out to check medicine availability, request home delivery, or consult with our pharmacist.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {/* Store Info */}
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 text-xs">
                <h2 className="font-display text-lg font-bold text-slate-900">Store Details</h2>
                <div className="flex items-start gap-3 text-slate-700">
                  <MapPin className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900">Address</div>
                    <div>
                      {profile.address}, {profile.city}, {profile.state} - {profile.pincode}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-slate-700">
                  <Phone className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900">Phone</div>
                    <div>{profile.phone}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-slate-700">
                  <Mail className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900">Email</div>
                    <div>{profile.email}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-slate-700">
                  <Clock className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-900">Opening Hours</div>
                    <div>{profile.businessHours}</div>
                  </div>
                </div>

                <a
                  href={`https://wa.me/${profile.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp ({profile.phone})
                </a>
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="font-display text-lg font-bold text-slate-900">Send a Medicine / Refill Enquiry</h2>
              <p className="mt-1 text-xs text-slate-500">
                Our pharmacist will confirm stock availability and reply promptly.
              </p>

              {submitted && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Thank you! Your enquiry has been received by {profile.name}.
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700">Your Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Mobile / WhatsApp Number *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g., +91 98XXXXXXXX"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Medicines Needed or Question *</label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="List the medicines you need or ask our pharmacist..."
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-xs font-bold text-white hover:bg-slate-800"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit Enquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </PublicShell>
  );
};
