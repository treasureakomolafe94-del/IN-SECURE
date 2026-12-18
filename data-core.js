window.IS_CORE = {
  meta: {
    name: "In Secure",
    disclaimer: "Educational information only. This is not a diagnosis or medical advice."
  },
  config: {
    ageMin: 13,
    ageMax: 30,
    emergencyNumber: { value: "112" },
    helplineDirectory: "https://findahelpline.com",
    helplines: [
      { label: "Safe Place Nigeria (24/7, toll-free)", contact: "0800 800 2000" },
      { label: "SURPIN, suicide prevention (24/7, toll-free)", contact: "0800 078 7746" },
      { label: "Mentally Aware Nigeria Initiative, MANI (weekdays 9am to 5pm, call or text)", contact: "0809 111 6264, WhatsApp 0916 841 7413" },
      { label: "Lagos Lifeline (open to anyone in Nigeria)", contact: "0700 000 6463" }
    ],
    planDaysDefault: 14,
    matching: {
      minScore: 2,
      highShare: 0.5,
      alsoPossibleShare: 0.2,
      maxQuestions: 3,
      starterQuestions: ["q_location", "q_oily", "q_dry"]
    }
  },
  tags: [
    { id: "red_bumps", label: "Red or pink bumps", aliases: ["red bumps", "red spots", "pimples", "pimple", "zits", "breakouts", "bumps", "stamps"] },
    { id: "pus_bumps", label: "Pimples with pus or whiteheads", aliases: ["pus", "whiteheads", "whitehead", "pustules"] },
    { id: "blackheads", label: "Tiny black dots in pores", aliases: ["blackheads", "blackhead", "black dots"] },
    { id: "deep_painful", label: "Deep or painful lumps", aliases: ["painful lumps", "deep pimples", "cysts", "cyst", "nodules", "painful bumps"] },
    { id: "flat_dark_marks", label: "Flat dark spots left after pimples", aliases: ["dark spots", "dark marks", "black spots", "black marks", "pimple marks", "hyperpigmentation", "already black", "turned black"] },
    { id: "dents_scars", label: "Dents or raised scars", aliases: ["scars", "scar", "pits", "dents", "holes", "craters", "keloid"] },
    { id: "oily_shiny", label: "Oily or shiny skin", aliases: ["oily", "greasy", "shiny face", "shiny", "sebum"] },
    { id: "dry_flaky", label: "Dry, tight or flaky skin", aliases: ["dry skin", "flaky", "peeling", "ashy", "tight skin", "harmattan"] },
    { id: "itchy", label: "Itchy skin", aliases: ["itchy", "itch", "itching"] },
    { id: "bumps_after_shaving", label: "Bumps after shaving", aliases: ["after shaving", "shaving", "razor", "ingrown", "razor bumps"] },
    { id: "back_chest", label: "On the back, chest or shoulders", aliases: ["back", "chest", "shoulders", "bacne"] },
    { id: "dark_velvety", label: "Thick, velvety dark patch", aliases: ["velvety", "thick dark", "thick patches"] },
    { id: "dark_underarm_neck", label: "Dark underarms or neck", aliases: ["underarm", "underarms", "armpit", "armpits", "dark neck"] },
    { id: "stretch_lines", label: "Stretch lines or streaks", aliases: ["stretch marks", "stretch lines", "stripes", "streaks"] },
    { id: "lips", label: "Lip problems", aliases: ["lips", "lip"] },
    { id: "eyes_dark", label: "Dark or puffy under the eyes", aliases: ["dark circles", "eye bags", "under my eyes", "panda eyes", "puffy eyes"] },
    { id: "face_puffy", label: "Puffy or round face or cheeks", aliases: ["puffy cheeks", "swollen face", "chubby cheeks", "round face", "puffy face", "moon face", "baby fat"] },
    { id: "smell", label: "Body smell or heavy sweating", aliases: ["smell", "odour", "odor", "body odour", "sweat", "sweating", "stink", "stinks"] },
    { id: "using_lightening", label: "Using lightening or bleaching creams", aliases: ["bleaching", "lightening", "whitening cream", "toning", "promixing", "triple action", "organic cream", "mercury"] },
    { id: "hairline_thin", label: "Thinning edges or hair breakage", aliases: ["edges", "hairline", "thinning", "hair breakage", "hair breaking", "balding", "bald patch"] },
    { id: "tight_styles", label: "Tight styles, heat or chemicals on hair", aliases: ["tight braids", "braids", "wig", "wigs", "relaxer", "weave", "glue"] },
    { id: "belly", label: "Belly sticks out", aliases: ["belly", "belle", "pot belly", "tummy", "stomach", "love handles"] },
    { id: "height_worry", label: "Worried about height", aliases: ["height", "short", "tall", "grow taller", "stunted"] },
    { id: "slouch", label: "Slouching or rounded shoulders", aliases: ["slouch", "posture", "hunch", "hunchback", "bent back", "rounded shoulders"] },
    { id: "too_thin", label: "Worried about being too thin", aliases: ["too thin", "skinny", "underweight", "cannot gain weight", "lanky", "bony"] },
    { id: "weight_worry", label: "Worried about weight or body shape", aliases: ["fat", "overweight", "weight", "body shape", "feel big", "too big", "body image"] },
    { id: "puberty_changes", label: "Body changes like voice, chest or periods", aliases: ["puberty", "voice cracking", "chest growing", "periods", "body hair", "growing pains"] }
  ],
  questions: [
    {
      id: "q_dark_spots_type",
      text: "About the dark spots: are they tiny dots inside your pores, or flat patches where pimples used to be?",
      relevantTo: ["1", "5"],
      options: [
        { label: "Tiny dots inside pores", add: { blackheads: 1 } },
        { label: "Flat patches where pimples were", add: { flat_dark_marks: 1 } },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_painful",
      text: "Are any of the bumps deep, painful or full of pus?",
      relevantTo: ["1", "10", "11"],
      options: [
        { label: "Yes", add: { deep_painful: 1, pus_bumps: 1 } },
        { label: "No", add: {} },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_shave",
      text: "Do the bumps appear where you shave, or soon after you shave?",
      relevantTo: ["10", "1", "11"],
      options: [
        { label: "Yes", add: { bumps_after_shaving: 2 } },
        { label: "No", add: {} },
        { label: "I do not shave", add: {} }
      ]
    },
    {
      id: "q_location",
      text: "Where is it mostly?",
      relevantTo: ["1", "11", "13", "16"],
      options: [
        { label: "Face", add: {} },
        { label: "Back, chest or shoulders", add: { back_chest: 2 } },
        { label: "Underarms or neck", add: { dark_underarm_neck: 2 } },
        { label: "Hairline or scalp", add: { hairline_thin: 2 } }
      ]
    },
    {
      id: "q_oily",
      text: "Does your face turn shiny or greasy within a few hours of washing it?",
      relevantTo: ["6", "1"],
      options: [
        { label: "Yes", add: { oily_shiny: 2 } },
        { label: "No", add: {} },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_dry",
      text: "Does your skin feel tight, rough or flaky?",
      relevantTo: ["7", "6"],
      options: [
        { label: "Yes", add: { dry_flaky: 2 } },
        { label: "No", add: {} },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_itchy",
      text: "Is the skin itchy?",
      relevantTo: ["7", "10"],
      options: [
        { label: "Yes", add: { itchy: 1 } },
        { label: "No", add: {} }
      ]
    },
    {
      id: "q_cream",
      text: "Have you used any lightening, bleaching or toning creams?",
      relevantTo: ["15", "5", "4"],
      options: [
        { label: "Yes", add: { using_lightening: 2 } },
        { label: "No", add: {} }
      ]
    },
    {
      id: "q_velvety",
      text: "Are the dark patches thick or velvety when you touch them?",
      relevantTo: ["13"],
      options: [
        { label: "Yes", add: { dark_velvety: 2 } },
        { label: "No", add: {} },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_tight_styles",
      text: "Do you wear tight braids or wigs, or use heat or chemicals on your hair?",
      relevantTo: ["16"],
      options: [
        { label: "Yes", add: { tight_styles: 2 } },
        { label: "No", add: {} }
      ]
    },
    {
      id: "q_after_pimples",
      text: "Did the marks show up after pimples healed?",
      relevantTo: ["5", "1"],
      options: [
        { label: "Yes", add: { flat_dark_marks: 1 } },
        { label: "No", add: {} },
        { label: "Not sure", add: {} }
      ]
    }
  ],
  redFlagPhrases: [
    "cannot breathe",
    "can't breathe",
    "trouble breathing",
    "difficulty breathing",
    "trouble swallowing",
    "can't swallow",
    "swollen tongue",
    "one side of my face",
    "sudden swelling",
    "spreading redness",
    "eye pain",
    "can't see",
    "blurry vision",
    "blurred vision",
    "double vision",
    "vision loss",
    "vision changes",
    "severe pain",
    "bleeding",
    "fainted",
    "chest pain",
    "racing heart",
    "fever"
  ],
  distressPhrases: [
    "kill myself",
    "end my life",
    "want to die",
    "wanna die",
    "suicide",
    "suicidal",
    "hurt myself",
    "harm myself",
    "self harm",
    "no reason to live",
    "better off dead",
    "wish i was dead",
    "wish i wasn't alive",
    "don't want to be here",
    "can't go on",
    "hate myself so much",
    "kil myself",
    "kill my self",
    "end it all",
    "take my life",
    "give up on life",
    "i wan die",
    "i no wan live",
    "i feel lifeless",
    "i feel hopeless",
    "i feel worthless",
    "i feel empty inside"
  ],
  messages: {
    redFlag: "What you describe can need medical care soon. Please see a doctor or go to a clinic. If you struggle to breathe or swallow, or swelling is spreading fast, go to the nearest hospital or call the emergency number now.",
    distress: "What you are feeling matters, and you do not have to carry it alone. Please talk to someone you trust, or reach a helpline today. If you might hurt yourself, call the emergency number or go to the nearest hospital now.",
    noMatch: "I did not catch that yet. Pick an area below or tell me a bit more, such as where it is, what it looks like and how long you have had it."
  },
  nudges: [
    "Day {n} done. Skin changes slowly, so steady days matter.",
    "Checked in. That counts.",
    "Small steps add up over weeks.",
    "Done for today. Same again tomorrow.",
    "You kept to it today.",
    "Another day on the plan. Results take time, and that is normal.",
    "Logged. Keep it simple and consistent."
  ]
};
