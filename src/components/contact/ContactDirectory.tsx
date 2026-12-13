"use client";

import React, { useEffect, useState } from "react";
import {
  Phone,
  Mail,
  MessageSquare,
  User,
  MapPin,
  Clock,
  Users,
  Briefcase,
  Headphones,
  Globe,
  ExternalLink,
} from "lucide-react";

interface ExtraMobileContact {
  id: string;
  personName: string;
  role: string;
  mobile: string;
}

interface ContactDirectoryData {
  companyPhone: string;
  companyPhonePerson: string;
  companySecondaryPhone: string;
  companySecondaryPerson: string;
  companyHrPhone: string;
  companyHrPerson: string;
  companyWhatsapp: string;
  companyWhatsappPerson: string;
  extraMobileContacts: ExtraMobileContact[];
  companyEmail: string;
  companySalesEmail: string;
  companyHrEmail: string;
  companyAddress: string;
  companyLocation: string;
  socialWhatsapp: string;
}

const DEFAULT_DIRECTORY: ContactDirectoryData = {
  companyPhone: "+91 94294 65636",
  companyPhonePerson: "Dharmendrasinh Vaghela (Founder & CEO)",
  companySecondaryPhone: "+91 84888 99089",
  companySecondaryPerson: "Technical Support Desk & Operations",
  companyHrPhone: "+91 70693 03261",
  companyHrPerson: "HR & Talent Acquisition Lead",
  companyWhatsapp: "+91 94294 65636",
  companyWhatsappPerson: "Instant WhatsApp Engineering Support",
  extraMobileContacts: [
    {
      id: "1",
      personName: "Dev Support Lead",
      role: "24/7 Cloud & DevOps Support",
      mobile: "+91 92768 24095",
    },
    {
      id: "2",
      personName: "US / Canada Client Representative",
      role: "North America Account Lead",
      mobile: "+1 (306) 713-1506",
    },
  ],
  companyEmail: "dev@xpertwebsolution.com",
  companySalesEmail: "sales@xpertwebsolution.com",
  companyHrEmail: "hr@xpertwebsolution.com",
  companyAddress:
    "505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA",
  companyLocation: "Vadodara, Gujarat, India / Global Remote Delivery Centers",
  socialWhatsapp:
    "https://wa.me/919429465636?text=Hello%20Xpert%20Web%20Solution%20Support",
};

