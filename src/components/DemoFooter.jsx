import React from 'react';
import { UtensilsCrossed, ShieldCheck, Phone, MessageCircle } from 'lucide-react';
import { CONTACT_INFO } from '../data/posData';
import { navigate } from '../utils/router';

export default function DemoFooter() {
  return (
    <footer className="bg-[#124b39] text-[#dce8dd] border-t border-[#2c6450] mt-10">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-[#ffdfb3] text-[#184f38] grid place-items-center shrink-0">
            <UtensilsCrossed className="w-4 h-4" />
          </span>
          <div>
            <p className="font-bold text-white text-sm leading-none">
              Zentro<span className="text-[#ffc188]">POS</span> Terminal · A Zentro Product
            </p>
            <p className="text-[11px] text-[#dce8dd]/80 mt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#bdde7f]" />
              Private Trial Environment · Username &amp; Password Role Security
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px]">
          {[
            { label: 'Portal', path: '/' },
            { label: 'Customer QR', path: '/customer' },
            { label: 'Counter', path: '/manager' },
            { label: 'Captain', path: '/waiter' },
            { label: 'Kitchen', path: '/kitchen' },
            { label: 'Admin', path: '/admin' },
          ].map((item) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer transition"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[11px]">
          <a
            href={`https://wa.me/91${CONTACT_INFO.phones[0]}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[#dce8dd] hover:text-[#ffc188] transition"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
            WhatsApp Support: +91 {CONTACT_INFO.phones[0]}
          </a>
          <a
            href={`tel:${CONTACT_INFO.phones[1]}`}
            className="inline-flex items-center gap-1.5 text-[#dce8dd] hover:text-[#ffc188] transition"
          >
            <Phone className="w-3.5 h-3.5 text-[#ffc188]" />
            +91 {CONTACT_INFO.phones[1]}
          </a>
        </div>
      </div>
    </footer>
  );
}

