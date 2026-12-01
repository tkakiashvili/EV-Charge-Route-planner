import type { Lang } from "./i18n";

// Privacy Policy and Terms of Service texts (English and Georgian).
// They describe what the site really does; update them when the site changes.

export const CONTACT_EMAIL = "t.kakiashvili2006@gmail.com";

/** A piece of text, or a link (internal links start with "/"). */
export type Seg = string | { text: string; href: string };
export type Para = Seg[];
/** Shown in this order: lead paragraphs, then the list, then paragraphs. */
export type LegalSection = { h: string; lead?: Para[]; items?: Para[]; paras?: Para[] };
export type LegalDoc = { title: string; updated: string; intro: Para; sections: LegalSection[] };

const email: Seg = { text: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` };
const L = {
  geminiTerms: "https://ai.google.dev/gemini-api/terms",
  googlePrivacy: "https://policies.google.com/privacy",
  osmfPrivacy: "https://osmfoundation.org/wiki/Privacy_Policy",
  osmCopyright: "https://www.openstreetmap.org/copyright",
  vercelPrivacy: "https://vercel.com/legal/privacy-policy",
  googlePermissions: "https://myaccount.google.com/permissions",
  userDataPolicy: "https://developers.google.com/terms/api-services-user-data-policy",
  afdc: "https://afdc.energy.gov/data_download/new",
};

export const legal: Record<Lang, { privacy: LegalDoc; terms: LegalDoc }> = {
  en: {
    privacy: {
      title: "Privacy Policy",
      updated: "Last updated: 1 December 2026",
      intro: [
        "EV Charge Route is a student project: a website that simulates charging stops for electric-vehicle trips in the US and Canada. This page explains which personal data the site handles, why, and where it goes. We collect only what the site needs to work.",
      ],
      sections: [
        {
          h: "What we collect",
          items: [
            ["Google sign-in: your name, email address and profile picture, which Google shares with the site when you sign in. Your Google password never reaches us."],
            ["Survey answers and trip feedback, together with your Google name and email, the language you used and the time you sent them."],
            ["Messages you type to the assistant, and the trip details from the planner form (places, battery %, range)."],
          ],
          paras: [["We do not use analytics, advertising or tracking cookies."]],
        },
        {
          h: "How we use it",
          items: [
            ["Sign-in: to let you use the site (the whole site requires sign-in) and to show your name and picture in the header."],
            ["Survey and feedback: for the research part of this student project, to understand how EV drivers plan charging and to improve the planner. On this website and in the project's presentation, results appear only as counts and summaries, without names or email addresses."],
            ["Assistant messages: only to answer your question."],
          ],
        },
        {
          h: "Where your data is stored and who receives it",
          items: [
            ["Your browser: after you sign in, the site keeps an encrypted cookie with your name, email and picture so you stay signed in. It is deleted when you sign out. The site has no user database."],
            ["Google Sheets: survey answers and trip feedback are saved as rows in a Google Sheet owned by the project author. Only the author can see it."],
            [
              "Google Gemini: assistant messages and planner requests are sent to Google's Gemini API to create the answer. Your name and email are not sent with them. Google may store these conversations, and under the terms for the free Gemini API, Google may use them to improve its products and people at Google may read them. Please do not type personal information into the assistant. See the ",
              { text: "Gemini API terms", href: L.geminiTerms },
              " and the ",
              { text: "Google Privacy Policy", href: L.googlePrivacy },
              ".",
            ],
            [
              "OpenStreetMap: map images load directly from OpenStreetMap servers, which receive your IP address and the map area you view. See the ",
              { text: "OpenStreetMap Foundation privacy policy", href: L.osmfPrivacy },
              ".",
            ],
            [
              "Vercel: hosts the website and, like any web host, processes technical data such as your IP address to deliver the pages. See the ",
              { text: "Vercel privacy policy", href: L.vercelPrivacy },
              ".",
            ],
          ],
          paras: [["We do not sell your data or share it with anyone else."]],
        },
        {
          h: "Cookies",
          paras: [
            [
              "The site uses only the cookies needed for sign-in: the session cookie, a security token that protects against forged requests, and the page to return to after sign-in. There are no advertising or analytics cookies.",
            ],
          ],
        },
        {
          h: "How long we keep it",
          items: [
            ["Sign-in cookie: until you sign out, and at most 30 days."],
            ["Survey answers and feedback: while the project is active. You can ask us to delete them at any time."],
            ["Assistant conversations: Google keeps them under its own terms; the site itself does not store them. They disappear from the page when you reload it."],
          ],
        },
        {
          h: "Your choices and rights",
          items: [
            ["To see or delete your survey answers and feedback, write to ", email, "."],
            ["You can sign out at any time with the Sign out button."],
            ["You can remove the site's access to your Google account at ", { text: "myaccount.google.com/permissions", href: L.googlePermissions }, "."],
            ["Survey answers are saved only if you tick the consent box."],
          ],
        },
        {
          h: "Data from Google",
          paras: [
            [
              "The site asks Google only for your basic profile (name, email and picture). Its use of information received from Google APIs follows the ",
              { text: "Google API Services User Data Policy", href: L.userDataPolicy },
              ".",
            ],
          ],
        },
        {
          h: "Changes",
          paras: [["If this policy changes, the new version will be posted on this page with a new date."]],
        },
        {
          h: "Contact",
          paras: [["Questions and requests: ", email]],
        },
      ],
    },
    terms: {
      title: "Terms of Service",
      updated: "Last updated: 1 December 2026",
      intro: [
        "These terms apply when you use EV Charge Route. By signing in and using the site, you agree to them. EV Charge Route is a free student project, not a commercial service.",
      ],
      sections: [
        {
          h: "What the site does",
          items: [
            [
              "It simulates charging stops for an electric-vehicle trip in the US and Canada, using charging-station data from the U.S. Department of Energy's ",
              { text: "Alternative Fuels Data Center (AFDC)", href: L.afdc },
              ", as of 27 November 2026.",
            ],
            ["It uses straight-line distances and fixed assumptions (average speed, charging time, battery reserve). It is a simulation for planning ideas, not navigation."],
          ],
        },
        {
          h: "Results may be wrong",
          items: [
            ["Real trips take longer than the simulation, and chargers may be closed, busy, broken or not compatible with your car. Always check your route and chargers with up-to-date sources before you travel. Do not rely on this site in situations where running out of battery could put you at risk."],
            ["The assistant is an AI. It answers from the simulation and the station data, but it can still make mistakes."],
          ],
        },
        {
          h: "Your account",
          paras: [["You need a Google account to use the site. Keep your account secure. We may block access if the site is misused."]],
        },
        {
          h: "Acceptable use",
          lead: [["Please do not:"]],
          items: [
            ["use the site for anything illegal;"],
            ["try to break, overload or get around the sign-in or other protections;"],
            ["send automated or bulk requests;"],
            ["enter other people's personal data, or offensive or harmful content, in the survey, the feedback or the assistant."],
          ],
        },
        {
          h: "Your answers and feedback",
          paras: [
            [
              "What you write stays yours. By sending survey answers or feedback, you allow us to use them for this project, including in summaries in its presentation, as described in the ",
              { text: "Privacy Policy", href: "/privacy" },
              ".",
            ],
          ],
        },
        {
          h: "Other services and data",
          paras: [
            [
              "The site relies on services and data from others, and their terms also apply: Google (sign-in, Gemini, Sheets), OpenStreetMap (map data © ",
              { text: "OpenStreetMap contributors", href: L.osmCopyright },
              ", ODbL), Vercel (hosting) and AFDC (station data).",
            ],
          ],
        },
        {
          h: "No warranty",
          paras: [
            [
              "The site is free and provided \"as is\", without any guarantee that it is correct, complete or always available. As far as the law allows, the project author is not responsible for any loss or damage caused by using it.",
            ],
          ],
        },
        {
          h: "Changes and ending",
          paras: [["We may change or stop the site at any time. If these terms change, the new version will be posted on this page with a new date."]],
        },
        {
          h: "Contact",
          paras: [["Questions: ", email]],
        },
      ],
    },
  },
  ka: {
    privacy: {
      title: "კონფიდენციალურობის პოლიტიკა",
      updated: "ბოლო განახლება: 2026 წლის 1 დეკემბერი",
      intro: [
        "EV Charge Route სასწავლო პროექტია: საიტი, რომელიც აშშ-სა და კანადაში ელექტრომობილით მგზავრობისთვის დატენვის გაჩერებების სიმულაციას აკეთებს. ამ გვერდზე აღწერილია, რა პერსონალურ მონაცემებს ამუშავებს საიტი, რისთვის და სად იგზავნება ისინი. ვაგროვებთ მხოლოდ იმას, რაც საიტის მუშაობას სჭირდება.",
      ],
      sections: [
        {
          h: "რას ვაგროვებთ",
          items: [
            ["Google-ით შესვლისას: თქვენს სახელს, ელფოსტას და პროფილის სურათს, რომლებსაც Google საიტს გადასცემს. თქვენი Google პაროლი ჩვენამდე არასდროს აღწევს."],
            ["გამოკითხვის პასუხებს და მარშრუტის შეფასებას, თქვენს Google სახელთან, ელფოსტასთან, გამოყენებულ ენასა და გაგზავნის დროსთან ერთად."],
            ["ასისტენტისთვის დაწერილ შეტყობინებებს და მარშრუტის ფორმის მონაცემებს (ადგილები, ბატარეის %, მანძილი)."],
          ],
          paras: [["ანალიტიკის, რეკლამის ან თვალთვალის cookie-ებს არ ვიყენებთ."]],
        },
        {
          h: "რისთვის ვიყენებთ",
          items: [
            ["შესვლა: საიტით სარგებლობისთვის (მთელი საიტი შესვლას მოითხოვს) და სათაურში თქვენი სახელისა და სურათის საჩვენებლად."],
            ["გამოკითხვა და შეფასება: ამ სასწავლო პროექტის კვლევისთვის, რათა გავიგოთ, როგორ გეგმავენ ელექტრომობილის მძღოლები დატენვას, და გავაუმჯობესოთ დამგეგმავი. ამ საიტზე და პროექტის პრეზენტაციაში შედეგები მხოლოდ რაოდენობებისა და შეჯამების სახით გამოჩნდება, სახელებისა და ელფოსტების გარეშე."],
            ["ასისტენტის შეტყობინებები: მხოლოდ თქვენს კითხვაზე პასუხის გასაცემად."],
          ],
        },
        {
          h: "სად ინახება მონაცემები და ვინ იღებს მათ",
          items: [
            ["თქვენი ბრაუზერი: შესვლის შემდეგ საიტი ინახავს დაშიფრულ cookie-ს თქვენი სახელით, ელფოსტითა და სურათით, რომ სისტემაში დარჩეთ. ის იშლება, როცა გამოხვალთ. საიტს მომხმარებლების მონაცემთა ბაზა არ აქვს."],
            ["Google Sheets: გამოკითხვის პასუხები და შეფასებები ინახება Google ცხრილში, რომელიც პროექტის ავტორს ეკუთვნის. მას მხოლოდ ავტორი ხედავს."],
            [
              "Google Gemini: ასისტენტის შეტყობინებები და მარშრუტის მოთხოვნები პასუხის შესაქმნელად იგზავნება Google-ის Gemini API-ში. თქვენი სახელი და ელფოსტა მათთან ერთად არ იგზავნება. Google-მა შეიძლება შეინახოს ეს საუბრები, ხოლო Gemini API-ის უფასო გეგმის პირობებით Google-ს შეუძლია ისინი თავისი პროდუქტების გასაუმჯობესებლად გამოიყენოს და Google-ის თანამშრომლებმა შეიძლება წაიკითხონ. გთხოვთ, ასისტენტს პირადი ინფორმაცია არ მისწეროთ. იხილეთ ",
              { text: "Gemini API-ის პირობები", href: L.geminiTerms },
              " და ",
              { text: "Google-ის კონფიდენციალურობის პოლიტიკა", href: L.googlePrivacy },
              ".",
            ],
            [
              "OpenStreetMap: რუკის გამოსახულებები პირდაპირ OpenStreetMap-ის სერვერებიდან იტვირთება, რომლებიც იღებენ თქვენს IP მისამართს და რუკის იმ ნაწილს, რომელსაც ათვალიერებთ. იხილეთ ",
              { text: "OpenStreetMap Foundation-ის კონფიდენციალურობის პოლიტიკა", href: L.osmfPrivacy },
              ".",
            ],
            [
              "Vercel: საიტის ჰოსტინგია და, როგორც ნებისმიერი ჰოსტინგი, გვერდების მოსაწოდებლად ამუშავებს ტექნიკურ მონაცემებს, მაგალითად IP მისამართს. იხილეთ ",
              { text: "Vercel-ის კონფიდენციალურობის პოლიტიკა", href: L.vercelPrivacy },
              ".",
            ],
          ],
          paras: [["თქვენს მონაცემებს არ ვყიდით და არავის ვუზიარებთ."]],
        },
        {
          h: "Cookie-ები",
          paras: [
            [
              "საიტი იყენებს მხოლოდ შესვლისთვის საჭირო cookie-ებს: სესიის cookie-ს, გაყალბებული მოთხოვნებისგან დამცავ უსაფრთხოების კოდს და გვერდს, რომელზეც შესვლის შემდეგ უნდა დაბრუნდეთ. რეკლამის ან ანალიტიკის cookie-ები არ გამოიყენება.",
            ],
          ],
        },
        {
          h: "რამდენ ხანს ვინახავთ",
          items: [
            ["შესვლის cookie: გასვლამდე, მაქსიმუმ 30 დღე."],
            ["გამოკითხვის პასუხები და შეფასებები: სანამ პროექტი აქტიურია. ნებისმიერ დროს შეგიძლიათ მოითხოვოთ მათი წაშლა."],
            ["ასისტენტთან საუბრები: მათ Google ინახავს თავისი პირობებით; საიტი თავად არ ინახავს მათ. გვერდის გადატვირთვისას ისინი გვერდიდან ქრება."],
          ],
        },
        {
          h: "თქვენი არჩევანი და უფლებები",
          items: [
            ["თქვენი პასუხებისა და შეფასებების სანახავად ან წასაშლელად მოგვწერეთ: ", email, "."],
            ["ნებისმიერ დროს შეგიძლიათ გამოხვიდეთ ღილაკით „გასვლა“."],
            ["საიტის წვდომა თქვენს Google ანგარიშზე შეგიძლიათ გააუქმოთ აქ: ", { text: "myaccount.google.com/permissions", href: L.googlePermissions }, "."],
            ["გამოკითხვის პასუხები მხოლოდ მაშინ ინახება, თუ თანხმობის ველს მონიშნავთ."],
          ],
        },
        {
          h: "Google-იდან მიღებული მონაცემები",
          paras: [
            [
              "საიტი Google-ისგან მხოლოდ თქვენს ძირითად პროფილს ითხოვს (სახელი, ელფოსტა და სურათი). Google API-ებიდან მიღებული ინფორმაციის გამოყენება შეესაბამება ",
              { text: "Google API Services User Data Policy", href: L.userDataPolicy },
              "-ს.",
            ],
          ],
        },
        {
          h: "ცვლილებები",
          paras: [["თუ ეს პოლიტიკა შეიცვლება, ახალი ვერსია ამ გვერდზე გამოქვეყნდება ახალი თარიღით."]],
        },
        {
          h: "კონტაქტი",
          paras: [["კითხვები და მოთხოვნები: ", email]],
        },
      ],
    },
    terms: {
      title: "მომსახურების პირობები",
      updated: "ბოლო განახლება: 2026 წლის 1 დეკემბერი",
      intro: [
        "ეს პირობები მოქმედებს, როცა EV Charge Route-ით სარგებლობთ. შესვლით და საიტის გამოყენებით მათ ეთანხმებით. EV Charge Route უფასო სასწავლო პროექტია და არა კომერციული სერვისი.",
      ],
      sections: [
        {
          h: "რას აკეთებს საიტი",
          items: [
            [
              "აკეთებს ელექტრომობილით მგზავრობისთვის დატენვის გაჩერებების სიმულაციას აშშ-სა და კანადაში, აშშ-ის ენერგეტიკის დეპარტამენტის ",
              { text: "ალტერნატიული საწვავის მონაცემთა ცენტრის (AFDC)", href: L.afdc },
              " სადგურების მონაცემებით, 2026 წლის 27 ნოემბრის მდგომარეობით.",
            ],
            ["იყენებს პირდაპირი ხაზით მანძილს და ფიქსირებულ დაშვებებს (საშუალო სიჩქარე, დატენვის დრო, ბატარეის რეზერვი). ეს არის სიმულაცია დაგეგმვის იდეებისთვის და არა ნავიგაცია."],
          ],
        },
        {
          h: "შედეგები შეიძლება არასწორი იყოს",
          items: [
            ["რეალური მგზავრობა სიმულაციაზე დიდხანს გრძელდება, დამტენი კი შეიძლება დაკეტილი, დაკავებული, გაუმართავი ან თქვენს მანქანასთან შეუთავსებელი იყოს. მგზავრობამდე ყოველთვის გადაამოწმეთ მარშრუტი და დამტენები განახლებული წყაროებით. ნუ დაეყრდნობით ამ საიტს იქ, სადაც ბატარეის დაცლა საფრთხეს შეგიქმნით."],
            ["ასისტენტი ხელოვნური ინტელექტია. ის სიმულაციისა და სადგურების მონაცემების საფუძველზე პასუხობს, მაგრამ მაინც შეიძლება შეცდეს."],
          ],
        },
        {
          h: "თქვენი ანგარიში",
          paras: [["საიტით სარგებლობისთვის Google ანგარიში გჭირდებათ. დაიცავით თქვენი ანგარიში. საიტის ბოროტად გამოყენების შემთხვევაში წვდომა შეიძლება შევზღუდოთ."]],
        },
        {
          h: "დასაშვები გამოყენება",
          lead: [["გთხოვთ, ნუ:"]],
          items: [
            ["გამოიყენებთ საიტს უკანონო მიზნით;"],
            ["შეეცდებით საიტის, შესვლის ან სხვა დაცვის გატეხვას, გადატვირთვას ან გვერდის ავლას;"],
            ["გააგზავნით ავტომატურ ან მასობრივ მოთხოვნებს;"],
            ["ჩაწერთ გამოკითხვაში, შეფასებაში ან ასისტენტთან სხვა ადამიანების პერსონალურ მონაცემებს, შეურაცხმყოფელ ან საზიანო შინაარსს."],
          ],
        },
        {
          h: "თქვენი პასუხები და შეფასებები",
          paras: [
            [
              "რასაც წერთ, თქვენი რჩება. გამოკითხვის პასუხების ან შეფასების გაგზავნით გვაძლევთ უფლებას, ისინი ამ პროექტისთვის გამოვიყენოთ, მათ შორის შეჯამების სახით პრეზენტაციაში, როგორც ეს ",
              { text: "კონფიდენციალურობის პოლიტიკაშია", href: "/privacy" },
              " აღწერილი.",
            ],
          ],
        },
        {
          h: "სხვა სერვისები და მონაცემები",
          paras: [
            [
              "საიტი სხვების სერვისებსა და მონაცემებს იყენებს და მათი პირობებიც მოქმედებს: Google (შესვლა, Gemini, Sheets), OpenStreetMap (რუკის მონაცემები © ",
              { text: "OpenStreetMap-ის მონაწილეები", href: L.osmCopyright },
              ", ODbL), Vercel (ჰოსტინგი) და AFDC (სადგურების მონაცემები).",
            ],
          ],
        },
        {
          h: "გარანტიის გარეშე",
          paras: [
            [
              "საიტი უფასოა და მოწოდებულია „როგორც არის“, ყოველგვარი გარანტიის გარეშე, რომ ის სწორი, სრული ან ყოველთვის ხელმისაწვდომი იქნება. კანონით დაშვებულ ფარგლებში პროექტის ავტორი არ არის პასუხისმგებელი საიტის გამოყენებით მიყენებულ ზარალზე.",
            ],
          ],
        },
        {
          h: "ცვლილებები და შეწყვეტა",
          paras: [["საიტი შეიძლება ნებისმიერ დროს შევცვალოთ ან გავაჩეროთ. თუ ეს პირობები შეიცვლება, ახალი ვერსია ამ გვერდზე გამოქვეყნდება ახალი თარიღით."]],
        },
        {
          h: "კონტაქტი",
          paras: [["კითხვები: ", email]],
        },
      ],
    },
  },
};
