import type { Story } from "../types";

export const dummyStory: Story = {
  id: "lighthouse-at-dusk",
  title: "The Keeper's Last Light",
  author: "ILi Studio",
  cover: "/assets/images/cover-lighthouse.svg",
  theme: { src: "/assets/audio/theme-dark.mp3", loop: true },
  chapters: [
    // ── Chapter 1: The Shore ────────────────────────────────────────────
    {
      id: "ch1-arrival",
      title: "The Shore",
      atmosphere: {
        backgroundColor: "#0a0c10",
        opacity: 1,
        transition: 2,
      },
      paragraphs: [
        {
          id: "ch1-p1",
          text: "The last ferry had left an hour ago. You stood at the edge of the stone jetty, salt wind pulling at your coat, watching the lighthouse across the bay pulse its slow, tired rhythm against the bruised sky.",
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-wind.mp3",
              volume: 0.5,
            },
            {
              type: "playSound",
              src: "/assets/audio/sfx-waves.mp3",
              volume: 0.35,
            },
          ],
          timers: [
            {
              delay: 2,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#080a0e",
                    transition: 3,
                  },
                },
              ],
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
          timers: [
            {
              delay: 1.5,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-footstep.mp3",
                  volume: 0.25,
                },
              ],
            },
            {
              delay: 2.3,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-footstep.mp3",
                  volume: 0.2,
                },
              ],
            },
            {
              delay: 3.1,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-footstep.mp3",
                  volume: 0.22,
                },
              ],
            },
          ],
        },
        {
          id: "ch1-p3",
          text: "At the base of the cliff, the rocks formed a natural causeway. The tide was retreating, leaving dark mirrors of trapped water that reflected a sky you did not quite recognise.",
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-drip.mp3",
              volume: 0.2,
            },
          ],
          timers: [
            {
              delay: 2,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-drip.mp3",
                  volume: 0.15,
                },
              ],
            },
            {
              delay: 3,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#06080d",
                    transition: 4,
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
          timers: [
            {
              delay: 1,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-heartbeat.mp3",
                  volume: 0.3,
                  once: true,
                },
              ],
            },
            {
              delay: 2,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#050710",
                    transition: 2,
                  },
                },
              ],
            },
          ],
        },
        {
          id: "ch1-p5",
          text: "The lighthouse door was open. Not ajar\u2014open, deliberately, as though someone had left it that way for you. The wind did not enter. Beyond the threshold, the air was perfectly still.",
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-creak.mp3",
              volume: 0.3,
              once: true,
            },
          ],
          onExit: [
            {
              type: "stopSound",
              src: "/assets/audio/sfx-wind.mp3",
              fadeOut: 2,
            },
            {
              type: "stopSound",
              src: "/assets/audio/sfx-waves.mp3",
              fadeOut: 3,
            },
          ],
        },
      ],
      interstitial: {
        type: "animated",
        content: "lighthouse|The door closed behind you. The lighthouse breathed.",
        duration: 8,
        atmosphere: {
          backgroundColor: "#000000",
          opacity: 1,
          transition: 1,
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
        transition: 2,
      },
      paragraphs: [
        {
          id: "ch2-p1",
          text: "Inside, the lighthouse smelled of copper and old paper. A spiral staircase coiled upward into amber gloom, and somewhere above, a mechanism was turning\u2014slow, patient, certain.",
          onEnter: [
            {
              type: "changeMusic",
              src: "/assets/audio/theme-warm.mp3",
              crossfade: 3,
            },
          ],
          timers: [
            {
              delay: 2,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-mechanism.mp3",
                  volume: 0.2,
                },
              ],
            },
            {
              delay: 3.5,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-drip.mp3",
                  volume: 0.1,
                },
              ],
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
              type: "playSound",
              src: "/assets/audio/sfx-drip.mp3",
              volume: 0.15,
            },
            {
              type: "textStyle",
              style: {
                color: "#d4a574",
                fontStyle: "italic",
              },
            },
          ],
          timers: [
            {
              delay: 2.5,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-creak.mp3",
                  volume: 0.12,
                },
              ],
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
          timers: [
            {
              delay: 1.5,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#16120e",
                    transition: 2,
                  },
                },
              ],
            },
          ],
        },
        {
          id: "ch2-p4",
          text: "You closed the logbook. The chime of the mechanism above shifted\u2014a half-tone higher, as though acknowledging your presence. Through the narrow window, the last sliver of sun bled out along the horizon.",
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-mechanism.mp3",
              volume: 0.25,
            },
          ],
          timers: [
            {
              delay: 2,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#0d0a06",
                    transition: 3,
                  },
                },
              ],
            },
            {
              delay: 3,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-drip.mp3",
                  volume: 0.1,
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
            {
              type: "playSound",
              src: "/assets/audio/sfx-footstep.mp3",
              volume: 0.18,
            },
          ],
          timers: [
            {
              delay: 1,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-footstep.mp3",
                  volume: 0.15,
                },
                { type: "haptic", pattern: "light" },
              ],
            },
            {
              delay: 1.8,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-footstep.mp3",
                  volume: 0.2,
                },
              ],
            },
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
        type: "animated",
        content: "ascent|You climbed toward the light.",
        duration: 7,
        atmosphere: {
          backgroundColor: "#000000",
          opacity: 1,
          transition: 1,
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
        transition: 2,
      },
      paragraphs: [
        {
          id: "ch3-p1",
          text: "The lantern room was made entirely of glass and iron. The Fresnel lens\u2014taller than you, a cathedral of crystal prisms\u2014turned with a sound like breathing. Its beam swept the dark water below in slow, searching arcs.",
          onEnter: [
            {
              type: "changeMusic",
              src: "/assets/audio/theme-dark.mp3",
              crossfade: 4,
            },
            {
              type: "playSound",
              src: "/assets/audio/sfx-glass.mp3",
              volume: 0.25,
            },
          ],
          timers: [
            {
              delay: 1.5,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-tension.mp3",
                  volume: 0.15,
                },
              ],
            },
            {
              delay: 3,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#0a0c14",
                    transition: 2,
                  },
                },
              ],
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
              type: "playSound",
              src: "/assets/audio/sfx-heartbeat.mp3",
              volume: 0.35,
            },
            {
              type: "atmosphere",
              atmosphere: {
                backgroundColor: "#04060c",
                transition: 3,
              },
            },
            { type: "haptic", pattern: "light" },
          ],
          timers: [
            {
              delay: 2,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-tension.mp3",
                  volume: 0.25,
                },
              ],
            },
            {
              delay: 3,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-heartbeat.mp3",
                  volume: 0.4,
                },
              ],
            },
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
            {
              type: "playSound",
              src: "/assets/audio/sfx-glass.mp3",
              volume: 0.35,
            },
            { type: "haptic", pattern: "heavy" },
          ],
          timers: [
            {
              delay: 1.5,
              effects: [
                { type: "haptic", pattern: "medium" },
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-heartbeat.mp3",
                  volume: 0.45,
                },
              ],
            },
            {
              delay: 2.5,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#12141e",
                    opacity: 1,
                    transition: 2,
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
              fadeOut: 3,
            },
            {
              type: "playSound",
              src: "/assets/audio/sfx-wind.mp3",
              volume: 0.3,
            },
            {
              type: "playSound",
              src: "/assets/audio/sfx-waves.mp3",
              volume: 0.25,
            },
          ],
          style: {
            color: "#a0a8b8",
            fontWeight: "400",
          },
          timers: [
            {
              delay: 2,
              effects: [
                {
                  type: "atmosphere",
                  atmosphere: {
                    backgroundColor: "#0e1018",
                    transition: 3,
                  },
                },
              ],
            },
          ],
        },
        {
          id: "ch3-p5",
          text: "You understood then why the keeper had left the door open. Not as an invitation, but as permission\u2014to leave, while leaving was still possible. You descended the iron stairs without looking back. The light followed you all the way to the shore.",
          onEnter: [
            {
              type: "playSound",
              src: "/assets/audio/sfx-footstep.mp3",
              volume: 0.15,
            },
            {
              type: "atmosphere",
              atmosphere: {
                backgroundColor: "#0a0c10",
                opacity: 1,
                transition: 4,
              },
            },
            { type: "haptic", pattern: "medium" },
          ],
          timers: [
            {
              delay: 1,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-footstep.mp3",
                  volume: 0.12,
                },
              ],
            },
            {
              delay: 2,
              effects: [
                {
                  type: "playSound",
                  src: "/assets/audio/sfx-footstep.mp3",
                  volume: 0.1,
                },
              ],
            },
          ],
          onExit: [
            {
              type: "stopSound",
              src: "/assets/audio/sfx-wind.mp3",
              fadeOut: 4,
            },
            {
              type: "stopSound",
              src: "/assets/audio/sfx-waves.mp3",
              fadeOut: 4,
            },
            {
              type: "changeMusic",
              src: "/assets/audio/theme-dark.mp3",
              crossfade: 5,
            },
          ],
        },
      ],
    },
  ],
};
