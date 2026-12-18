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
      areaPenalty: 0.35,
      strongScore: 2.5,
      weakScore: 1.5,
      leadRatio: 0.5,
      alsoPossibleRatio: 0.5,
      maxQuestions: 3,
      keywordWeight: 1.5,
      phraseCap: 6,
      aiWeight: 5,
      starterQuestions: ["q_area", "q_look"],
      popularIds: ["1", "5", "19"]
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
      id: "q_area",
      text: "Where is your worry mostly?",
      relevantTo: ["1","2","3","4","5","6","7","8","9","10","11","12","13","14","15","16","17","18","19","20"],
      skipIfArea: true,
      skipIfTags: ["red_bumps", "pus_bumps", "blackheads", "deep_painful", "flat_dark_marks", "dents_scars", "oily_shiny", "dry_flaky", "dark_velvety", "dark_underarm_neck", "stretch_lines", "eyes_dark", "lips", "smell", "face_puffy", "hairline_thin", "belly", "height_worry", "slouch", "too_thin", "weight_worry", "puberty_changes"],
      options: [
        { label: "My face", add: {}, boost: { "group:Face": 1.5 } },
        { label: "Skin or hair on my body or head", add: {}, boost: { "group:Skin and hair": 1.5 } },
        { label: "My body shape, size or height", add: {}, boost: { "group:Body": 1.5 } }
      ]
    },
    {
      id: "q_look",
      text: "What does it look or feel like?",
      relevantTo: ["1","5","6","7","8","9","10","11","13","14","15"],
      skipIfTags: ["red_bumps", "pus_bumps", "blackheads", "deep_painful", "flat_dark_marks", "dents_scars", "oily_shiny", "dry_flaky", "dark_velvety", "dark_underarm_neck", "stretch_lines", "eyes_dark", "lips", "smell", "face_puffy", "hairline_thin", "belly", "height_worry", "slouch", "too_thin", "weight_worry", "puberty_changes"],
      options: [
        { label: "Spots or bumps", add: { red_bumps: 1 } },
        { label: "Dark patches or marks", add: { flat_dark_marks: 1, dark_underarm_neck: 1 } },
        { label: "Dry, rough or oily skin", add: { dry_flaky: 1, oily_shiny: 1 } },
        { label: "Around my eyes or lips", add: { eyes_dark: 1, lips: 1 } },
        { label: "Smell or sweating", add: { smell: 1 } },
        { label: "Just itchy or sore, nothing much to see", add: { itchy: 1 } },
        { label: "Something else", add: {} }
      ]
    },
    {
      id: "q_eyes_or_lips",
      text: "Which one bothers you more?",
      relevantTo: ["8", "9"],
      needs: ["eyes_dark", "lips"],
      options: [
        { label: "The skin under my eyes", add: { eyes_dark: 2 } },
        { label: "My lips", add: { lips: 2 } }
      ]
    },
    {
      id: "q_belly_or_weight",
      text: "Which sounds closest to you?",
      relevantTo: ["2", "19", "18"],
      needs: ["belly", "weight_worry", "too_thin"],
      options: [
        { label: "My belly sticks out", add: { belly: 1 } },
        { label: "I feel too big or heavy overall", add: { weight_worry: 1 } },
        { label: "I feel too thin or cannot gain weight", add: { too_thin: 1 } },
        { label: "None of these", add: {} }
      ]
    },
    {
      id: "q_height_changes",
      text: "Which sounds closest to you?",
      relevantTo: ["3", "20", "12", "17"],
      needs: ["height_worry", "puberty_changes", "stretch_lines", "slouch"],
      options: [
        { label: "I worry about my height", add: { height_worry: 1 } },
        { label: "My body is changing (voice, chest, periods, body hair)", add: { puberty_changes: 1 } },
        { label: "I have lines or streaks on my skin", add: { stretch_lines: 1 } },
        { label: "My shoulders round forward or I slouch", add: { slouch: 1 } },
        { label: "None of these", add: {} }
      ]
    },
    {
      id: "q_dark_spots_type",
      text: "About the dark spots: are they tiny dots inside your pores, or flat patches where pimples used to be?",
      relevantTo: ["1", "5"],
      needs: ["blackheads", "flat_dark_marks"],
      skipIfTags: ["blackheads", "flat_dark_marks"],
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
      needs: ["red_bumps", "pus_bumps", "deep_painful"],
      skipIfTags: ["deep_painful"],
      options: [
        { label: "Yes", add: { deep_painful: 1, pus_bumps: 1 } },
        { label: "No", add: {} },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_shave",
      text: "Did the bumps start after you shaved, waxed or got a haircut there?",
      relevantTo: ["10", "1", "11"],
      needs: ["red_bumps", "pus_bumps", "bumps_after_shaving"],
      skipIfTags: ["bumps_after_shaving"],
      areasAny: ["beard", "neck", "underarm", "limbs", "private", "scalp"],
      options: [
        { label: "Yes", add: { bumps_after_shaving: 2 } },
        { label: "No", add: {}, sub: { "10": 2 } },
        { label: "No, I do not remove hair there", add: {}, sub: { "10": 2 } }
      ]
    },
    {
      id: "q_location",
      text: "Where is it mostly?",
      relevantTo: ["1", "11", "13", "16"],
      skipIfArea: true,
      needs: ["red_bumps", "pus_bumps", "flat_dark_marks", "dark_velvety", "hairline_thin"],
      options: [
        { label: "Face", add: {}, boost: { "group:Face": 1 } },
        { label: "Back, chest or shoulders", add: { back_chest: 2 } },
        { label: "Underarms or neck", add: { dark_underarm_neck: 2 } },
        { label: "Hairline or scalp", add: { hairline_thin: 2 } }
      ]
    },
    {
      id: "q_oily",
      text: "Does your face turn shiny or greasy within a few hours of washing it?",
      relevantTo: ["6", "1"],
      needs: ["oily_shiny", "red_bumps", "pus_bumps", "blackheads"],
      skipIfTags: ["oily_shiny"],
      areasAny: ["face", "beard"],
      options: [
        { label: "Yes", add: { oily_shiny: 2 } },
        { label: "No", add: {}, sub: { "6": 2 } },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_dry",
      text: "Does your skin feel tight, rough or flaky?",
      relevantTo: ["7", "6"],
      needs: ["dry_flaky", "itchy"],
      skipIfTags: ["dry_flaky"],
      options: [
        { label: "Yes", add: { dry_flaky: 2 } },
        { label: "No", add: {}, sub: { "7": 2 } },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_itchy",
      text: "Is the skin itchy?",
      relevantTo: ["7", "10"],
      needs: ["dry_flaky", "red_bumps", "bumps_after_shaving"],
      skipIfTags: ["itchy"],
      options: [
        { label: "Yes", add: { itchy: 1 } },
        { label: "No", add: {} }
      ]
    },
    {
      id: "q_cream",
      text: "Have you used any lightening, bleaching or toning creams?",
      relevantTo: ["15", "5", "4"],
      needs: ["flat_dark_marks", "dark_velvety", "using_lightening", "face_puffy"],
      skipIfTags: ["using_lightening"],
      options: [
        { label: "Yes", add: { using_lightening: 2 } },
        { label: "No", add: {}, sub: { "15": 2 } }
      ]
    },
    {
      id: "q_velvety",
      text: "Are the dark patches thick or velvety when you touch them?",
      relevantTo: ["13"],
      needs: ["dark_underarm_neck", "dark_velvety"],
      skipIfTags: ["dark_velvety"],
      options: [
        { label: "Yes", add: { dark_velvety: 2 } },
        { label: "No", add: {}, sub: { "13": 1 } },
        { label: "Not sure", add: {} }
      ]
    },
    {
      id: "q_tight_styles",
      text: "Do you wear tight braids or wigs, or use heat or chemicals on your hair?",
      relevantTo: ["16"],
      needs: ["hairline_thin", "tight_styles"],
      skipIfTags: ["tight_styles"],
      options: [
        { label: "Yes", add: { tight_styles: 2 } },
        { label: "No", add: {}, sub: { "16": 1 } }
      ]
    },
    {
      id: "q_after_pimples",
      text: "Did the marks show up after pimples healed?",
      relevantTo: ["5", "1"],
      needs: ["flat_dark_marks", "dents_scars"],
      options: [
        { label: "Yes", add: { flat_dark_marks: 1 } },
        { label: "No", add: {} },
        { label: "Not sure", add: {} }
      ]
    }
  ],
  // Extra words and phrases for matching, including Nigerian English and Pidgin. Format: [phrase, weight].
  // Weight 3 to 4 = clear sign, 2 = fair sign, 1 to 1.5 = weak sign. Plurals and small typos are handled by the code.
  phrases: {
    "1": [["acne", 3], ["spot on face", 2], ["bump on face", 2.5], ["bump on forehead", 2.5], ["bump on cheek", 2.5], ["bump on chin", 2.5], ["red spot", 2], ["red bump", 2.5], ["break out", 2.5], ["boil", 2], ["rash on face", 1], ["face scatter", 1.5], ["whitehead", 3], ["blackhead", 3], ["pimple dey", 3], ["face full of spot", 2.5]],
    "2": [["belle", 3], ["belly", 3], ["pot belly", 4], ["big stomach", 3.5], ["big belly", 3.5], ["fat stomach", 3.5], ["stomach too big", 3.5], ["tummy", 3], ["flat stomach", 2.5], ["belly stick out", 4], ["love handle", 3], ["lose belly", 3], ["bloated", 1.5], ["abs", 1.5], ["stomach", 2]],
    "3": [["height", 3], ["short", 1.5], ["too short", 3], ["i am short", 3], ["shorter than", 3], ["tall", 1], ["grow taller", 4], ["not growing", 3], ["no grow", 2], ["no dey grow", 3.5], ["stop growing", 3], ["small for my age", 3.5], ["late bloomer", 3], ["shortest", 2.5], ["dey short", 3], ["taller than", 3.5], ["still grow", 3], ["will i grow", 3.5], ["5ft", 2.5]],
    "4": [["puffy cheek", 4], ["chubby cheek", 4], ["round face", 4], ["fat face", 3.5], ["face fat", 3.5], ["big cheek", 3.5], ["cheek big", 3.5], ["cheek fat", 3.5], ["swollen face", 2.5], ["face swell", 3], ["face swollen", 2.5], ["moon face", 4], ["face too round", 4], ["full face", 2], ["face puffy", 3], ["puffy face", 3], ["face round", 3.5]],
    "5": [["dark mark", 3.5], ["dark spot", 3.5], ["black spot", 3.5], ["black mark", 3.5], ["mark on face", 3], ["marks on face", 3], ["scar", 3.5], ["pimple mark", 4], ["uneven tone", 3.5], ["uneven skin", 3], ["blemish", 3], ["discolor", 2.5], ["changing color", 2], ["patchy", 2], ["hole on face", 3], ["pit", 2.5], ["mark remain", 3], ["leave mark", 3], ["spot remain", 3], ["hyperpigmentation", 4], ["after pimple", 3.5], ["pimple heal", 3.5], ["healed", 1.5], ["heal", 1.5]],
    "6": [["oily", 4], ["greasy", 4], ["shiny", 3], ["shine", 3], ["face shine", 3.5], ["oil", 2.5], ["sebum", 3], ["oily face", 4], ["shine like oil", 4], ["forehead oily", 3.5], ["greasy forehead", 4]],
    "7": [["dry", 2.5], ["rough", 3], ["not smooth", 3.5], ["flaky", 3.5], ["peel", 3], ["peeled", 3], ["ashy", 3.5], ["tight face", 2.5], ["harmattan", 2.5], ["skin peel", 3.5], ["skin dry", 3.5], ["scaly", 3], ["crack skin", 2], ["dull skin", 2], ["rough face", 3.5], ["rough skin", 3.5], ["skin rough", 3.5], ["no smooth", 3.5], ["not soft", 3], ["skin hard", 2]],
    "8": [["dark circle", 4], ["eye bag", 4], ["under eye", 4], ["under my eye", 4], ["puffy eye", 4], ["tired eye", 3], ["panda", 4], ["swollen eye", 2.5], ["dark eye", 2.5], ["eye dey puff", 3.5], ["eye dey dark", 3.5], ["bag under", 3]],
    "9": [["lip", 3.5], ["dark lip", 4], ["chapped", 3.5], ["crack lip", 4], ["cracked lip", 4], ["lip dey dry", 4], ["pink lip", 3], ["lip peel", 4], ["lip dey peel", 4], ["black lip", 4]],
    "10": [["razor", 4], ["shave", 3.5], ["shaving", 3.5], ["ingrown", 4], ["beard bump", 4], ["after barb", 3.5], ["barb", 2], ["barber", 2], ["haircut bump", 4], ["bump after shave", 4.5], ["beard", 2], ["rash after shave", 4], ["bump on neck", 2.5]],
    "11": [["back acne", 4.5], ["bacne", 4.5], ["spot on back", 4], ["pimple on back", 4.5], ["bump on back", 4], ["back", 1.5], ["chest", 2], ["shoulder", 2], ["spot on chest", 4], ["spot on body", 3], ["bump on body", 3], ["body acne", 4.5], ["pimple on body", 4], ["pimple on chest", 4.5], ["spot on shoulder", 4], ["pimple dey my back", 4.5]],
    "12": [["stretch mark", 4.5], ["stretch line", 4.5], ["stripe", 2.5], ["streak", 2.5], ["line on skin", 3.5], ["white line", 3.5], ["line on thigh", 3.5], ["mark on thigh", 2.5], ["mark on hip", 2.5], ["line on hip", 3.5], ["tiger", 3.5], ["striae", 4], ["line on arm", 3], ["line on breast", 3.5], ["purple line", 3.5]],
    "13": [["dark neck", 4.5], ["dark underarm", 4.5], ["dark armpit", 4.5], ["black neck", 4.5], ["black armpit", 4.5], ["black underarm", 4.5], ["neck dey black", 4.5], ["neck don black", 4.5], ["armpit dey black", 4.5], ["underarm", 2.5], ["armpit", 2], ["velvety", 3.5], ["dark knee", 3], ["dark elbow", 3], ["dark thigh", 2.5], ["dirty neck", 3.5], ["neck look dirty", 3.5], ["dark patch on neck", 4.5], ["armpit are black", 4.5]],
    "14": [["smell", 3.5], ["odor", 3.5], ["stink", 3.5], ["sweat", 3.5], ["sweaty", 3.5], ["body dey smell", 4.5], ["armpit smell", 4.5], ["smelly", 3.5], ["bo", 2.5], ["perspire", 3.5], ["sweat a lot", 4], ["wet armpit", 3], ["body odor", 4.5], ["i dey sweat", 4]],
    "15": [["bleach", 4], ["bleached", 4], ["lighten", 4], ["lightened", 4], ["whiten", 3.5], ["whitened", 3.5], ["toning", 4], ["skin lightening", 4.5], ["mix cream", 4], ["cream", 1.5], ["promixing", 4.5], ["hydroquinone", 4.5], ["steroid cream", 4], ["organic cream", 4], ["mercury", 4], ["want to be fair", 3.5], ["become fair", 3.5], ["fairer", 3], ["fair skin", 2], ["light skin", 2], ["be light", 2], ["cream spoil", 4], ["cream turned", 3.5], ["whitening cream", 4.5], ["lightening cream", 4.5]],
    "16": [["edge", 4], ["hairline", 4], ["thinning", 3.5], ["hair break", 4], ["breakage", 4], ["bald", 3.5], ["balding", 3.5], ["hair loss", 4], ["lose hair", 4], ["losing hair", 4], ["hair fall", 4], ["hair dey fall", 4.5], ["hair dey comot", 4.5], ["edge don fall", 4.5], ["recede", 3.5], ["hair", 1.5], ["scalp", 1.5], ["traction", 4], ["alopecia", 4], ["hair no dey grow", 3.5], ["hair not growing", 3.5], ["edge gone", 4.5], ["lost my edge", 4.5], ["hair dey thin", 4]],
    "17": [["posture", 4.5], ["slouch", 4.5], ["hunch", 4.5], ["bent back", 4.5], ["round shoulder", 4.5], ["back dey bend", 4.5], ["bend", 2], ["tech neck", 4], ["sit straight", 3.5], ["curved back", 3.5], ["stoop", 3.5], ["crooked back", 3.5], ["shoulder dey bend", 4.5], ["shoulder drop", 4], ["shoulder forward", 4], ["sit up straight", 4]],
    "18": [["too thin", 4.5], ["skinny", 4.5], ["underweight", 4.5], ["lanky", 3.5], ["bony", 4.5], ["cannot gain weight", 5], ["cant gain weight", 5], ["no fit gain weight", 5], ["no gain weight", 4.5], ["look skinny", 4.5], ["too slim", 4], ["no flesh", 4], ["call me stick", 4.5], ["stick", 2], ["thin body", 4], ["no fit put on weight", 5], ["cant put on weight", 5], ["put on weight", 3.5], ["no matter how much i eat", 3.5], ["rib show", 4], ["ribs show", 4], ["no fit add weight", 5]],
    "19": [["fat", 3], ["overweight", 4.5], ["weight", 2.5], ["feel big", 3.5], ["too big", 2], ["body shape", 3.5], ["body image", 3.5], ["hate my body", 4], ["chubby", 2.5], ["plus size", 2.5], ["lose weight", 3.5], ["weight loss", 3.5], ["slim", 2.5], ["dont like how i look", 3], ["ugly", 2], ["feel insecure", 2.5], ["body dey big", 3.5], ["my body big", 3.5], ["feel huge", 4], ["i am huge", 3.5], ["hate how i look", 3.5]],
    "20": [["puberty", 4.5], ["voice crack", 4.5], ["voice breaking", 4.5], ["voice change", 4], ["period", 3.5], ["menstruation", 4], ["body hair", 3.5], ["pubic hair", 4], ["breast", 3.5], ["chest grow", 4.5], ["chest dey grow", 4.5], ["growing pain", 3.5], ["growth spurt", 2.5], ["body changing", 3.5], ["body dey change", 4], ["armpit hair", 3.5], ["wet dream", 4], ["start puberty", 4.5], ["hair on chest", 3.5], ["hair on chin", 3.5], ["hair on face", 3], ["facial hair", 3.5], ["first period", 4.5], ["hair under my arm", 3.5], ["hair under arm", 3.5], ["voice break", 4.5], ["chest paining", 2.5]]
  },
  // Worries this app does not cover. Used only when nothing else matches.
  outOfScopePhrases: [
    "nose", "nose shape", "wide nose", "big nose", "flat nose", "crooked nose", "nose too", "teeth", "tooth", "crooked teeth",
    "ears", "ear", "eyebrows", "eyebrow", "nails", "toenail", "feet", "foot", "knees shape", "legs shape", "bow legs",
    "bow leg", "longer leg", "breast size", "penis", "private part", "vagina", "dandruff"
  ],
  // Body areas the matcher looks for in the text. A concern is only a good fit where it can actually appear.
  areaWords: {
    face: ["face", "forehead", "cheek", "temple", "nose"],
    beard: ["chin", "jaw", "jawline", "beard", "moustache", "mustache", "sideburns", "upper lip"],
    eyes: ["eye", "eyes", "eyelid", "eyelids"],
    lips: ["lip", "lips"],
    scalp: ["scalp", "hairline", "edges", "head", "hair"],
    neck: ["neck", "nape"],
    underarm: ["armpit", "armpits", "underarm", "underarms"],
    back_chest: ["back", "chest", "shoulder", "shoulders", "breast", "breasts"],
    trunk: ["belly", "belle", "stomach", "tummy", "waist", "hip", "hips", "abdomen"],
    limbs: ["leg", "legs", "thigh", "thighs", "arm", "arms", "hand", "hands", "finger", "fingers", "foot", "feet", "knee", "knees", "elbow", "elbows", "calf", "ankle", "shin"],
    private: ["groin", "private part", "pubic", "bikini", "buttocks", "butt", "bum"]
  },
  // Where each concern can show up. A concern that is not listed fits any area.
  concernAreas: {
    "1": ["face", "beard"],
    "2": ["trunk"],
    "4": ["face"],
    "5": ["face", "beard", "back_chest", "neck", "limbs"],
    "6": ["face", "beard"],
    "8": ["eyes", "face"],
    "9": ["lips"],
    "10": ["beard", "neck", "underarm", "limbs", "private", "scalp"],
    "11": ["back_chest"],
    "12": ["trunk", "limbs", "back_chest"],
    "13": ["neck", "underarm", "limbs"],
    "16": ["scalp"]
  },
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
    noMatch: "I did not catch that yet. Tell me a bit more, such as where it is, what it looks like and how long you have had it.",
    strong: "It sounds like",
    weak: "I am not fully sure yet. These are the closest matches.",
    none: "I could not tell what this is yet. These are some of the worries people ask about most.",
    moreDetail: "A few more words help, such as where it is, what it looks like and how long you have had it.",
    outOfScope: "I do not have information on that yet. I cover skin, hair and body worries such as pimples, dark marks, thinning edges, posture and weight. If it bothers you or hurts, a doctor or pharmacist can help.",
    skip: "Skip this question",
    cantMatch: "I could not match that to anything I cover, and I would rather say so than guess. I cover things like pimples, dark marks, thinning edges, posture and weight. If it itches, hurts or keeps spreading, a doctor or pharmacist can look at it.",
    areaMismatch: "This usually shows up somewhere else, so I am not sure it fits where you have it."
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
