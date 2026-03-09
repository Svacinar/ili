import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import type { Story, Atmosphere, Interstitial, Effect } from "../types";
import { playMusic } from "../audio/audioEngine";
import type { MusicHandle } from "../audio/audioEngine";
import { runEffects } from "../effects/effectRunner";
import { AtmosphereLayer } from "./AtmosphereLayer";
import { ParagraphBlock } from "./ParagraphBlock";
import { InterstitialOverlay } from "./InterstitialOverlay";
import { ChapterHeader } from "./ChapterHeader";
import "./ReadingExperience.css";

interface Props {
  story: Story;
  onBack: () => void;
}

export function ReadingExperience({ story, onBack }: Props) {
  const [atmosphere, setAtmosphere] = useState<Atmosphere>(
    story.chapters[0].atmosphere,
  );
  const [activeParagraph, setActiveParagraph] = useState<string | null>(null);
  const [currentInterstitial, setCurrentInterstitial] =
    useState<Interstitial | null>(null);
  const currentMusicRef = useRef<MusicHandle | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollerReady, setScrollerReady] = useState(false);
  const rafRef = useRef<number>(0);

  // Build a lookup: paragraphId -> chapterId
  const paragraphToChapter = useMemo(() => {
    const map = new Map<string, string>();
    for (const chapter of story.chapters) {
      for (const p of chapter.paragraphs) {
        map.set(p.id, chapter.id);
      }
    }
    return map;
  }, [story]);

  // Build a lookup: chapterId -> chapter index
  const chapterIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    story.chapters.forEach((ch, i) => map.set(ch.id, i));
    return map;
  }, [story]);

  // Build a set of last paragraph IDs per chapter (for interstitial triggering)
  const lastParagraphIds = useMemo(() => {
    const map = new Map<string, string>(); // paragraphId -> chapterId
    for (const chapter of story.chapters) {
      if (chapter.interstitial && chapter.paragraphs.length > 0) {
        const lastP = chapter.paragraphs[chapter.paragraphs.length - 1];
        map.set(lastP.id, chapter.id);
      }
    }
    return map;
  }, [story]);

  // Track current chapter to detect chapter transitions
  const currentChapterRef = useRef<string | null>(null);

  // Signal that the scroll container is mounted
  useEffect(() => {
    if (scrollRef.current) {
      setScrollerReady(true);
    }
  }, []);

  // Start theme music on mount
  useEffect(() => {
    const handle = playMusic(story.theme.src, 0.4);
    currentMusicRef.current = handle;
    return () => {
      if (currentMusicRef.current) {
        currentMusicRef.current.stop();
        currentMusicRef.current = null;
      }
    };
  }, [story]);

  // Effect context for the effect runner
  const effectContext = useMemo(
    () => ({
      setAtmosphere,
      setParagraphStyle: () => {},
      get currentMusic() {
        return currentMusicRef.current;
      },
      setCurrentMusic: (handle: MusicHandle | null) => {
        currentMusicRef.current = handle;
      },
    }),
    [],
  );

  // Handle effects dispatched by ParagraphBlock
  const handleEffects = useCallback(
    (effects: Effect[], keyPrefix: string) => {
      runEffects(effects, effectContext, keyPrefix);
    },
    [effectContext],
  );

  // When active paragraph changes, check for chapter transitions
  const handleEnterViewport = useCallback(
    (paragraphId: string) => {
      setActiveParagraph(paragraphId);

      const chapterId = paragraphToChapter.get(paragraphId);
      if (chapterId && chapterId !== currentChapterRef.current) {
        currentChapterRef.current = chapterId;
        const chapterIdx = chapterIndexMap.get(chapterId);
        if (chapterIdx !== undefined) {
          const chapter = story.chapters[chapterIdx];
          setAtmosphere(chapter.atmosphere);
        }
      }
    },
    [paragraphToChapter, chapterIndexMap, story.chapters],
  );

  // When a paragraph exits viewport, check for interstitial triggers
  const handleExitViewport = useCallback(
    (paragraphId: string) => {
      const chapterId = lastParagraphIds.get(paragraphId);
      if (chapterId) {
        const chapterIdx = chapterIndexMap.get(chapterId);
        if (chapterIdx !== undefined) {
          const chapter = story.chapters[chapterIdx];
          if (chapter.interstitial) {
            setCurrentInterstitial(chapter.interstitial);
          }
        }
      }
    },
    [lastParagraphIds, chapterIndexMap, story.chapters],
  );

  // Dismiss interstitial
  const handleDismissInterstitial = useCallback(() => {
    setCurrentInterstitial(null);
  }, []);

  // Progress bar tracking via scroll events
  const handleScroll = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) {
        const maxScroll = el.scrollHeight - el.clientHeight;
        const progress = maxScroll > 0 ? el.scrollTop / maxScroll : 0;
        setScrollProgress(Math.min(1, Math.max(0, progress)));
      }
      rafRef.current = 0;
    });
  }, []);

  // Cleanup rAF on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Flat list of all paragraph IDs for arrow navigation
  const allParagraphIds = useMemo(
    () => story.chapters.flatMap((ch) => ch.paragraphs.map((p) => p.id)),
    [story],
  );

  // Arrow key navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      if (currentInterstitial) return; // don't navigate during interstitials

      e.preventDefault();
      const currentIdx = activeParagraph
        ? allParagraphIds.indexOf(activeParagraph)
        : -1;

      let targetIdx: number;
      if (e.key === "ArrowDown") {
        targetIdx = Math.min(currentIdx + 1, allParagraphIds.length - 1);
      } else {
        targetIdx = Math.max(currentIdx - 1, 0);
      }

      const targetId = allParagraphIds[targetIdx];
      const el = scrollRef.current?.querySelector<HTMLElement>(
        `[data-paragraph-id="${targetId}"]`,
      );
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeParagraph, allParagraphIds, currentInterstitial]);

  // Back button handler
  const handleBack = useCallback(() => {
    if (currentMusicRef.current) {
      currentMusicRef.current.stop();
      currentMusicRef.current = null;
    }
    onBack();
  }, [onBack]);

  return (
    <div className="reading-experience">
      <AtmosphereLayer atmosphere={atmosphere} />

      <div className="reading-fade-top" />
      <div className="reading-fade-bottom" />

      <div
        className="progress-bar"
        style={{ width: `${scrollProgress * 100}%` }}
      />

      <button
        className="back-button"
        onClick={handleBack}
        aria-label="Go back"
      >
        &#x2715;
      </button>

      <div
        ref={scrollRef}
        className="reading-scroll-container"
        onScroll={handleScroll}
      >
        <div className="reading-spacer" />

        {scrollerReady && story.chapters.map((chapter, chapterIndex) => (
          <div key={chapter.id}>
            <ChapterHeader number={chapterIndex + 1} title={chapter.title} />
            {chapter.paragraphs.map((paragraph) => (
              <ParagraphBlock
                key={paragraph.id}
                paragraph={paragraph}
                isActive={activeParagraph === paragraph.id}
                scroller={scrollRef.current}
                onEnterViewport={handleEnterViewport}
                onExitViewport={handleExitViewport}
                onEffects={handleEffects}
              />
            ))}
          </div>
        ))}

        <div className="reading-spacer" />
      </div>

      {currentInterstitial && (
        <InterstitialOverlay
          interstitial={currentInterstitial}
          onDismiss={handleDismissInterstitial}
        />
      )}
    </div>
  );
}
