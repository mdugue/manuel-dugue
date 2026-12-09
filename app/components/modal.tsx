"use client";

import { Dialog, DialogBackdrop, DialogContent } from "@ui-sdk/react/dialog";
import { useRouter } from "next/navigation";
import { useState, ViewTransition } from "react";

import type { Locale } from "@/i18n/config";

import { docSheetName } from "./doc-morph";
import { DocSheetChrome } from "./doc-sheet-chrome";
import { CloseButton, DocSheetToolbar, EscHint } from "./doc-sheet-toolbar";
import type { UpdatedLine } from "./markdown-source";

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
      <ViewTransition default="none" enter="doc-sheet-in" exit="doc-sheet-out">
        <DialogContent
          aria-labelledby="doc-sheet-title"
          className="fixed inset-0 m-0 flex size-full max-h-none max-w-none items-start justify-center overflow-y-auto overscroll-contain border-0 bg-transparent p-0 text-inherit outline-none"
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
          <ViewTransition
            default="none"
            name={docSheetName(slug)}
            share="doc-morph"
          >
            <DocSheetChrome
              authorName={contact[0] ?? "Manuel Dugué"}
              contact={contact}
              lang={lang}
              morphSlug={slug}
              subtitle={subtitle}
              title={title}
              toolbar={
                <DocSheetToolbar
                  close={<CloseButton label={labels.close} />}
                  downloadLabel={labels.download}
                  lead={<EscHint pressed={escPressed} text={labels.escHint} />}
                  pdfHref={pdfHref}
                />
              }
              updatedLine={updatedLine}
            >
              {children}
            </DocSheetChrome>
          </ViewTransition>
        </DialogContent>
      </ViewTransition>
    </Dialog>
  );
}
