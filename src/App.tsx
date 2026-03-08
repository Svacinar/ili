import { useState } from "react";
import type { Story } from "./types";
import { dummyStory } from "./data/dummy-story";
import { StorySelector } from "./components/StorySelector";
import { ReadingExperience } from "./components/ReadingExperience";
import { resetFiredOnce } from "./effects/effectRunner";
import "./App.css";

function App() {
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  const handleBack = () => {
    resetFiredOnce();
    setActiveStory(null);
  };

  if (activeStory) {
    return <ReadingExperience story={activeStory} onBack={handleBack} />;
  }

  return <StorySelector stories={[dummyStory]} onSelectStory={setActiveStory} />;
}

export default App;
