import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { CONSULT_EASE, SectionEyebrow } from './ConsultPrimitives';

const TEAM_PHOTOS = [
  '/images/team-director.jpg',
  '/images/team-ops.jpg',
  '/images/team-compliance.jpg',
];

export const TeamSection: React.FC = () => {
  const { t, setPreselectedOfficer, showToast } = useApp();

  const handleSelectMember = (memberName: string) => {
    setPreselectedOfficer(memberName);
    showToast('Specialist selected', `${memberName} assigned to your clearance inquiry`, 'info');
    const el = document.querySelector('#contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="our-team"
      className="scroll-mt-[84px] w-full bg-white py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="flex flex-col items-center text-center max-w-[740px] mx-auto gap-4 mb-14">
          <SectionEyebrow label={t.team.eyebrow} />
          <h2 className="font-display text-[36px] sm:text-[46px] lg:text-[53px] font-medium leading-[1.15] tracking-[-0.05em] text-[#191818]">
            {t.team.headline}
          </h2>
          <p className="font-body text-[16px] sm:text-[18px] text-[#5c5b5a] leading-[1.6]">
            {t.team.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {t.team.members.map((member, idx) => (
            <motion.article
              key={member.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.05 }}
              transition={{ duration: 0.4, delay: idx * 0.05, ease: CONSULT_EASE }}
              className="group cursor-pointer"
              onClick={() => handleSelectMember(`${member.name} (${member.role})`)}
            >
              <div className="relative aspect-[4/4.6] rounded-[20px] overflow-hidden bg-[#f2f1ed] img-frame-light">
                <img
                  src={TEAM_PHOTOS[idx % TEAM_PHOTOS.length]}
                  alt={`${member.name} — ${member.role}`}
                  className={`w-full h-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${
                    idx === 2 ? 'brightness-105 contrast-[0.96] saturate-[0.95]' : ''
                  }`}
                />

                {/* ConsultPro signature inverted bottom-right corner cutout */}
                <div className="team-cutout-corner">
                  <span
                    aria-label={`Consult with ${member.name}`}
                    className="w-12 h-12 rounded-full bg-[#191818] text-white flex items-center justify-center transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:rotate-12"
                  >
                    <ArrowUpRight className="w-5 h-5" weight="bold" />
                  </span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-baseline gap-2">
                <h3 className="font-display text-[21px] sm:text-[23px] font-medium tracking-[-0.04em] text-[#191818]">
                  {member.name}
                </h3>
                <span className="font-body text-[14px] sm:text-[15px] text-[#5c5b5a]">
                  - {member.role}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
};
