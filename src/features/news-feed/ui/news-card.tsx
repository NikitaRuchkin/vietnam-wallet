"use client";

import { useRef, useState, type PointerEvent } from "react";

import { isImportantNews, type NewsItem } from "@/entities/news";

const SWIPE_THRESHOLD = 96;
const SLIDE_MS = 220;
const COLLAPSE_MS = 280;

export type NewsSwipeAction = "archive" | "dismiss";

type NewsCardProps = {
  item: NewsItem;
  mode: "feed" | "archive";
  onSwipeAway?: (
    item: NewsItem,
    action: NewsSwipeAction,
  ) => void | Promise<void>;
  onRestore?: (item: NewsItem) => void | Promise<void>;
  busy?: boolean;
};

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function NewsCard({
  item,
  mode,
  onSwipeAway,
  onRestore,
  busy = false,
}: NewsCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const offsetRef = useRef(0);
  const dragging = useRef(false);
  const [offsetX, setOffsetX] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [collapsing, setCollapsing] = useState(false);
  const [boxHeight, setBoxHeight] = useState<number | null>(null);

  const important = isImportantNews(item.title, item.summary);
  const published = formatDate(item.publishedAt);
  const canSwipe = mode === "feed" && Boolean(onSwipeAway) && !busy && !exiting;

  const setDragOffset = (value: number) => {
    offsetRef.current = value;
    setOffsetX(value);
  };

  const finishSwipe = async (action: NewsSwipeAction) => {
    if (!onSwipeAway || exiting) return;
    setExiting(true);
    setDragOffset(
      action === "dismiss" ? window.innerWidth : -window.innerWidth,
    );

    const el = rootRef.current;
    const measured = el?.getBoundingClientRect().height ?? 0;
    await wait(SLIDE_MS);

    if (el && measured > 0) {
      setBoxHeight(measured);
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          setCollapsing(true);
          setBoxHeight(0);
          resolve();
        });
      });
      await wait(COLLAPSE_MS);
    }

    try {
      await onSwipeAway(item, action);
    } catch {
      setExiting(false);
      setCollapsing(false);
      setBoxHeight(null);
      setDragOffset(0);
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!canSwipe) return;
    if ((event.target as HTMLElement).closest("a,button")) return;
    dragging.current = true;
    startX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!dragging.current || startX.current == null || exiting) return;
    setDragOffset(event.clientX - startX.current);
  };

  const onPointerUp = () => {
    if (!dragging.current) return;
    dragging.current = false;
    startX.current = null;
    const delta = offsetRef.current;
    if (Math.abs(delta) >= SWIPE_THRESHOLD) {
      // right → dismiss, left → archive
      void finishSwipe(delta > 0 ? "dismiss" : "archive");
      return;
    }
    setDragOffset(0);
  };

  const archiveHint = Math.min(1, Math.max(0, -offsetX / SWIPE_THRESHOLD));
  const dismissHint = Math.min(1, Math.max(0, offsetX / SWIPE_THRESHOLD));

  return (
    <div
      ref={rootRef}
      className="relative mb-3 overflow-hidden"
      style={{
        height: boxHeight == null ? undefined : boxHeight,
        marginBottom: collapsing ? 0 : undefined,
        opacity: collapsing ? 0 : 1,
        transition: collapsing
          ? `height ${COLLAPSE_MS}ms ease, margin-bottom ${COLLAPSE_MS}ms ease, opacity ${COLLAPSE_MS}ms ease`
          : undefined,
      }}
    >
      {canSwipe ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-between rounded-2xl px-5 text-sm font-medium"
          style={{
            background:
              dismissHint > archiveHint
                ? `rgba(244, 63, 94, ${0.12 + dismissHint * 0.18})`
                : `rgba(217, 70, 239, ${0.12 + archiveHint * 0.18})`,
          }}
        >
          <span
            className="text-fuchsia-200/90"
            style={{ opacity: archiveHint }}
          >
            В архив
          </span>
          <span className="text-rose-200/90" style={{ opacity: dismissHint }}>
            Удалить
          </span>
        </div>
      ) : null}

      <article
        className={`relative flex touch-pan-y flex-col gap-3 rounded-2xl border bg-[#0b0c12]/[0.92] p-5 transition-[transform,opacity] ease-out will-change-transform ${
          important
            ? "border-rose-500/80 shadow-[0_0_0_1px_rgba(244,63,94,0.35),0_0_24px_rgba(244,63,94,0.18)]"
            : "border-white/10"
        }`}
        style={{
          transform: `translateX(${offsetX}px)`,
          transitionDuration: dragging.current ? "0ms" : `${SLIDE_MS}ms`,
          opacity: exiting && !collapsing ? 0.4 : 1,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs text-white/45">
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-white/70">
            {item.source || "Новости"}
          </span>
          {important ? (
            <span className="rounded-full border border-rose-400/50 bg-rose-500/20 px-2.5 py-1 text-rose-200">
              Важно
            </span>
          ) : null}
          {published ? <span>{published}</span> : null}
          {mode === "feed" ? (
            <span className="ml-auto text-white/35">← архив · удалить →</span>
          ) : null}
        </div>

        <h3 className="text-base leading-snug font-semibold text-white sm:text-lg">
          {item.title}
        </h3>

        {item.summary ? (
          <p className="text-sm leading-relaxed text-white/55">
            {item.summary}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-fuchsia-300 transition-colors duration-200 hover:text-fuchsia-200"
          >
            Читать
          </a>
          {mode === "archive" && onRestore ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void onRestore(item)}
              className="text-sm text-white/50 transition-colors duration-200 hover:text-white disabled:opacity-50"
            >
              Вернуть в ленту
            </button>
          ) : null}
        </div>
      </article>
    </div>
  );
}
