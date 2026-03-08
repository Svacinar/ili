import type { Story } from "../types";

export const dummyStory: Story = {
  id: "lighthouse-at-dusk",
  title: "The Keeper's Last Light",
  author: "ILi Studio",
  cover: "/assets/images/cover-lighthouse.jpg",
  theme: { src: "/assets/audio/theme-dark.mp3", loop: true },
  chapters: [
    // ── Chapter 1: Arrival ──────────────────────────────────────────────
    {
      id: "ch1-arrival",
      title: "The Shore",
      atmosphere: {
        backgroundColor: "#0a0c10",
        opacity: 1,
        transition: 2000,
      },
      paragraphs: [
        {
          id: "ch1-p1",
          text: "The last ferry had left an hour ago. You stood at the edge of the stone jetty, salt wind pulling at your coat, watching the lighthouse across the bay pulse its slow, tired rhythm against the bruised sky.",
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-wind.mp3",
              volume: 0.4,
            },
          ],
        },
        {
          id: "ch1-p2",
          text: "The path to the lighthouse was older than the village itself\u2014worn basalt steps cut into the cliff face, slick with spray. Each step downward felt like descent into something that had been waiting.",
          style: {
            color: "#c4c8d4",
          },
          onEnter: [
            { type: "haptic", pattern: "light" },
          ],
        },
        {
          id: "ch1-p3",
          text: "At the base of the cliff, the rocks formed a natural causeway. The tide was retreating, leaving dark mirrors of trapped water that reflected a sky you did not quite recognise.",
          timers: [
            {
              delay: 3000,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#06080d",
                    transition: 4000,
                  },
                },
              ],
            },
          ],
        },
        {
          id: "ch1-p4",
          text: "Something thudded beneath your feet. Not the sea. Something deeper\u2014a single, resonant pulse that travelled up through the stone and into the bones of your ankles.",
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-thud.mp3",
              volume: 0.7,
              once: true,
            },
            { type: "haptic", pattern: "heavy" },
          ],
        },
        {
          id: "ch1-p5",
          text: "The lighthouse door was open. Not ajar\u2014open, deliberately, as though someone had left it that way for you. The wind did not enter. Beyond the threshold, the air was perfectly still.",
          onExit: [
            {
              type: "stopSound",
              src: "/assets/audio/sfx-wind.mp3",
              fadeOut: 2000,
            },
          ],
        },
      ],
      interstitial: {
        type: "image",
        content: "/assets/images/interstitial-1.jpg",
        duration: 3000,
        atmosphere: {
          backgroundColor: "#000000",
          opacity: 1,
          transition: 1000,
        },
      },
    },

    // ── Chapter 2: The Keeper's Room ────────────────────────────────────
    {
      id: "ch2-keepers-room",
      title: "The Keeper's Room",
      atmosphere: {
        backgroundColor: "#1a1410",
        opacity: 1,
        transition: 2000,
      },
      paragraphs: [
        {
          id: "ch2-p1",
          text: "Inside, the lighthouse smelled of copper and old paper. A spiral staircase coiled upward into amber gloom, and somewhere above, a mechanism was turning\u2014slow, patient, certain.",
          onEnter: [
            {
              type: "changeMusic",
              src: "/assets/audio/theme-warm.mp3",
              crossfade: 3000,
            },
          ],
        },
        {
          id: "ch2-p2",
          text: "The keeper's quarters occupied the second landing. A desk, a cot, a shelf of logbooks with cracked spines. The most recent entry was dated three months ago. The handwriting trembled toward the end of the page.",
          style: {
            color: "#d4a574",
            fontStyle: "italic",
          },
          onEnter: [
            {
              type: "textStyle",
              style: {
                color: "#d4a574",
                fontStyle: "italic",
              },
            },
          ],
        },
        {
          id: "ch2-p3",
          text: "\u201CThe light keeps its own hours now,\u201D the final entry read. \u201CI wind the mechanism but it turns before I touch it. The beam finds things in the water that I am no longer sure I want to see.\u201D",
          style: {
            color: "#e8c490",
            fontWeight: "300",
            fontStyle: "italic",
          },
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-chime.mp3",
              volume: 0.3,
              once: true,
            },
          ],
        },
        {
          id: "ch2-p4",
          text: "You closed the logbook. The chime of the mechanism above shifted\u2014a half-tone higher, as though acknowledging your presence. Through the narrow window, the last sliver of sun bled out along the horizon.",
          timers: [
            {
              delay: 2000,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#0d0a06",
                    transition: 3000,
                  },
                },
              ],
            },
          ],
        },
        {
          id: "ch2-p5",
          text: "The stairs continued upward. Each iron step rang a different note under your weight, as though the lighthouse itself were composing something from your ascent.",
          onEnter: [
            { type: "haptic", pattern: "medium" },
          ],
          onExit: [
            {
              type: "textStyle",
              style: {
                color: "#c4c8d4",
                fontStyle: "normal",
              },
            },
          ],
        },
      ],
      interstitial: {
        type: "text",
        content: "You climbed toward the light.",
        duration: 2500,
        atmosphere: {
          backgroundColor: "#000000",
          opacity: 1,
          transition: 800,
        },
      },
    },

    // ── Chapter 3: The Lantern Room ─────────────────────────────────────
    {
      id: "ch3-lantern-room",
      title: "The Lantern Room",
      atmosphere: {
        backgroundColor: "#0c0e14",
        opacity: 1,
        transition: 2000,
      },
      paragraphs: [
        {
          id: "ch3-p1",
          text: "The lantern room was made entirely of glass and iron. The Fresnel lens\u2014taller than you, a cathedral of crystal prisms\u2014turned with a sound like breathing. Its beam swept the dark water below in slow, searching arcs.",
          onEnter: [
            {
              type: "changeMusic",
              src: "/assets/audio/theme-dark.mp3",
              crossfade: 4000,
            },
            {
              type: "playSound",
              src: "/assets/audio/sfx-tension.mp3",
              volume: 0.2,
            },
          ],
        },
        {
          id: "ch3-p2",
          text: "You pressed your face to the glass. Out beyond the reef, where the beam touched the water, something was surfacing. Not a whale. Not a ship. Something that absorbed the light rather than reflecting it\u2014a darkness with geometry.",
          style: {
            color: "#8090b0",
            animation: "pulse",
          },
          onEnter: [
            {
              type: "atmosphere",
              atmosphere: {
                backgroundColor: "#04060c",
                transition: 3000,
              },
            },
            { type: "haptic", pattern: "light" },
          ],
        },
        {
          id: "ch3-p3",
          text: "The lens stopped turning. For one held breath, the beam fixed itself on the shape in the water. You heard the chime again\u2014not from the mechanism this time, but from the glass itself, every pane in the lantern room singing a single, clear note.",
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-chime.mp3",
              volume: 0.6,
            },
            {
              type: "playSound",
              src: "/assets/audio/sfx-thud.mp3",
              volume: 0.5,
              once: true,
            },
            { type: "haptic", pattern: "heavy" },
          ],
          timers: [
            {
              delay: 2500,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#12141e",
                    opacity: 1,
                    transition: 2000,
                  },
                },
                {
                  type: "textStyle",
                  style: {
                    color: "#ffffff",
                    fontWeight: "600",
                    animation: "none",
                  },
                },
              ],
            },
          ],
        },
        {
          id: "ch3-p4",
          text: "Then the lens turned again, and the shape was gone. The sea was just the sea. The wind returned, pressing against the glass, ordinary and salt-heavy. Below, the causeway was already flooding with the returning tide.",
          onEnter: [
            {
              type: "stopSound",
              src: "/assets/audio/sfx-tension.mp3",
              fadeOut: 3000,
            },
            {
              type: "playSound",
              src: "/assets/audio/sfx-wind.mp3",
              volume: 0.3,
            },
          ],
          style: {
            color: "#a0a8b8",
            fontWeight: "400",
          },
        },
        {
          id: "ch3-p5",
          text: "You understood then why the keeper had left the door open. Not as an invitation, but as permission\u2014to leave, while leaving was still possible. You descended the iron stairs without looking back. The light followed you all the way to the shore.",
          onEnter: [
            {
              type: "atmosphere",
              atmosphere: {
                backgroundColor: "#0a0c10",
                opacity: 1,
                transition: 4000,
              },
            },
            { type: "haptic", pattern: "medium" },
          ],
          onExit: [
            {
              type: "stopSound",
              src: "/assets/audio/sfx-wind.mp3",
              fadeOut: 4000,
            },
            {
              type: "changeMusic",
              src: "/assets/audio/theme-dark.mp3",
              crossfade: 5000,
            },
          ],
        },
      ],
    },
  ],
};
