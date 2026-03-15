"use client";

import type { Signal } from "@/types/signal";
import SignalCard from "./SignalCard";
import SectionHeader from "./SectionHeader";
import styles from "./SignalList.module.css";

interface Section {
  title: string;
  signals: Signal[];
  subtitle?: string;
}

interface SignalListProps {
  sections: Section[];
  onStateChange?: () => void;
}

export default function SignalList({ sections, onStateChange }: SignalListProps) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.title} className={styles.section}>
          <SectionHeader
            title={section.title}
            count={section.signals.length}
            subtitle={section.subtitle}
          />
          {section.signals.map((signal) => (
            <SignalCard
              key={signal.id}
              signal={signal}
              onStateChange={onStateChange}
            />
          ))}
        </section>
      ))}
    </>
  );
}
