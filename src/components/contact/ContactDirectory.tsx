"use client";

import React, { useEffect, useState } from "react";
import {
  Phone,
  Mail,
  MessageSquare,
  MapPin,
  Clock,
  User,
  ExternalLink,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

interface DynamicContactPerson {
  id: string;
  personName: string;
  role: string;
  mobile: string;
}

function sanitizeTel(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

function buildWaUrl(phoneOrUrl: string) {
  if (phoneOrUrl.startsWith("http")) return phoneOrUrl;
  const digits = phoneOrUrl.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=Hello%20Xpert%20Web%20Solution%20Team`;
}

export function ContactDirectory() {
  const [contacts, setContacts] = useState<DynamicContactPerson[]>([]);
  const [email, setEmail] = useState<string>(SITE_CONFIG.email);
  const [address, setAddress] = useState<string>(SITE_CONFIG.address);
  const [locationLabel, setLocationLabel] = useState<string>("");
  const [whatsappUrl, setWhatsappUrl] = useState<string>(SITE_CONFIG.whatsappUrl);
  const [fallbackPhone, setFallbackPhone] = useState<string>(SITE_CONFIG.phone);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        if (!data.success || !data.settings) return;
        const s = data.settings;

        if (s.company_email) setEmail(s.company_email);
        if (s.company_address) setAddress(s.company_address);
        if (s.company_location) setLocationLabel(s.company_location);

        let parsedList: DynamicContactPerson[] = [];
        if (s.extra_mobile_contacts) {
          try {
            const arr = JSON.parse(s.extra_mobile_contacts);
            if (Array.isArray(arr)) {
              parsedList = arr.filter((c: any) => c && (c.mobile || c.personName));
            }
          } catch {
            parsedList = [];
          }
        }
        setContacts(parsedList);

        const primaryPhone = parsedList[0]?.mobile || s.company_phone || SITE_CONFIG.phone;
        setFallbackPhone(primaryPhone);

        const waRaw = s.company_whatsapp || s.social_whatsapp || primaryPhone;
        setWhatsappUrl(buildWaUrl(waRaw));
      })
      .catch(() => {});
  }, []);

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6 shadow-xl backdrop-blur-md">
      <div className="space-y-1">
        <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
          Direct Contact
        </span>
        <h3 className="text-lg font-extrabold text-white">
          Connect With Our Engineering Team
        </h3>
        <p className="text-xs text-slate-400">
          Contact details are managed centrally from System Settings &amp; Config.
        </p>
      </div>

      {/* Dynamic Multi-Add Contact Persons & Numbers from Site Settings */}
      <div className="grid grid-cols-1 gap-3">
        {contacts.length > 0 ? (
          contacts.map((c, idx) => (
            <div
              key={c.id || idx}
              className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-emerald-500/40 transition-all space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {c.personName || "Support Desk"}
                    </div>
                    {c.role && (
                      <div className="text-[10px] font-mono text-slate-400 truncate">
                        {c.role}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-xs font-mono font-extrabold text-emerald-300 shrink-0">
                  {c.mobile}
                </div>
              </div>

              {c.mobile && (
                <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
                  <a
                    href={`tel:${sanitizeTel(c.mobile)}`}
                    className="flex-1 py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-emerald-600/20 border border-slate-800 text-[11px] font-bold text-slate-200 hover:text-emerald-300 flex items-center justify-center gap-1.5 transition"
                  >
                    <Phone className="w-3 h-3" />
                    Call
                  </a>
                  <a
                    href={buildWaUrl(c.mobile)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-emerald-600/20 border border-slate-800 text-[11px] font-bold text-emerald-400 flex items-center justify-center gap-1.5 transition"
                  >
                    <MessageSquare className="w-3 h-3" />
                    WhatsApp
                  </a>
                </div>
              )}
            </div>
          ))
        ) : (
          <>
            <a
              href={`tel:${sanitizeTel(fallbackPhone)}`}
              className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-emerald-500/50 transition-all group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-slate-400">
                    Call Us Directly
                  </div>
                  <div className="text-sm font-extrabold text-white group-hover:text-emerald-300 font-mono">
                    {fallbackPhone}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-emerald-400 shrink-0">
                Call
              </span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-emerald-500/50 transition-all group"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="p-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase text-slate-400">
                    WhatsApp Support
                  </div>
                  <div className="text-sm font-extrabold text-white group-hover:text-emerald-300 font-mono">
                    {fallbackPhone}
                  </div>
                </div>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-300 shrink-0" />
            </a>
          </>
        )}

        <a
          href={`mailto:${email}`}
          className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-cyan-500/50 transition-all group"
        >
          <div className="p-2.5 rounded-xl bg-cyan-600/20 border border-cyan-500/30 text-cyan-400 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Official Email
            </div>
            <div className="text-sm font-bold text-white group-hover:text-cyan-300 truncate">
              {email}
            </div>
          </div>
        </a>
      </div>

      {/* HQ Address & Working Hours from Site Settings */}
      <div className="pt-4 border-t border-slate-800 space-y-3 text-xs">
        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-start gap-2.5 text-slate-300">
          <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Office Address
            </div>
            <div className="text-xs text-slate-200 leading-relaxed mt-0.5">
              {address}
            </div>
            {locationLabel && (
              <div className="text-[11px] text-slate-400 mt-1">{locationLabel}</div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-slate-400 px-1">
          <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>{SITE_CONFIG.workingHours}</span>
        </div>
      </div>
    </div>
  );
}
