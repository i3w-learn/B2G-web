// All the words on the site live here, so you can change them in one place.

export const site = {
  name: "B2G",
  title: "B2G | Technology for government classrooms and field teams",
  description:
    "B2G is how i3w.ai works with government: VR lessons, learning tools, nutrition tracking, and WhatsApp support for the people who use them.",
};

export const hero = {
  line: "Technology for government classrooms and field teams.",
};

// The site reads as one story. It opens with these lines, then goes through
// the four chapters below, and finishes with `closing`.
export const story = {
  opening: [
    "A government plan is made in an office. The real work happens far away, in a village classroom or a field centre.",
    "B2G is how i3w.ai connects the two. This is how it goes, in four chapters.",
  ],
  // A "trigger" is the event that starts a flow. Chapter 1 is the trigger for
  // the whole story. Chapter 4 has its own trigger: one WhatsApp message.
  chapters: [
    {
      id: "chapter-1",
      name: "A department asks",
      body: "Every project begins the same way. A government department comes to us with something it wants to fix.",
      triggerLabel: "Trigger: the story starts here",
    },
    {
      id: "chapter-2",
      name: "We build and set up",
      body: "For each need we build a tool, load it on the devices, and create logins for every centre or school. These are the four we have built so far.",
    },
    {
      id: "chapter-3",
      name: "People use it every day",
      body: "Then it becomes part of the normal working day for teachers, children and field workers.",
    },
    {
      id: "chapter-4",
      name: "We stay on call",
      body: "One day a headset will not start. This is what happens next. It runs on WhatsApp because every field worker already has it.",
      triggerLabel: "Trigger: the support flow starts here",
    },
  ],
  needsHeading: "What the department needs",
  answersHeading: "What it becomes",
} as const;

// Chapter 3: three moments from an ordinary day, one for each product in use.
export const day = [
  {
    time: "Morning",
    body: "In an Anganwadi centre the children put on headsets. The teacher starts the lesson from a tablet.",
  },
  {
    time: "Midday",
    body: "In a Zilla Parishad school a class practises German with Mitthu, then takes the weekly test.",
  },
  {
    time: "Afternoon",
    body: "A field worker records a child's height and weight, and sees which children need attention.",
  },
];

export const projects = {
  // `need` is the request that started the project. It is shown in chapter 1.
  // `theme` picks the card colour: theme-night, theme-sun, theme-peach or theme-white.
  // `art` picks the card's moving picture: headset, words, growth or chat.
  items: [
    {
      name: "Anganwadi VR",
      need: "Young children should get lessons they will remember.",
      audience: "For Anganwadi centres",
      body: "Virtual reality lessons for young children. The teacher runs the class from a tablet while the children watch in headsets.",
      points: [
        "Works with no internet",
        "One tablet runs the whole class",
        "Lessons are loaded on the headset",
      ],
      theme: "theme-night",
      art: "headset",
    },
    {
      name: "German AI",
      need: "Students in district schools should get the chance to learn German.",
      audience: "For Zilla Parishad schools",
      body: "A German-language course for school teachers and their students, led by a friendly mascot called Mitthu.",
      points: [
        "Lessons and an adaptive quiz for students",
        "Weekly tests and reports for teachers",
        "Teachers create logins for their own classes",
      ],
      theme: "theme-sun",
      art: "words",
    },
    {
      name: "Poshan AI",
      need: "We need to know which child is not growing well, before it is too late.",
      audience: "For nutrition programmes",
      body: "Tracks how children are growing, so field workers can spot a child who is falling behind and act early.",
      points: [
        "Growth scores for every child",
        "Shows each child's progress over time",
        "Flags the children who need attention",
      ],
      theme: "theme-peach",
      art: "growth",
    },
    {
      name: "WhatsApp Support",
      need: "When a device stops working, the centre should not have to wait.",
      audience: "For every B2G product",
      body: "Field workers report a problem by sending a WhatsApp message. Our admin sees it as a ticket and replies on the same chat.",
      points: [
        "No new app to install",
        "Photos and video welcome",
        "Works in the user's own language",
      ],
      theme: "theme-white",
      art: "chat",
    },
  ],
} as const;

export const statement = ["Built for government.", "Used in the field."];

export const support = {
  // `icon` picks the round icon for the step: message, questions, ticket, fix or done.
  steps: [
    {
      name: "A field worker sends a WhatsApp message",
      icon: "message",
      body: "Any message to the support number starts the flow. There is no app to install and no form to find.",
    },
    {
      name: "The bot asks a few short questions",
      icon: "questions",
      body: "Language, product, name, centre, and the type of problem. They can add photos or video, then tap Done.",
    },
    {
      name: "A ticket is created",
      icon: "ticket",
      body: "The ticket gets a number and appears on the admin dashboard right away. The worker gets a confirmation on WhatsApp.",
    },
    {
      name: "The admin fixes the problem",
      icon: "fix",
      body: "The admin opens the ticket, sees the whole chat with its photos, marks it in progress, and writes the answer.",
    },
    {
      name: "The answer reaches their phone",
      icon: "done",
      body: "The fix goes back on WhatsApp in the worker's language. The ticket closes only when the message is delivered.",
    },
  ],
} as const;

// The example chat on the phone. `step` ties each message to a step above, so
// it is sent when that step is reached. "worker" messages are typed and sent
// from this phone, "bot" messages are our replies. The chat is made up.
export const supportChat = {
  title: "B2G Support",
  messages: [
    { step: 1, from: "worker", text: "Hello, the headset in our centre will not start." },
    { step: 2, from: "bot", text: "Sorry to hear that. Which product is this about?" },
    { step: 2, from: "worker", text: "Anganwadi VR" },
    { step: 2, from: "worker", text: "The screen stays black.", photo: true },
    { step: 3, from: "bot", text: "Thank you. Ticket TKT-0042 is created. We are on it." },
    { step: 4, from: "note", text: "Admin marked the ticket In progress" },
    { step: 5, from: "bot", text: "Fixed: hold the power button for 10 seconds to restart it. Reply here if it happens again." },
    { step: 5, from: "note", text: "Ticket closed" },
  ],
} as const;

export const closing = {
  // The last line of the story, before the invitation.
  ending: "The ticket closes. The lesson carries on.",
  heading: "Start the next story.",
  body: "Tell us what your centres, schools or field teams need. That becomes chapter one.",
};
