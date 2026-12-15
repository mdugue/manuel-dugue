"use client";

import { Button } from "@ui-sdk/react/button";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  localeGreetings,
  localeLabels,
  localeNames,
  locales,
} from "@/i18n/config";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { swapLang } from "@/i18n/swap-lang";

type NavLabels = Dictionary["portfolio"]["nav"];

const WORDMARK =
  "font-display text-[19px] leading-none tracking-normal text-ink";

function Wordmark({ orientation }: { orientation: "vertical" | "horizontal" }) {
  if (orientation === "vertical") {
    return (
      <>
        <span>manuel</span>
        <span className="text-ink-faint text-micro my-1.5 font-mono">/</span>
        <span className="text-accent font-medium italic">fyi</span>
      </>
    );
  }
  return (
    <>
      <span>manuel</span>
      <span className="text-ink-faint mx-1 font-mono text-xs">/</span>
      <span className="text-accent font-medium italic">fyi</span>
    </>
  );
}

/**
 * The language links swap the locale of the current route, or of `pathname`
 * when given. The global 404 passes both props: the router knows it only as
 * `/_not-found`, and every link there leaves its root layout — a full page load
 * that no prefetch can speed up.
 */
export function SideRail({
  lang,
  spine,
  labels,
  pathname,
  prefetch,
}: {
  lang: Locale;
  spine: string;
  labels: NavLabels;
  pathname?: string;
  prefetch?: boolean;
}) {
  const routePathname = usePathname();
  const current = pathname ?? routePathname;
  // The last greeting stays in place while it fades out.
  const [greeting, setGreeting] = useState<{
    code: Locale;
    shown: boolean;
  } | null>(null);
  const fadeGreeting = () => {
    setGreeting((prev) => (prev ? { ...prev, shown: false } : null));
  };
  const greet = (code: Locale) => {
    if (code === lang) {
      fadeGreeting();
    } else {
      setGreeting({ code, shown: true });
    }
  };

  return (
    <aside
      aria-label={labels.site}
      className="pointer-events-none fixed inset-y-0 left-0 z-30 flex w-15 flex-col items-center justify-between py-7 *:pointer-events-auto max-lg:hidden"
    >
      <Link
        aria-label={labels.home}
        className={`${WORDMARK} inline-flex rotate-180 items-baseline py-1 [writing-mode:vertical-rl] [&:hover_.tld]:underline [&:hover_.tld]:underline-offset-[3px]`}
        href={`/${lang}` as Route}
        prefetch={prefetch}
      >
        <Wordmark orientation="vertical" />
      </Link>

      <div
        aria-hidden="true"
        className="text-ink-faint text-nano rotate-180 font-mono tracking-[0.42em] whitespace-nowrap uppercase select-none [writing-mode:vertical-rl]"
      >
        {spine}
      </div>

      <div className="flex flex-col items-center gap-2">
        <nav
          aria-label={labels.language}
          className="text-nano flex flex-col items-center gap-0.5 font-mono tracking-widest"
        >
          {locales.map((code) => (
            <Button
              aria-current={lang === code ? "true" : undefined}
              aria-label={localeNames[code]}
              className="text-ink-faint hover:text-ink focus-visible:outline-accent data-[active=true]:text-accent data-[active=true]:before:bg-accent relative px-1.5 py-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 data-[active=true]:before:absolute data-[active=true]:before:top-1/2 data-[active=true]:before:-left-1 data-[active=true]:before:h-[3px] data-[active=true]:before:w-[3px] data-[active=true]:before:-translate-y-1/2 data-[active=true]:before:rounded-full data-[active=true]:before:content-['']"
              data-active={lang === code}
              key={code}
              lang={code}
              onBlur={fadeGreeting}
              onFocus={() => {
                greet(code);
              }}
              onMouseEnter={() => {
                greet(code);
              }}
              onMouseLeave={fadeGreeting}
              render={
                <Link href={swapLang(current, code)} prefetch={prefetch} />
              }
            >
              {localeLabels[code]}
            </Button>
          ))}
        </nav>
        {/* Fixed height, so the greeting never moves the rail. */}
        <span
          aria-hidden="true"
          className="font-display text-accent h-18 rotate-180 text-[15px] whitespace-nowrap italic opacity-0 transition-opacity duration-[250ms] select-none [writing-mode:vertical-rl] data-[shown=true]:opacity-100"
          data-shown={greeting?.shown ?? false}
          lang={greeting?.code}
        >
          {greeting ? localeGreetings[greeting.code] : null}
        </span>
      </div>
    </aside>
  );
}

export function MobileBar({
  lang,
  labels,
  pathname,
  prefetch,
}: {
  lang: Locale;
  labels: NavLabels;
  pathname?: string;
  prefetch?: boolean;
}) {
  const routePathname = usePathname();
  const current = pathname ?? routePathname;

  return (
    <header className="border-rule-soft sticky top-0 z-30 hidden items-center justify-between border-b bg-[color-mix(in_oklch,var(--bg)_88%,transparent)] px-(--pad-x) py-3.5 [backdrop-filter:saturate(140%)_blur(10px)] [-webkit-backdrop-filter:saturate(140%)_blur(10px)] max-lg:flex">
      <Link
        aria-label={labels.home}
        className="font-display text-ink text-xl"
        href={`/${lang}` as Route}
        prefetch={prefetch}
      >
        <Wordmark orientation="horizontal" />
      </Link>
      <nav
        aria-label={labels.language}
        className="text-micro tracking-label-tight flex gap-0.5 font-mono"
      >
        {locales.map((code) => (
          <Button
            aria-current={lang === code ? "true" : undefined}
            aria-label={localeNames[code]}
            className="text-ink-faint focus-visible:outline-accent data-[active=true]:text-accent px-1.5 py-1 focus-visible:outline-2 focus-visible:outline-offset-2"
            data-active={lang === code}
            key={code}
            lang={code}
            render={<Link href={swapLang(current, code)} prefetch={prefetch} />}
          >
            {localeLabels[code]}
          </Button>
        ))}
      </nav>
    </header>
  );
}