function sanitizeTel(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

function buildWaUrl(phoneOrUrl: string) {
  if (phoneOrUrl.startsWith("http")) return phoneOrUrl;
  const digits = phoneOrUrl.replace(/[^\d]/g, "");
  return `https://wa.me/${digits}?text=Hello%20Xpert%20Web%20Solution%20Team`;
}

export function ContactDirectory() {
  const [info, setInfo] = useState<ContactDirectoryData>(DEFAULT_DIRECTORY);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.settings) {
          const s = data.settings;
          let extra = DEFAULT_DIRECTORY.extraMobileContacts;
          if (s.extra_mobile_contacts) {
            try {
              const parsed = JSON.parse(s.extra_mobile_contacts);
              if (Array.isArray(parsed)) extra = parsed;
            } catch {
              // keep defaults
            }
          }

          setInfo((prev) => ({
            companyPhone: s.company_phone || prev.companyPhone,
            companyPhonePerson: s.company_phone_person || prev.companyPhonePerson,
            companySecondaryPhone:
              s.company_secondary_phone || prev.companySecondaryPhone,
            companySecondaryPerson:
              s.company_secondary_person || prev.companySecondaryPerson,
            companyHrPhone: s.company_hr_phone || prev.companyHrPhone,
            companyHrPerson: s.company_hr_person || prev.companyHrPerson,
            companyWhatsapp: s.company_whatsapp || prev.companyWhatsapp,
            companyWhatsappPerson:
              s.company_whatsapp_person || prev.companyWhatsappPerson,
            extraMobileContacts: extra,
            companyEmail: s.company_email || prev.companyEmail,
            companySalesEmail: s.company_sales_email || prev.companySalesEmail,
            companyHrEmail: s.company_hr_email || prev.companyHrEmail,
            companyAddress: s.company_address || prev.companyAddress,
            companyLocation: s.company_location || prev.companyLocation,
            socialWhatsapp:
              s.social_whatsapp ||
              (s.company_whatsapp
                ? buildWaUrl(s.company_whatsapp)
                : prev.socialWhatsapp),
          }));
        }
      })
      .catch(() => {});
  }, []);

  const hotlines = [
    {
      title: "Primary Hotline",
      tag: "Main Office Line",
      person: info.companyPhonePerson,
      number: info.companyPhone,
      href: `tel:${sanitizeTel(info.companyPhone)}`,
      external: false,
      dotClass: "bg-emerald-400",
      borderHover: "hover:border-emerald-500/50",
      iconBox: "bg-emerald-600/20 border-emerald-500/30 text-emerald-400",
      Icon: Phone,
    },
    {
      title: "Technical / Secondary Hotline",
      tag: "Tech Desk",
      person: info.companySecondaryPerson,
      number: info.companySecondaryPhone,
      href: `tel:${sanitizeTel(info.companySecondaryPhone)}`,
      external: false,
      dotClass: "bg-blue-400",
      borderHover: "hover:border-blue-500/50",
      iconBox: "bg-blue-600/20 border-blue-500/30 text-blue-400",
      Icon: Headphones,
    },
    {
      title: "HR & Careers Hotline",
      tag: "Recruitment",
      person: info.companyHrPerson,
      number: info.companyHrPhone,
      href: `tel:${sanitizeTel(info.companyHrPhone)}`,
      external: false,
      dotClass: "bg-violet-400",
      borderHover: "hover:border-violet-500/50",
      iconBox: "bg-violet-600/20 border-violet-500/30 text-violet-400",
      Icon: Briefcase,
    },
    {
      title: "WhatsApp Official Contact",
      tag: "Instant Chat",
      person: info.companyWhatsappPerson,
      number: info.companyWhatsapp,
      href: buildWaUrl(info.companyWhatsapp || info.socialWhatsapp),
      external: true,
      dotClass: "bg-emerald-400",
      borderHover: "hover:border-emerald-500/50",
      iconBox: "bg-emerald-600/20 border-emerald-500/30 text-emerald-400",
      Icon: MessageSquare,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Official Hotlines & Contact Person Directory */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-lg font-bold text-white">
              Direct Communication Channels & Hotlines
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Connect directly with our designated leadership, technical desk, HR, and WhatsApp specialists.
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[10px] font-bold">
            Live Directory
          </span>
        </div>

        {/* 4 Core Hotlines */}
        <div className="space-y-3.5">
          {hotlines.map((item) => {
            const Icon = item.Icon;
            return (
              <a
                key={item.title}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className={`block p-4 rounded-2xl bg-slate-950/85 border border-slate-800 ${item.borderHover} hover:shadow-lg transition-all group`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform mt-0.5 ${item.iconBox}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                        <span className={`w-2 h-2 rounded-full ${item.dotClass}`} />
                        <span>{item.title}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        {item.tag}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-300">
                      <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span className="font-semibold truncate">{item.person}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-sm font-extrabold font-mono text-sky-300 group-hover:text-white transition-colors">
                        {item.number}
                      </span>
                      {item.external && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                          <span>Open WhatsApp</span>
                          <ExternalLink className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Additional Contact Persons & Mobile Numbers */}
        {info.extraMobileContacts && info.extraMobileContacts.length > 0 && (
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
              <Users className="w-4 h-4" />
              <span>Regional & Specialized Contact Persons</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {info.extraMobileContacts.map((contact, idx) => (
                <a
                  key={contact.id || idx}
                  href={`tel:${sanitizeTel(contact.mobile)}`}
                  className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-sky-500/40 transition-all flex items-center justify-between gap-3 group"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white group-hover:text-sky-300 transition-colors truncate flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span>{contact.personName}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate pl-5">
                      {contact.role}
                    </div>
                  </div>
                  <div className="text-xs font-mono font-bold text-cyan-300 shrink-0">
                    {contact.mobile}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Official Email & Office Address */}
        <div className="pt-4 border-t border-slate-800 space-y-3">
          <div className="grid grid-cols-1 gap-2.5">
            <a
              href={`mailto:${info.companyEmail}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 transition-all group"
            >
              <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] font-mono text-slate-400 uppercase">
                  Technical & General Email
                </div>
                <div className="text-xs font-bold text-white group-hover:text-cyan-300 truncate">
                  {info.companyEmail}
                </div>
              </div>
            </a>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={`mailto:${info.companySalesEmail}`}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-blue-500/40 transition-all group"
              >
                <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono text-slate-400">Sales Email</div>
                  <div className="text-[11px] font-bold text-white truncate">
                    {info.companySalesEmail}
                  </div>
                </div>
              </a>

              <a
                href={`mailto:${info.companyHrEmail}`}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-violet-500/40 transition-all group"
              >
                <Mail className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] font-mono text-slate-400">HR & Careers</div>
                  <div className="text-[11px] font-bold text-white truncate">
                    {info.companyHrEmail}
                  </div>
                </div>
              </a>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
            <div className="flex items-start gap-2.5 text-slate-300">
              <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  Corporate Office Address
                </div>
                <div className="text-xs text-slate-200 leading-relaxed mt-0.5">
                  {info.companyAddress}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-slate-400 pt-1 border-t border-slate-800/70">
              <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="text-[11px]">{info.companyLocation}</span>
            </div>
          </div>
        </div>

        <div className="pt-2 flex items-center gap-3 text-xs text-slate-400">
          <Clock className="w-4 h-4 text-slate-500 shrink-0" />
          <span>
            Response Guarantee: Technical feedback provided within 24 business hours.
          </span>
        </div>
      </div>
    </div>
  );
}
