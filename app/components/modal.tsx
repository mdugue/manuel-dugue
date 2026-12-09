"use client";

import { matchesSheet } from "@ui-sdk/core";
import { Dialog, DialogBackdrop, DialogContent } from "@ui-sdk/react/dialog";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useState,
  useSyncExternalStore,
  ViewTransition,
} from "react";

import type { Locale } from "@/i18n/config";

import { docSheetName } from "./doc-morph";
import { DocSheetChrome } from "./doc-sheet-chrome";
import { CloseButton, DocSheetToolbar, EscHint } from "./doc-sheet-toolbar";
import type { UpdatedLine } from "./markdown-source";

function subscribeNever() {
  return () => {
    // Whether the sheet presents as a bottom sheet is decided once, on open.
  };
}

function getServerSheet() {
  return false;
}

interface Labels {
  close: string;
  download: string;
  escHint: string;
}

/**
 * The document sheet over the home page, as a ui-sdk Dialog that stays open
 * while its route is mounted: closing it is a navigation. It renders in place,
 * not through a portal, so the sheet is in the DOM in the same commit as the
 * navigation and the card on the home page has something to morph into.
 */
export function DocSheetModal({
  lang,
  slug,
  title,
  subtitle,
  contact,
  pdfHref,
  labels,
  children,
  updatedLine,
}: {
  lang: Locale;
  slug: string;
  title: string;
  subtitle: string;
  contact: readonly string[];
  pdfHref: string;
  labels: Labels;
  children: React.ReactNode;
  updatedLine?: UpdatedLine;
}) {
  const router = useRouter();
  const [escPressed, setEscPressed] = useState(false);
  // On a small touch screen the sheet rises from the bottom and is swiped away;
  // it slides itself, so the card morph and the sheet's own entrance stand down.
  const sheet = useSyncExternalStore(
    subscribeNever,
    matchesSheet,
    getServerSheet
  );
  const Morph = sheet ? Fragment : ViewTransition;
  const morphProps = sheet
    ? {}
    : { default: "none", name: docSheetName(slug), share: "doc-morph" };
  const enterProps = sheet
    ? {}
    : { default: "none", enter: "doc-sheet-in", exit: "doc-sheet-out" };

  const close = () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof idx === "number" && idx > 0) {
      router.back();
    } else {
      router.push(`/${lang}`);
    }
  };

  return (
    <Dialog
      presentation="auto"
      onOpenChange={(_open, details) => {
        if (details.reason === "escape-key") {
          setEscPressed(true);
        }
        close();
      }}
      open
    >
      <ViewTransition default="none" enter="doc-scrim-in" exit="doc-scrim-out">
        <DialogBackdrop className="doc-scrim fixed inset-0 bg-[rgba(30,22,14,0.55)] [backdrop-filter:blur(4px)] [-webkit-backdrop-filter:blur(4px)]" />
      </ViewTransition>
      <Morph {...enterProps}>
        <DialogContent
          aria-labelledby="doc-sheet-title"
          className="group data-[presentation=sheet]:bg-paper m-0 max-w-none border-0 p-0 text-inherit outline-none data-[presentation=dialog]:fixed data-[presentation=dialog]:inset-0 data-[presentation=dialog]:flex data-[presentation=dialog]:size-full data-[presentation=dialog]:max-h-none data-[presentation=dialog]:items-start data-[presentation=dialog]:justify-center data-[presentation=dialog]:overflow-y-auto data-[presentation=dialog]:overscroll-contain data-[presentation=dialog]:bg-transparent data-[presentation=sheet]:flex data-[presentation=sheet]:h-[calc(100dvh-28px)] data-[presentation=sheet]:w-full data-[presentation=sheet]:flex-col data-[presentation=sheet]:overflow-hidden data-[presentation=sheet]:rounded-t-[14px] data-[presentation=sheet]:shadow-[0_-10px_40px_rgba(0,0,0,0.25)]"
          initialFocus="content"
          onClick={(event) => {
            // The content fills the viewport around the sheet, so a press
            // beside the sheet lands on it, never on the backdrop. A text
            // selection dragged out of the sheet ends here too: keep it open.
            const selecting = !(window.getSelection()?.isCollapsed ?? true);
            if (event.target === event.currentTarget && !selecting) {
              close();
            }
          }}
        >
          <div
            aria-hidden="true"
            className="bg-rule mx-auto mt-2 mb-1 h-1 w-10 shrink-0 rounded-full group-data-[presentation=dialog]:hidden"
          />
          <div className="contents group-data-[presentation=sheet]:block group-data-[presentation=sheet]:min-h-0 group-data-[presentation=sheet]:flex-1 group-data-[presentation=sheet]:overflow-y-auto group-data-[presentation=sheet]:overscroll-contain">
            <Morph {...morphProps}>
              <DocSheetChrome
                authorName={contact[0] ?? "Manuel Dugué"}
                contact={contact}
                lang={lang}
                morphSlug={sheet ? undefined : slug}
                subtitle={subtitle}
                title={title}
                toolbar={
                  <DocSheetToolbar
                    close={<CloseButton label={labels.close} />}
                    downloadLabel={labels.download}
                    lead={
                      <EscHint pressed={escPressed} text={labels.escHint} />
                    }
                    pdfHref={pdfHref}
                  />
                }
                updatedLine={updatedLine}
              >
                {children}
              </DocSheetChrome>
            </Morph>
          </div>
        </DialogContent>
      </Morph>
    </Dialog>
  );
}
