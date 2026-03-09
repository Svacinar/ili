import type { Story } from "../types";
import { ensureResumed, preloadSounds } from "../audio/audioEngine";
import { useState } from "react";
import "./StorySelector.css";

interface Props {
  stories: Story[];
  onSelectStory: (story: Story) => void;
}

export function StorySelector({ stories, onSelectStory }: Props) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSelect = async (story: Story) => {
    setLoading(story.id);

    // Unlock audio on this user gesture
    await ensureResumed();

    // Collect all audio URLs from the story and preload
    const audioUrls = collectAudioUrls(story);
    await preloadSounds(audioUrls);

    onSelectStory(story);
  };

  return (
    <div className="story-selector">
      <header className="selector-header">
        <h1 className="selector-logo">ILi</h1>
        <span className="selector-divider" />
        <p className="selector-subtitle">Immersive Reading</p>
      </header>

      <div className="story-list">
        {stories.map((story) => (
          <button
            key={story.id}
            className="story-card"
            onClick={() => handleSelect(story)}
            disabled={loading !== null}
          >
            <div className="story-cover">
              <div
                className="story-cover-image"
                style={{ backgroundImage: `url(${story.cover})` }}
              />
            </div>
            <div className="story-info">
              <p className="story-chapter-count">
                {story.chapters.length} {story.chapters.length === 1 ? "chapter" : "chapters"}
              </p>
              <h2 className="story-title">{story.title}</h2>
              <p className="story-author">by {story.author}</p>
              <p className="story-description">
                A lighthouse keeper vanishes. The light keeps turning. You answer its call.
              </p>
              <div className="story-tap-prompt">
                <span className="tap-prompt-line" />
                <span className="tap-prompt-text">Tap to begin</span>
              </div>
            </div>
            {loading === story.id && (
              <div className="story-loading">
                <div className="loading-spinner" />
                <span className="loading-text">Preparing</span>
              </div>
            )}
          </button>
        ))}

        {/* Coming soon placeholder */}
        <div className="story-card coming-soon">
          <div className="story-cover">
            <div className="story-cover-image placeholder" />
          </div>
          <div className="story-info">
            <h2 className="story-title">More stories</h2>
            <p className="story-author">Coming soon</p>
          </div>
        </div>
      </div>

      <footer className="selector-footer">
        <p className="selector-footer-text">crafted for immersion</p>
      </footer>
    </div>
  );
}

function collectAudioUrls(story: Story): string[] {
  const urls = new Set<string>();
  if (story.theme?.src) urls.add(story.theme.src);

  for (const chapter of story.chapters) {
    for (const paragraph of chapter.paragraphs) {
      const allEffects = [
        ...(paragraph.onEnter ?? []),
        ...(paragraph.onExit ?? []),
        ...(paragraph.timers?.flatMap((t) => t.effects) ?? []),
      ];
      for (const effect of allEffects) {
        if (effect.type === "playSound" || effect.type === "changeMusic") {
          urls.add(effect.src);
        }
      }
    }
  }

  return Array.from(urls);
}
