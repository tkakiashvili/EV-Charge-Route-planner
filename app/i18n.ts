export type Lang = "en" | "ka";

const fmtTime = (lang: Lang, min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (lang === "ka") return h > 0 ? `${h} სთ ${m} წთ` : `${m} წთ`;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
};

const nf = (n: number) => n.toLocaleString("en-US");

export type Assumptions = {
  corridorKm: number;
  reservePercent: number;
  chargeToPercent: number;
  chargeMinutesPerStop: number;
  averageSpeedKmh: number;
};

export const dict = {
  en: {
    langName: "English",
    nav: { planner: "Planner", about: "About us" },
    hero: {
      badge: "Simulation · US & Canada",
      title: "Plan your EV charging stops before you go",
      text: "Pick a start and a destination, enter your battery level and range, and see where you would need to charge, how long the trip could take and how many chargers you would reach. Then ask the assistant follow-up questions.",
      cta: "Plan a trip",
      stats: (s: { stations: number; fast: number; places: number }) => [
        { value: nf(s.stations), label: "charging stations in the data" },
        { value: nf(s.fast), label: "public DC fast chargers usable as stops" },
        { value: nf(s.places), label: "places to choose from" },
      ],
    },
    notice: (a: Assumptions) =>
      `This is a simulation, not real road routing. It uses straight-line distances and assumed values: ${a.averageSpeedKmh} km/h average speed, ${a.chargeMinutesPerStop} min per charging stop (up to ${a.chargeToPercent}%), ${a.reservePercent}% battery reserve, chargers within ${a.corridorKm} km of the line. Real trips will be longer.`,
    planner: {
      title: "Route planner",
      start: "Start",
      destination: "Destination",
      battery: "Current battery (%)",
      range: "Full-charge range (km)",
      placeholderStart: "Type a city, e.g. Dallas, TX",
      placeholderDest: "Type a city, e.g. Houston, TX",
      submit: "Plan route",
      planning: "Planning…",
      errEmpty: "Please choose a start and a destination.",
      errNotInList: (p: string) => `"${p}" is not in the list. Pick a place from the suggestions.`,
      errSame: "Start and destination must be different.",
      errBattery: "Battery must be a number above 0 and up to 100.",
      errRange: "Full-charge range must be a number between 50 and 1500 km.",
      message: (s: string, d: string, b: number, r: number) =>
        `Plan a route from ${s} to ${d}. Current battery: ${b}%. Full-charge range: ${r} km.`,
    },
    chat: {
      title: "Assistant",
      subtitle: "Answers only from the route simulation and the station data.",
      empty: "Plan a trip with the form, or ask a question, e.g. “Which fast chargers are near Denver, CO?”",
      placeholder: "Ask a follow-up question…",
      send: "Send",
      thinking: "Thinking…",
      network: "Could not reach the server. Check your connection and try again.",
      errors: {
        bad_request: "The request was not valid.",
        empty: "Please type a message.",
        too_long: "Message is too long (max 2000 characters).",
        missing_key: "The server is missing its Gemini API key.",
        ai_rejected: "The AI service (Gemini) rejected the request. Check that the API key is valid.",
        ai_quota: "The AI service (Gemini) quota or rate limit was reached. Please wait and try again.",
        ai_failed: "The AI service (Gemini) failed. Please try again.",
        ai_empty: "The AI service (Gemini) did not return an answer. Please try again.",
      } as Record<string, string>,
      generic: (status: number) => `Something went wrong (${status}).`,
    },
    summary: {
      title: "Trip summary",
      emptyHint: "Your planned stops will appear here.",
      reachable: "Reachable",
      notReachable: "Not reachable",
      msgNoStops: "The destination is reachable without charging (under the assumptions).",
      msgStops: (n: number) => `The destination is reachable with ${n} charging stop${n === 1 ? "" : "s"} (under the assumptions).`,
      msgNoCorridor: (km: number) =>
        `The destination is not reachable: there are no public, available DC fast chargers within ${km} km of the straight line, and the battery is not enough for the whole distance.`,
      msgStuck: (km: number, rem: number) =>
        `The destination is not reachable: after ${km} km no further charger in the corridor is within range. ${rem} km (straight line) would remain.`,
      totalTime: "Estimated travel time",
      timeBeforeStuck: "Time before stuck (est.)",
      chargersReached: "Chargers reached",
      distance: "Planned distance",
      distanceStuck: "Distance before stuck",
      arrival: "Battery at arrival",
      straight: "Straight-line distance",
      driving: "Driving",
      charging: "Charging",
      corridor: "Fast chargers in corridor",
      startLabel: "Start",
      destLabel: "Destination",
      stuckLabel: "Cannot continue",
      stuckText: (rem: number) => `${rem} km (straight line) still to go, no charger in range.`,
      arriveWith: (p: number) => `Arrive with ${p}%`,
      stopLine: (km: number, a: number, d: number, min: number) => `${km} km from start · ${a}% → ${d}% · ${min} min charging`,
      ports: (n: number) => `${n} DC fast ports`,
      time: (min: number) => fmtTime("en", min),
      chart: {
        title: "Battery level along the trip",
        subtitle: "Simulated battery % by km driven (straight line). Vertical jumps are charging stops.",
        aria: (a: string, b: string) => `Chart of simulated battery level from ${a} to ${b}. All values are listed in the stops below.`,
        start: "Start",
        destination: "Destination",
        arrive: (n: number, name: string) => `Stop ${n} (${name}): arrive`,
        leave: (n: number, name: string) => `Stop ${n} (${name}): leave`,
        reserve: (p: number) => `${p}% reserve`,
        notReachable: "not reachable",
      },
    },
    about: {
      title: "About the data & simulation",
      dataTitle: "The data",
      dataText:
        "Charging-station records from the U.S. Department of Energy's Alternative Fuels Data Center (AFDC): electric stations in the United States and Canada, all statuses, downloaded Nov 27 2026. The app uses each station's location, coordinates, status, public/private access, number of DC fast / Level 2 / Level 1 ports, connector types, network, and listed hours and pricing.",
      howTitle: "How the simulation works",
      how: (a: Assumptions) => [
        "Each place is the average position of the charging stations in that city.",
        "The trip is a straight line between start and destination (great-circle distance).",
        `Only public, available (status E) DC fast chargers within ${a.corridorKm} km of that line are considered.`,
        `The car drives to the farthest charger it can reach while keeping a ${a.reservePercent}% reserve, charges to ${a.chargeToPercent}%, and repeats until the destination is in range.`,
        `If no charger ahead is in range, the destination is marked not reachable.`,
        `Time = distance ÷ ${a.averageSpeedKmh} km/h + ${a.chargeMinutesPerStop} min per stop.`,
      ],
      assumptionsTitle: "Assumptions (not from the data)",
      assumptions: (a: Assumptions) => [
        `Average speed: ${a.averageSpeedKmh} km/h`,
        `Charging stop: ${a.chargeMinutesPerStop} min, up to ${a.chargeToPercent}%`,
        `Battery reserve: ${a.reservePercent}%`,
        `Corridor width: ${a.corridorKm} km on each side of the line`,
        "Range is fixed (no effect of weather, hills, speed or load)",
      ],
      limitsTitle: "What the data cannot tell us",
      limits: [
        "Charging power (kW) and how fast a specific car charges",
        "Real road distance, traffic and driving time",
        "Whether a charger is free or working right now",
        "Price for most stations (listed for only some)",
        "Whether your car can use a station (only connector types are listed)",
        "Border-crossing rules between the US and Canada",
      ],
      honest: "The assistant answers only from these tools and data. If something is not in the data, it says so.",
    },
    footer: {
      source: "Data source: U.S. Department of Energy, Alternative Fuels Data Center (AFDC), Alternative Fuel Stations, fuel type Electric, US and Canada, all statuses.",
      downloaded: "Downloaded Nov 27 2026.",
      sim: "Simulation for planning ideas only, not navigation.",
    },
  },
  ka: {
    langName: "ქართული",
    nav: { planner: "დამგეგმავი", about: "ჩვენს შესახებ" },
    hero: {
      badge: "სიმულაცია · აშშ და კანადა",
      title: "დაგეგმეთ ელექტრომობილის დატენვის გაჩერებები წინასწარ",
      text: "აირჩიეთ საწყისი და საბოლოო წერტილი, მიუთითეთ ბატარეის დონე და სრული დატენვის მანძილი და ნახეთ, სად დაგჭირდებათ დატენვა, რამდენი ხანი შეიძლება გაგრძელდეს მგზავრობა და რამდენ დამტენს მიაღწევთ. შემდეგ დაუსვით ასისტენტს დამატებითი კითხვები.",
      cta: "მარშრუტის დაგეგმვა",
      stats: (s: { stations: number; fast: number; places: number }) => [
        { value: nf(s.stations), label: "დამტენი სადგური მონაცემებში" },
        { value: nf(s.fast), label: "საჯარო DC სწრაფი დამტენი გაჩერებისთვის" },
        { value: nf(s.places), label: "ასარჩევი ადგილი" },
      ],
    },
    notice: (a: Assumptions) =>
      `ეს არის სიმულაცია და არა რეალური საგზაო მარშრუტი. გამოიყენება პირდაპირი ხაზით მანძილი და დაშვებები: საშუალო სიჩქარე ${a.averageSpeedKmh} კმ/სთ, ერთი დატენვა ${a.chargeMinutesPerStop} წთ (${a.chargeToPercent}%-მდე), ბატარეის რეზერვი ${a.reservePercent}%, დამტენები ხაზიდან ${a.corridorKm} კმ-ის ფარგლებში. რეალური მგზავრობა უფრო გრძელი იქნება.`,
    planner: {
      title: "მარშრუტის დამგეგმავი",
      start: "საწყისი წერტილი",
      destination: "დანიშნულების ადგილი",
      battery: "ბატარეის დონე (%)",
      range: "სრული დატენვის მანძილი (კმ)",
      placeholderStart: "ჩაწერეთ ქალაქი, მაგ. Dallas, TX",
      placeholderDest: "ჩაწერეთ ქალაქი, მაგ. Houston, TX",
      submit: "მარშრუტის დაგეგმვა",
      planning: "იგეგმება…",
      errEmpty: "აირჩიეთ საწყისი და დანიშნულების ადგილი.",
      errNotInList: (p: string) => `"${p}" სიაში არ არის. აირჩიეთ ადგილი შემოთავაზებებიდან.`,
      errSame: "საწყისი და დანიშნულების ადგილი განსხვავებული უნდა იყოს.",
      errBattery: "ბატარეის დონე უნდა იყოს რიცხვი 0-ზე მეტი და არაუმეტეს 100-ისა.",
      errRange: "სრული დატენვის მანძილი უნდა იყოს რიცხვი 50-დან 1500 კმ-მდე.",
      message: (s: string, d: string, b: number, r: number) =>
        `დამიგეგმე მარშრუტი: ${s} → ${d}. ბატარეის დონე: ${b}%. სრული დატენვის მანძილი: ${r} კმ.`,
    },
    chat: {
      title: "ასისტენტი",
      subtitle: "პასუხობს მხოლოდ მარშრუტის სიმულაციისა და სადგურების მონაცემების საფუძველზე.",
      empty: "დაგეგმეთ მარშრუტი ფორმით ან დასვით კითხვა, მაგ. „რომელი სწრაფი დამტენებია Denver, CO-სთან ახლოს?“",
      placeholder: "დასვით დამატებითი კითხვა…",
      send: "გაგზავნა",
      thinking: "ფიქრობს…",
      network: "სერვერთან დაკავშირება ვერ მოხერხდა. შეამოწმეთ ინტერნეტი და სცადეთ თავიდან.",
      errors: {
        bad_request: "მოთხოვნა არასწორია.",
        empty: "გთხოვთ, ჩაწეროთ შეტყობინება.",
        too_long: "შეტყობინება ძალიან გრძელია (მაქს. 2000 სიმბოლო).",
        missing_key: "სერვერს არ აქვს Gemini API გასაღები.",
        ai_rejected: "AI სერვისმა (Gemini) მოთხოვნა უარყო. შეამოწმეთ API გასაღები.",
        ai_quota: "AI სერვისის (Gemini) ლიმიტი ამოიწურა. დაიცადეთ და სცადეთ თავიდან.",
        ai_failed: "AI სერვისმა (Gemini) ვერ იმუშავა. სცადეთ თავიდან.",
        ai_empty: "AI სერვისმა (Gemini) პასუხი არ დააბრუნა. სცადეთ თავიდან.",
      } as Record<string, string>,
      generic: (status: number) => `რაღაც შეცდომა მოხდა (${status}).`,
    },
    summary: {
      title: "მგზავრობის შეჯამება",
      emptyHint: "დაგეგმილი გაჩერებები აქ გამოჩნდება.",
      reachable: "მიღწევადია",
      notReachable: "მიუღწევადია",
      msgNoStops: "დანიშნულების ადგილი მიღწევადია დატენვის გარეშე (დაშვებების მიხედვით).",
      msgStops: (n: number) => `დანიშნულების ადგილი მიღწევადია ${n} დატენვის გაჩერებით (დაშვებების მიხედვით).`,
      msgNoCorridor: (km: number) =>
        `დანიშნულების ადგილი მიუღწევადია: პირდაპირი ხაზიდან ${km} კმ-ის ფარგლებში არ არის საჯარო, ხელმისაწვდომი DC სწრაფი დამტენი, ბატარეა კი მთელ მანძილს არ ჰყოფნის.`,
      msgStuck: (km: number, rem: number) =>
        `დანიშნულების ადგილი მიუღწევადია: ${km} კმ-ის შემდეგ კორიდორში შემდეგი დამტენი მიუწვდომელია. დარჩებოდა ${rem} კმ (პირდაპირი ხაზით).`,
      totalTime: "მგზავრობის სავარაუდო დრო",
      timeBeforeStuck: "დრო გაჩერებამდე (სავარ.)",
      chargersReached: "მიღწეული დამტენები",
      distance: "დაგეგმილი მანძილი",
      distanceStuck: "მანძილი გაჩერებამდე",
      arrival: "ბატარეა ჩასვლისას",
      straight: "პირდაპირი მანძილი",
      driving: "მართვა",
      charging: "დატენვა",
      corridor: "სწრაფი დამტენები კორიდორში",
      startLabel: "საწყისი წერტილი",
      destLabel: "დანიშნულების ადგილი",
      stuckLabel: "გაგრძელება შეუძლებელია",
      stuckText: (rem: number) => `დარჩა ${rem} კმ (პირდაპირი ხაზით), მისაწვდომ მანძილზე დამტენი არ არის.`,
      arriveWith: (p: number) => `ჩასვლა ${p}%-ით`,
      stopLine: (km: number, a: number, d: number, min: number) => `სტარტიდან ${km} კმ · ${a}% → ${d}% · ${min} წთ დატენვა`,
      ports: (n: number) => `${n} DC სწრაფი პორტი`,
      time: (min: number) => fmtTime("ka", min),
      chart: {
        title: "ბატარეის დონე მგზავრობისას",
        subtitle: "ბატარეის სიმულირებული % გავლილი კმ-ის მიხედვით (პირდაპირი ხაზით). ვერტიკალური ნახტომები დატენვის გაჩერებებია.",
        aria: (a: string, b: string) => `ბატარეის სიმულირებული დონის გრაფიკი: ${a} → ${b}. ყველა მნიშვნელობა ჩამოთვლილია ქვემოთ, გაჩერებებში.`,
        start: "საწყისი წერტილი",
        destination: "დანიშნულების ადგილი",
        arrive: (n: number, name: string) => `გაჩერება ${n} (${name}): ჩასვლა`,
        leave: (n: number, name: string) => `გაჩერება ${n} (${name}): გასვლა`,
        reserve: (p: number) => `${p}% რეზერვი`,
        notReachable: "მიუღწევადი",
      },
    },
    about: {
      title: "მონაცემებისა და სიმულაციის შესახებ",
      dataTitle: "მონაცემები",
      dataText:
        "დამტენი სადგურების ჩანაწერები აშშ-ის ენერგეტიკის დეპარტამენტის ალტერნატიული საწვავის მონაცემთა ცენტრიდან (AFDC): ელექტრო სადგურები აშშ-სა და კანადაში, ყველა სტატუსით, ჩამოტვირთულია 2026 წლის 27 ნოემბერს. აპლიკაცია იყენებს სადგურის მისამართს, კოორდინატებს, სტატუსს, საჯარო/კერძო წვდომას, DC სწრაფი / Level 2 / Level 1 პორტების რაოდენობას, კონექტორის ტიპებს, ქსელს, სამუშაო საათებსა და ფასს (სადაც მითითებულია).",
      howTitle: "როგორ მუშაობს სიმულაცია",
      how: (a: Assumptions) => [
        "თითოეული ადგილი არის ამ ქალაქის დამტენი სადგურების საშუალო მდებარეობა.",
        "მგზავრობა არის პირდაპირი ხაზი საწყის და დანიშნულების წერტილებს შორის.",
        `განიხილება მხოლოდ საჯარო, ხელმისაწვდომი (სტატუსი E) DC სწრაფი დამტენები ხაზიდან ${a.corridorKm} კმ-ის ფარგლებში.`,
        `მანქანა მიდის ყველაზე შორეულ დამტენამდე, რომელსაც ${a.reservePercent}%-იანი რეზერვით მიაღწევს, იტენება ${a.chargeToPercent}%-მდე და ასე მეორდება, სანამ დანიშნულების ადგილი მიღწევადი არ გახდება.`,
        "თუ წინ მისაწვდომ მანძილზე დამტენი არ არის, დანიშნულების ადგილი მიუღწევადად ითვლება.",
        `დრო = მანძილი ÷ ${a.averageSpeedKmh} კმ/სთ + ${a.chargeMinutesPerStop} წთ თითო გაჩერებაზე.`,
      ],
      assumptionsTitle: "დაშვებები (არ არის მონაცემებიდან)",
      assumptions: (a: Assumptions) => [
        `საშუალო სიჩქარე: ${a.averageSpeedKmh} კმ/სთ`,
        `დატენვის გაჩერება: ${a.chargeMinutesPerStop} წთ, ${a.chargeToPercent}%-მდე`,
        `ბატარეის რეზერვი: ${a.reservePercent}%`,
        `კორიდორის სიგანე: ${a.corridorKm} კმ ხაზის თითო მხარეს`,
        "მანძილი ფიქსირებულია (არ ითვალისწინებს ამინდს, რელიეფს, სიჩქარეს ან დატვირთვას)",
      ],
      limitsTitle: "რას ვერ გვეუბნება მონაცემები",
      limits: [
        "დატენვის სიმძლავრეს (kW) და კონკრეტული მანქანის დატენვის სიჩქარეს",
        "რეალურ საგზაო მანძილს, საცობებსა და მგზავრობის დროს",
        "არის თუ არა დამტენი ახლა თავისუფალი ან გამართული",
        "ფასს სადგურების უმეტესობისთვის (მითითებულია მხოლოდ ზოგიერთზე)",
        "შეუძლია თუ არა თქვენს მანქანას სადგურის გამოყენება (მითითებულია მხოლოდ კონექტორის ტიპები)",
        "აშშ-კანადის საზღვრის გადაკვეთის წესებს",
      ],
      honest: "ასისტენტი პასუხობს მხოლოდ ამ ინსტრუმენტებისა და მონაცემების საფუძველზე. თუ რამე მონაცემებში არ არის, ამას პირდაპირ ამბობს.",
    },
    footer: {
      source: "მონაცემთა წყარო: აშშ-ის ენერგეტიკის დეპარტამენტი, ალტერნატიული საწვავის მონაცემთა ცენტრი (AFDC), Alternative Fuel Stations, საწვავის ტიპი: Electric, აშშ და კანადა, ყველა სტატუსი.",
      downloaded: "ჩამოტვირთულია 2026 წლის 27 ნოემბერს.",
      sim: "სიმულაცია განკუთვნილია მხოლოდ დაგეგმვისთვის და არა ნავიგაციისთვის.",
    },
  },
};

export type Dict = (typeof dict)["en"];
