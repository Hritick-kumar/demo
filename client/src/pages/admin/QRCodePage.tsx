import React from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ExternalLink, Printer } from 'lucide-react';
import { useDemo } from '../../context/DemoContext';

export const QRCodePage: React.FC = () => {
  const { activeProfile } = useDemo();
  if (!activeProfile) return null;

  const storeUrl = `${window.location.origin}/store/${activeProfile.slug}`;
  const infoUrl = `${window.location.origin}/store/${activeProfile.slug}/info`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">QR Codes &amp; Counter Posters</h1>
          <p className="text-xs text-slate-500">
            Generate printable QR codes for customer medicine availability checks and pharmacy licence disclosure
          </p>
        </div>
        <Link
          to={`/store/${activeProfile.slug}/info`}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Printer className="h-3.5 w-3.5" /> Open Printable QR Poster
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900">Public Medicine Catalogue QR</h3>
          <p className="mt-1 text-xs text-slate-500">Customers scan to check live stock availability at {activeProfile.name}</p>
          <div className="my-5 rounded-2xl border border-slate-200 p-4">
            <QRCodeSVG value={storeUrl} size={180} />
          </div>
          <a
            href={storeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            {storeUrl} <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <h3 className="font-display text-base font-bold text-slate-900">Pharmacy &amp; Pharmacist Info QR</h3>
          <p className="mt-1 text-xs text-slate-500">Displays Drug Licence, Registered Pharmacist &amp; Store Details</p>
          <div className="my-5 rounded-2xl border border-slate-200 p-4">
            <QRCodeSVG value={infoUrl} size={180} />
          </div>
          <a
            href={infoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            {infoUrl} <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
