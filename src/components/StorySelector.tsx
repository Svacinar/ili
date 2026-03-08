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
            <div className="story-cover" style={{ backgroundImage: `url(${story.cover})` }} />
            <div className="story-info">
              <h2 className="story-title">{story.title}</h2>
              <p className="story-author">{story.author}</p>
            </div>
            {loading === story.id && (
              <div className="story-loading">
                <div className="loading-spinner" />
              </div>
            )}
          </button>
        ))}

        {/* Coming soon placeholder */}
        <div className="story-card coming-soon">
          <div className="story-cover placeholder" />
          <div className="story-info">
            <h2 className="story-title">More stories</h2>
            <p className="story-author">Coming soon</p>
          </div>
        </div>
      </div>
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
