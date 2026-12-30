// All the words on the site live here, so you can change them in one place.

export const site = {
  name: "B2G",
  title: "B2G | Technology for government classrooms and field teams",
  description:
    "B2G is how i3w.ai works with government: VR lessons, learning tools, nutrition tracking, and WhatsApp support for the people who use them.",
  // Placeholder. Replace with the address you want people to write to.
  email: "hello@example.com",
  contactLabel: "Talk to us",
};

export const hero = {
  line: "Technology for government classrooms and field teams.",
};

export const intro =
  "B2G is how i3w.ai works with government. We build the tools, set them up in classrooms and field offices, and stay on call when something breaks.";

export const projects = {
  heading: "Projects",
  body: "Four products, built for government departments and used by teachers, children and field workers.",
  // `theme` picks the strip colour: theme-night, theme-sun, theme-peach or theme-white.
  items: [
    {
      name: "Anganwadi VR",
      audience: "For Anganwadi centres",
      body: "Virtual reality lessons for young children. The teacher runs the class from a tablet while the children watch in headsets.",
      points: [
        "Works with no internet",
        "One tablet runs the whole class",
        "Lessons are loaded on the headset",
      ],
      theme: "theme-night",
    },
    {
      name: "German AI",
      audience: "For Zilla Parishad schools",
      body: "A German-language course for school teachers and their students, led by a friendly mascot called Mitthu.",
      points: [
        "Lessons and an adaptive quiz for students",
        "Weekly tests and reports for teachers",
        "Teachers create logins for their own classes",
      ],
      theme: "theme-sun",
    },
    {
      name: "Poshan AI",
      audience: "For nutrition programmes",
      body: "Tracks how children are growing, so field workers can spot a child who is falling behind and act early.",
      points: [
        "Growth scores for every child",
        "Shows each child's progress over time",
        "Flags the children who need attention",
      ],
      theme: "theme-peach",
    },
    {
      name: "WhatsApp Support",
      audience: "For every B2G product",
      body: "Field workers report a problem by sending a WhatsApp message. Our admin sees it as a ticket and replies on the same chat.",
      points: [
        "No new app to install",
        "Photos and video welcome",
        "Works in the user's own language",
      ],
      theme: "theme-white",
    },
  ],
};

export const statement = ["Built for government.", "Used in the field."];

// A "trigger" is the event that starts a flow. Step 1 of each flow is its trigger.
export const business = {
  heading: "How B2G works",
  body: "The big picture, from the first request to daily use.",
  triggerLabel: "Trigger: the flow starts here",
  steps: [
    {
      name: "A department asks",
      body: "A government department comes to us with a need, such as better teaching in Anganwadi centres or tracking child nutrition.",
    },
    {
      name: "We build and set up",
      body: "We build the tool, load it on the devices, and create logins for every centre or school.",
    },
    {
      name: "People use it daily",
      body: "Teachers, children and field workers use it as part of their normal working day.",
    },
    {
      name: "We stay on call",
      body: "When something breaks, one WhatsApp message reaches our support desk. That flow is next.",
    },
  ],
};

export const support = {
  heading: "What happens when someone needs help",
  body: "The support flow, step by step. It runs on WhatsApp because every field worker already has it.",
  triggerLabel: "Trigger: the flow starts here",
  steps: [
    {
      name: "A field worker sends a WhatsApp message",
      body: "Any message to the support number starts the flow. There is no app to install and no form to find.",
    },
    {
      name: "The bot asks a few short questions",
      body: "Language, product, name, centre, and the type of problem. They can add photos or video, then tap Done.",
    },
    {
      name: "A ticket is created",
      body: "The ticket gets a number and appears on the admin dashboard right away. The worker gets a confirmation on WhatsApp.",
    },
    {
      name: "The admin fixes the problem",
      body: "The admin opens the ticket, sees the whole chat with its photos, marks it in progress, and writes the answer.",
    },
    {
      name: "The answer reaches their phone",
      body: "The fix goes back on WhatsApp in the worker's language. The ticket closes only when the message is delivered.",
    },
  ],
};

// The example chat beside the support steps. `step` ties each message to a
// step above, so it appears when that step is reached. The chat is made up.
export const supportChat = {
  title: "B2G Support",
  caption: "Example chat",
  messages: [
    { step: 1, from: "worker", text: "Hello, the headset in our centre will not start." },
    { step: 2, from: "bot", text: "Sorry to hear that. Which product is this about?" },
    { step: 2, from: "worker", text: "Anganwadi VR" },
    { step: 2, from: "worker", text: "The screen stays black.", photo: true },
    { step: 3, from: "bot", text: "Thank you. Ticket TKT-0042 is created. We are on it." },
    { step: 4, from: "note", text: "Admin marked the ticket In progress" },
    { step: 5, from: "bot", text: "Fixed: hold the power button for 10 seconds to restart it. Reply here if it happens again.", meta: "Delivered" },
    { step: 5, from: "note", text: "Ticket closed" },
  ],
} as const;

export const closing = {
  heading: "Bring B2G to your department.",
  body: "Tell us what your centres, schools or field teams need.",
};
