import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Department, SubjectProfile } from '../types/investigation';
import { CharacterScene } from './CharacterScene';

interface DepartmentScreenProps {
  department: Department;
  subject: SubjectProfile;
  onStartDepartment: () => void;
  onEasterEggTriggered: (quote: string) => void;
}

export const DepartmentScreen: React.FC<DepartmentScreenProps> = ({
  department,
  subject,
  onStartDepartment,
  onEasterEggTriggered,
}) => {
  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="nb-card rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2 font-mono-case text-xs font-bold text-[#342A25]/70">
              <span>{department.subtitle}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#FF7043]">Subject: {subject.name}</span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#342A25] sm:text-4xl">
              {department.name}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-[#342A25]/85">
              {department.introMessage}
            </p>

            <div
              className="mt-5 rounded-xl border-2 border-[#342A25] p-4"
              style={{ backgroundColor: `${department.accentColor}40` }}
            >
              <p className="font-mono-case text-xs font-bold text-[#342A25]">
                INVESTIGATION FOCUS
              </p>
              <p className="mt-1 text-sm font-medium text-[#342A25]">
                {department.caseNote}
              </p>
            </div>

            <div className="mt-7 flex items-center gap-4">
              <button
                type="button"
                onClick={onStartDepartment}
                className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-7 py-3.5 font-display text-base font-bold whitespace-nowrap cursor-pointer"
              >
                <span>Enter Department {department.id}</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <CharacterScene
              character={department.character}
              mood="idle"
              heightClass="h-[290px] sm:h-[330px]"
              onEasterEggTriggered={onEasterEggTriggered}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
