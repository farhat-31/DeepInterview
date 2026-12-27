"use client";

/**
 * <TranscriptPanel> — the live-caption panel (WP-2).
 *
 * Pure presentational + an autoscroll effect. It takes an ordered list of turns
 * and renders them as a frosted, scrollable transcript. Voice-UI convention:
 * captions stay visible for the whole call (accessibility + barge-in clarity),
 * so this panel is always mounted next to the avatar.
 *
 * Data source is decoupled: the LIVE container maps `useTranscriptions()` into
 * `Turn[]`; the PREVIEW container passes a short static sample so the screen
 * looks real fully offline. The whole region is an `aria-live="polite"` log so
 * a screen reader announces new turns as they stream in.
 */

import * as React from "react";
import { cn } from "@/lib/cn";
import { useMessages } from "@/lib/i18n/client";
import { t } from "@/lib/i18n";

export type TurnRole = "interviewer" | "candidate";

export interface Turn {
  /** Stable id — use the transcription stream id when live. */
  id: string;
  role: TurnRole;
  text: string;
}

export interface TranscriptPanelProps {
  turns: Turn[];
  /** When true, render a subtle "listening…" affordance under the last turn. */
  live?: boolean;
  /** When true, show an animated "interviewer is responding" indicator. */
  thinking?: boolean;
  className?: string;
  /**
   * Optional ref to the scroll region, so the live container can move focus
   * into the conversation when the room connects (issue #52: keyboard and
   * screen-reader users land in the transcript instead of at the top of the
   * page with no announcement of what changed).
   */
  scrollRegionRef?: React.Ref<HTMLDivElement>;
}

export function TranscriptPanel({
  turns,
  live = false,
  thinking = false,
  className,
  scrollRegionRef,
}: TranscriptPanelProps) {
  const messages = useMessages();
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Merge the internal autoscroll ref with the optional outer focus ref so
  // both keep working when the live container passes one in.
  const setRefs = React.useCallback(
    (el: HTMLDivElement | null) => {
      scrollRef.current = el;
      if (typeof scrollRegionRef === "function") {
        scrollRegionRef(el);
      } else if (scrollRegionRef) {
        scrollRegionRef.current = el;
      }
    },
    [scrollRegionRef],
  );

  // Smart autoscroll: follow the conversation only while the reader is at
  // (or near) the bottom. If they scroll up to re-read an answer, stop
  // yanking them down and offer a "Jump to latest" pill instead.
  const [pinned, setPinned] = React.useState(true);
  const [unseen, setUnseen] = React.useState(false);
  const pinnedRef = React.useRef(true);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const scrollToBottom = React.useCallback((smooth: boolean) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto",
    });
  }, []);

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    pinnedRef.current = atBottom;
    setPinned(atBottom);
    if (atBottom) setUnseen(false);
  }

  // Re-pin whenever the transcript grows (new turn, or a streaming turn
  // getting longer) or the thinking indicator toggles.
  const lastText = turns[turns.length - 1]?.text ?? "";
  React.useEffect(() => {
    if (pinnedRef.current) {
      scrollToBottom(true);
    } else if (turns.length > 0) {
      setUnseen(true);
    }
  }, [turns.length, lastText, thinking, scrollToBottom]);

  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-card border border-line",
        "bg-paper/70 backdrop-blur-md",
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <span className="font-mono text-[10px] tracking-[0.14em] text-faint">
          {t(messages, "interview.transcript").toUpperCase()}
        </span>
        {live && (
          <span className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-muted">
            <span
              className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse"
              aria-hidden
            />
            {t(messages, "interview.live").toUpperCase()}
          </span>
        )}
      </div>

      <div className="relative min-h-0 flex-1">
        <div
          ref={setRefs}
          onScroll={onScroll}
          className={cn(
            "h-full space-y-3.5 overflow-y-auto overscroll-contain px-4 py-4",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset",
          )}
          aria-label={t(messages, "interview.transcript")}
          role="log"
          aria-live="polite"
          // A scrollable region must be keyboard-focusable (otherwise keyboard
          // users can never scroll the transcript, and the live container can't
          // move focus into the conversation on connect). `role="log"` already
          // implies a polite live region; the explicit attribute states it for
          // assistive tech that doesn't infer implicit semantics.
          tabIndex={0}
        >
          {turns.length === 0 ? (
            <p className="text-[13px] leading-relaxed text-faint">
              {t(messages, "interview.transcriptEmpty")}
            </p>
          ) : (
            turns.map((turn) => (
              <div key={turn.id} className="anim-msg-in flex flex-col gap-1">
                <span
                  className={cn(
                    "font-mono text-[10px] tracking-[0.1em]",
                    turn.role === "candidate" ? "text-accent" : "text-faint",
                  )}
                >
                  {(turn.role === "candidate"
                    ? t(messages, "interview.roleYou")
                    : t(messages, "interview.roleInterviewer")
                  ).toUpperCase()}
                </span>
                <p
                  className={cn(
                    "text-[14px] leading-relaxed",
                    turn.role === "candidate" ? "text-ink" : "text-ink-soft",
                  )}
                >
                  {turn.text}
                </p>
              </div>
            ))
          )}
          {live && thinking && (
            <div
              className="anim-fade-in flex items-center gap-2 pt-1"
              aria-label={t(messages, "interview.interviewerTyping")}
            >
              <span className="font-mono text-[10px] tracking-[0.1em] text-faint">
                {t(messages, "interview.roleInterviewer").toUpperCase()}
              </span>
              <span className="inline-flex items-center gap-1" aria-hidden>
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-accent" />
                <span className="typing-dot h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
            </div>
          )}
        </div>

        {!pinned && (
          <button
            type="button"
            onClick={() => {
              pinnedRef.current = true;
              setPinned(true);
              setUnseen(false);
              scrollToBottom(true);
            }}
            className={cn(
              "anim-msg-in absolute bottom-3 left-1/2 -translate-x-1/2",
              "inline-flex items-center gap-1.5 rounded-full border border-line bg-panel/95 px-3 py-1.5",
              "text-[12px] font-medium text-ink-soft shadow-[0_8px_24px_-12px_rgba(20,20,30,0.35)] backdrop-blur",
              "transition-colors hover:border-accent hover:text-accent",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            )}
          >
            {unseen && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-accent"
                aria-hidden
              />
            )}
            {t(messages, "interview.jumpToLatest")} ↓
          </button>
        )}
      </div>
    </div>
  );
}
