window.IS_CONCERNS_1 = [
  {
    id: "1",
    slug: "acne",
    name: "Acne and pimples",
    group: "Face",
    keywords: ["acne", "pimples", "zits", "spots", "breakouts", "bumps", "whiteheads", "blackheads", "cysts"],
    common: "Very common in teens, driven by puberty hormones.",
    whatsGoing: "Oil and dead skin block pores, bacteria grow, and the skin gets inflamed. Puberty hormones increase oil production.",
    helps: [
      "Wash gently twice a day with a mild cleanser and lukewarm water.",
      "Use oil-free, non-comedogenic moisturizer and sunscreen.",
      "Use an over-the-counter acne product with salicylic acid or benzoyl peroxide as directed, in a thin layer over the whole acne-prone area, not just single spots.",
      "Benzoyl peroxide can bleach towels and clothes.",
      "Give one product 6 to 8 weeks before judging it."
    ],
    doesntWork: [
      "Popping or picking spots",
      "Toothpaste",
      "Scrubbing hard or using harsh soaps",
      "Washing more than twice a day",
      "Switching products every few days"
    ],
    timeline: "Fewer breakouts often show in 4 to 8 weeks. Full clearing can take months.",
    seeDoctor: "Deep painful lumps, scarring or dark marks, hot swollen skin, no improvement after 6 to 8 weeks of steady care, or acne that is hurting how you feel.",
    under18: "A doctor can prescribe stronger treatment. Involve a parent or guardian for a visit.",
    sources: [
      { name: "AAD", url: "https://www.aad.org/public/diseases/acne/diy/adult-acne-treatment" },
      { name: "AAD", url: "https://www.aad.org/public/diseases/acne/diy/skin-color" },
      { name: "NHS", url: "https://www.nhs.uk/conditions/acne/" }
    ],
    tagWeights: { red_bumps: 3, pus_bumps: 3, blackheads: 3, deep_painful: 2, oily_shiny: 1 },
    plan: {
      days: 14,
      morning: [
        "Wash your face gently with a mild cleanser and lukewarm water.",
        "Apply oil-free moisturizer, then sunscreen."
      ],
      night: [
        "Wash gently again.",
        "If you use an acne product, apply a thin layer over the whole area as directed on the pack."
      ],
      anytime: [
        "Do not pop or pick spots.",
        "Wash hats and caps regularly."
      ]
    }
  },
  {
    id: "2",
    slug: "belly-fat",
    name: "Belly fat",
    group: "Body",
    keywords: ["belly fat", "stomach", "tummy", "pot belly", "belle", "pouch", "love handles", "bloating"],
    common: "Yes. Puberty changes where the body stores fat.",
    whatsGoing: "Belly shape depends on genes, growth, sleep, stress and habits. Bloating or posture can also make the stomach stick out.",
    helps: [
      "Eat regular balanced meals, including breakfast.",
      "Choose water over sugary drinks.",
      "Move your body every day with something you enjoy, and include strength activities.",
      "Get enough sleep.",
      "Think healthy habits, not a quick fix."
    ],
    doesntWork: [
      "Sit-ups alone",
      "Waist trainers",
      "Detox teas",
      "Skipping meals",
      "Crash diets",
      "Slimming pills or teas"
    ],
    timeline: "Habits take months to show. Bloating can change within days.",
    seeDoctor: "Sudden big weight change, severe pain, lasting swelling, or worry about food or weight taking over your day.",
    under18: "No unguided strict dieting or adult calorie targets for growing teens. Focus on health and strength.",
    sources: [
      { name: "NHS", url: "https://www.nhs.uk/live-well/healthy-weight/" },
      { name: "NHS", url: "https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-children-and-young-people/" },
      { name: "Mayo Clinic", url: "https://www.mayoclinic.org/diseases-conditions/childhood-obesity/symptoms-causes/syc-20354827" }
    ],
    tagWeights: { belly: 3, weight_worry: 1 },
    plan: {
      days: 14,
      morning: [
        "Eat a proper breakfast."
      ],
      night: [
        "Get to bed on time so you sleep enough."
      ],
      anytime: [
        "Choose water instead of a sugary drink.",
        "Move your body today: walk, dance, play or do a sport.",
        "Eat regular balanced meals."
      ]
    }
  },
  {
    id: "3",
    slug: "height",
    name: "Height and growth",
    group: "Body",
    keywords: ["height", "short", "tall", "grow taller", "growth spurt", "late bloomer", "growth plates", "stunted"],
    common: "Yes. Teens grow at very different times.",
    whatsGoing: "Genes decide most of your height. Growth spurts happen in puberty and stop once the growth plates in the bones close.",
    helps: [
      "Get enough sleep.",
      "Eat balanced meals.",
      "Stay physically active.",
      "Keep good posture.",
      "Track your height over time on a growth chart, which is clearer than one measurement."
    ],
    doesntWork: [
      "Height pills or drops",
      "Stretching gadgets",
      "Hanging routines",
      "Hormones or supplements nobody prescribed"
    ],
    timeline: "Growth comes in spurts through puberty and stops when growth plates close.",
    seeDoctor: "Growth has slowed or stopped early, you are much shorter or taller than your family, puberty seems very late or very early, or you are often ill or not eating well.",
    under18: "Never take growth hormones or height supplements unless a specialist prescribes them. Late bloomers are common and often run in families.",
    sources: [
      { name: "Mayo Clinic", url: "https://www.mayoclinic.org/healthy-lifestyle/childrens-health/expert-answers/child-growth/faq-20057990" },
      { name: "NHS", url: "https://www.nhs.uk/conditions/early-or-delayed-puberty/" }
    ],
    tagWeights: { height_worry: 3, puberty_changes: 1 },
    plan: {
      days: 14,
      morning: [
        "Stand tall with your shoulders back and head level."
      ],
      night: [
        "Get enough sleep tonight."
      ],
      anytime: [
        "Eat balanced meals.",
        "Be active today.",
        "Once a month, measure your height and write it down."
      ]
    }
  },
  {
    id: "4",
    slug: "puffy-cheeks",
    name: "Puffy cheeks",
    group: "Face",
    keywords: ["puffy cheeks", "swollen face", "chubby cheeks", "baby fat", "round face", "morning puffiness", "bloated face"],
    common: "Mild puffiness and baby fat are common in teens.",
    whatsGoing: "Often normal teen facial fullness, or overnight fluid from salty food or poor sleep. Allergies can also cause it. Sometimes swelling points to a tooth, sinus or other problem.",
    helps: [
      "Get enough sleep.",
      "Drink water.",
      "Eat less salty food at night.",
      "Use a cool compress in the morning.",
      "Treat allergies with a pharmacist's advice."
    ],
    doesntWork: [
      "Face-slimming pills",
      "Water pills",
      "Extreme diets",
      "Harsh massage or taping",
      "Steroid creams"
    ],
    timeline: "Morning puffiness often fades within hours. Teen face shape changes over years.",
    seeDoctor: "Sudden or one-sided swelling, pain, fever, a bad toothache, or trouble breathing or swallowing (get urgent help). Also a round puffy face with stretch marks, or after using skin-lightening or steroid creams.",
    under18: "Do not use water pills or slimming products nobody prescribed. Facial fullness often thins out into early adulthood.",
    sources: [
      { name: "NHS 111 Wales", url: "https://111.wales.nhs.uk/encyclopaedia/s/article/swelling(mouthandface)/" },
      { name: "NHS", url: "https://www.nhs.uk/conditions/cushings-syndrome/" },
      { name: "Cleveland Clinic", url: "https://my.clevelandclinic.org/health/symptoms/facial-swelling" }
    ],
    tagWeights: { face_puffy: 3, using_lightening: 1 },
    plan: {
      days: 7,
      morning: [
        "If your face is puffy, hold a cool compress on it for a few minutes."
      ],
      night: [
        "Go easy on salty snacks before bed.",
        "Sleep with your head slightly raised."
      ],
      anytime: [
        "Drink water through the day."
      ]
    }
  },
  {
    id: "5",
    slug: "dark-marks-scars",
    name: "Acne scars and dark marks",
    group: "Face",
    keywords: ["dark marks", "dark spots", "pimple marks", "hyperpigmentation", "scars", "blemishes", "uneven tone", "pits"],
    common: "Very common, especially in medium to darker skin tones.",
    whatsGoing: "Flat dark marks are extra pigment left after a pimple, not true scars. True scars change skin texture, with dents or raised bumps.",
    helps: [
      "Treat active acne first.",
      "Wear sunscreen every day (SPF 30 or higher).",
      "Do not pick.",
      "Be patient.",
      "Ask a dermatologist or pharmacist about safe fading products."
    ],
    doesntWork: [
      "Lemon juice",
      "Bleach",
      "Toothpaste",
      "Cocoa butter",
      "Picking scabs",
      "Unregulated bleaching creams"
    ],
    timeline: "Flat dark marks often take months to a year to fade. Deep blue-grey marks can take years. Textured scars need professional treatment.",
    seeDoctor: "Raised, thick or itchy scars, deep pits that bother you, marks that keep multiplying, or marks that do not fade with sunscreen and patience.",
    under18: "Involve a parent or guardian and a dermatologist before any peel, procedure or fading treatment.",
    sources: [
      { name: "AAD", url: "https://www.aad.org/public/everyday-care/skin-care-secrets/routine/fade-dark-spots" },
      { name: "DermNet", url: "https://dermnetnz.org/topics/postinflammatory-hyperpigmentation" }
    ],
    tagWeights: { flat_dark_marks: 3, dents_scars: 3, red_bumps: 1 },
    plan: {
      days: 14,
      morning: [
        "Apply sunscreen (SPF 30 or higher) before going out."
      ],
      night: [
        "Wash your face gently."
      ],
      anytime: [
        "Do not pick or squeeze spots or scabs.",
        "Reapply sunscreen if you stay outside."
      ]
    }
  },
  {
    id: "6",
    slug: "oily-skin",
    name: "Oily skin",
    group: "Face",
    keywords: ["oily skin", "greasy face", "shiny face", "oily forehead", "sebum", "shiny nose", "oily T-zone"],
    common: "Very common as puberty raises oil production.",
    whatsGoing: "Hormones make oil glands produce more oil, which causes shine and can clog pores and lead to pimples.",
    helps: [
      "Use a gentle cleanser up to twice a day and after sweating.",
      "Use oil-free moisturizer and oil-free sunscreen.",
      "Blot shine with blotting paper, pressed gently."
    ],
    doesntWork: [
      "Over-washing",
      "Harsh or alcohol-based toners",
      "Scrubbing hard",
      "Skipping moisturizer, which can leave skin dry and irritated"
    ],
    timeline: "Blotting helps right away. Skin settles over a few weeks of a gentle routine.",
    seeDoctor: "Severe breakouts that do not improve, or oily skin together with irregular periods or extra hair growth.",
    under18: "Keep your routine simple: cleanser, moisturizer, sunscreen.",
    sources: [
      { name: "AAD", url: "https://www.aad.org/public/everyday-care/skin-care-basics/dry/oily-skin" },
      { name: "NHS", url: "https://www.nhs.uk/conditions/acne/" }
    ],
    tagWeights: { oily_shiny: 3, blackheads: 1, red_bumps: 1 },
    plan: {
      days: 14,
      morning: [
        "Wash with a gentle cleanser.",
        "Apply oil-free moisturizer and oil-free sunscreen."
      ],
      night: [
        "Wash gently. Do not scrub."
      ],
      anytime: [
        "Blot shine with paper, pressing gently.",
        "Keep your hands off your face."
      ]
    }
  },
  {
    id: "7",
    slug: "dry-skin",
    name: "Dry or flaky skin",
    group: "Face",
    keywords: ["dry skin", "flaky skin", "ashy skin", "peeling", "tight face", "harmattan skin", "dry patches"],
    common: "Very common, especially in dry weather like harmattan.",
    whatsGoing: "Skin loses moisture when the air is dry, showers are hot, or products are harsh or scented. Sometimes dryness is eczema.",
    helps: [
      "Take short warm (not hot) showers.",
      "Use a gentle fragrance-free cleanser.",
      "Apply a fragrance-free cream or ointment on damp skin several times a day."
    ],
    doesntWork: [
      "Hot showers",
      "Gritty scrubs",
      "Scented soaps",
      "Peeling off flakes"
    ],
    timeline: "Feels better within days. Skin calms in a week or two.",
    seeDoctor: "Cracking or bleeding, yellow crusts, severe itching, or red or dark scaly patches that spread.",
    under18: "Ask a pharmacist or doctor before using any steroid cream on the face.",
    sources: [
      { name: "AAD", url: "https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin" }
    ],
    tagWeights: { dry_flaky: 3, itchy: 1 },
    plan: {
      days: 14,
      morning: [
        "Take a short warm shower, not hot.",
        "Apply fragrance-free cream or ointment on damp skin."
      ],
      night: [
        "Apply cream or ointment again."
      ],
      anytime: [
        "Use a gentle fragrance-free cleanser only where needed."
      ]
    }
  },
  {
    id: "8",
    slug: "dark-circles",
    name: "Dark circles and eye bags",
    group: "Face",
    keywords: ["dark circles", "eye bags", "puffy eyes", "tired eyes", "under-eye shadows"],
    common: "Very common, often runs in families.",
    whatsGoing: "Thin skin under the eyes shows blood vessels or pigment. Allergies, poor sleep and rubbing the eyes can make it worse.",
    helps: [
      "Sleep at regular times.",
      "Sleep with your head slightly raised.",
      "Treat allergies.",
      "Use a cool compress.",
      "Use sunscreen around the eyes."
    ],
    doesntWork: [
      "Miracle eye creams",
      "Harsh brightening products near the eyes",
      "Rubbing your eyes"
    ],
    timeline: "Puffiness from sleep or allergies improves in days to weeks. Inherited shadows may last.",
    seeDoctor: "Sudden swelling in one eye, eye pain, vision changes, or redness spreading across the eyelid.",
    under18: "Keep strong skincare products away from the eye area.",
    sources: [
      { name: "Mayo Clinic", url: "https://www.mayoclinic.org/symptoms/dark-circles-under-eyes/basics/causes/sym-20050624" }
    ],
    tagWeights: { eyes_dark: 3 },
    plan: {
      days: 14,
      morning: [
        "Hold a cool compress on your eyes for a few minutes."
      ],
      night: [
        "Go to sleep at a regular time.",
        "Sleep with your head slightly raised."
      ],
      anytime: [
        "Do not rub your eyes.",
        "Use sunscreen around the eyes when you go out."
      ]
    }
  },
  {
    id: "9",
    slug: "lips",
    name: "Chapped or dark lips",
    group: "Face",
    keywords: ["dry lips", "chapped lips", "cracked lips", "peeling lips", "dark lips"],
    common: "Very common.",
    whatsGoing: "Lips have no oil glands, so wind, sun, dehydration and licking dry them out. Sun and irritation can darken them.",
    helps: [
      "Use plain petroleum jelly or a fragrance-free balm.",
      "Use lip balm with SPF outdoors.",
      "Drink water.",
      "Stop licking your lips."
    ],
    doesntWork: [
      "Flavored or tingly balms",
      "Scrubbing lips raw",
      "Bleaching creams"
    ],
    timeline: "Chapping heals in days to 2 or 3 weeks with plain ointment and no irritants. Dark patches fade slowly.",
    seeDoctor: "Cracks that bleed or do not heal in 2 to 3 weeks, sudden dark patches, swelling, or sores that last.",
    under18: "Never put skin-lightening creams on your lips.",
    sources: [
      { name: "DermNet", url: "https://dermnetnz.org/topics/cheilitis" }
    ],
    tagWeights: { lips: 3, dry_flaky: 1 },
    plan: {
      days: 7,
      morning: [
        "Apply plain petroleum jelly or fragrance-free balm.",
        "Use lip balm with SPF before going out."
      ],
      night: [
        "Apply plain ointment before bed."
      ],
      anytime: [
        "Do not lick your lips.",
        "Drink water."
      ]
    }
  },
  {
    id: "10",
    slug: "razor-bumps",
    name: "Razor bumps and ingrown hairs",
    group: "Skin and hair",
    keywords: ["razor bumps", "ingrown hairs", "shaving bumps", "razor burn", "curly hair bumps", "folliculitis"],
    common: "Very common, especially with curly or coarse hair.",
    whatsGoing: "Cut hairs curl back into the skin and cause sore bumps.",
    helps: [
      "Hold a warm compress on the skin before shaving.",
      "Shave with the grain using a clean sharp razor and shaving gel, or trim with clippers.",
      "Pause shaving if skin is irritated."
    ],
    doesntWork: [
      "Dry shaving",
      "Pulling skin tight",
      "Shaving very close against the grain",
      "Digging hairs out"
    ],
    timeline: "Mild bumps can calm in 1 to 2 weeks without shaving. Trapped curly hairs often need 3 to 4 weeks or more, and dark marks can take months.",
    seeDoctor: "Pus-filled bumps, spreading redness or warmth, fever, or thick raised scars.",
    under18: "Trimming instead of close shaving is the safest first step.",
    sources: [
      { name: "DermNet", url: "https://dermnetnz.org/topics/pseudofolliculitis-barbae" }
    ],
    tagWeights: { bumps_after_shaving: 3, red_bumps: 1, itchy: 1, pus_bumps: 1 },
    plan: {
      days: 14,
      morning: [
        "Wear clean, loose clothes over the area."
      ],
      night: [
        "Skip shaving tonight if the skin is sore."
      ],
      anytime: [
        "Warm compress before shaving.",
        "Shave with the grain using a clean sharp razor and gel, or trim instead.",
        "Do not dig out hairs."
      ]
    }
  }
];
