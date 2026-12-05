import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { scrollToTarget } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const TEAM_PHOTOS = [
  '/images/team-director.jpg',
  '/images/team-ops.jpg',
  '/images/team-compliance.jpg',
];

export const TeamSection: React.FC = () => {
  const { t, locale, setPreselectedOfficer, showToast } = useApp();
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>('.meridian-team-card', sectionRef.current);
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0.25, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 90%',
              once: true,
            },
          }
        );
      }
    },
    { scope: sectionRef, dependencies: [locale] }
  );

  const handleSelectMember = (memberName: string) => {
    setPreselectedOfficer(memberName);
    showToast('Specialist assigned', `${memberName} linked to your clearance inquiry`, 'info');
    scrollToTarget('#contact', -72);
  };

  return (
    <section
      ref={sectionRef}
      id="our-team"
      className="scroll-mt-[68px] w-full bg-white text-[#0d1117] py-20 sm:py-28 px-5 sm:px-10 border-b border-[#dce1ea]"
    >
      <div className="max-w-[1440px] mx-auto space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono-tech text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#1e56f0]">
              {t.team.eyebrow}
            </p>
            <h2 className="font-monument text-[38px] sm:text-[52px] lg:text-[64px] uppercase text-[#0d1117]">
              {t.team.headline}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="font-body text-[15.5px] leading-[1.6] text-[#4c5565] max-w-[460px] lg:ms-auto">
              {t.team.subtitle}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.team.members.map((member, idx) => (
            <article
              key={member.name}
              onClick={() => handleSelectMember(`${member.name} (${member.role})`)}
              className="meridian-team-card group bg-white rounded-[16px] p-3 border border-[#dce1ea] hover:border-[#1e56f0] transition-colors cursor-pointer"
            >
              <div className="relative aspect-[4/4.2] rounded-[10px] overflow-hidden bg-[#f4f5f7] img-frame-light">
                <img
                  src={TEAM_PHOTOS[idx % TEAM_PHOTOS.length]}
                  alt={`${member.name} — ${member.role}`}
                  className={`w-full h-full object-cover object-top transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] ${
                    idx === 2 ? 'brightness-105 contrast-[0.96] saturate-[0.95]' : ''
                  }`}
                />
              </div>

              <div className="px-2 pt-4 pb-2 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display text-[19px] font-semibold text-[#0d1117] truncate">
                    {member.name}
                  </h3>
                  <p className="font-mono-tech text-[11.5px] text-[#4c5565] truncate mt-0.5">
                    {member.role}
                  </p>
                </div>
                <span
                  aria-label={`Assign ${member.name}`}
                  className="w-10 h-10 rounded-full bg-[#f4f5f7] group-hover:bg-[#1e56f0] text-[#0d1117] group-hover:text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  <ArrowUpRight className="w-4 h-4" weight="bold" />
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
