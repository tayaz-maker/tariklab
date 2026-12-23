import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
const dir = process.cwd() + "/public/games/tc-sim-boardworld/";
const { createGame, expandGame, loadExpansionRuntime, getActions } = await import(
  dir + "engine.mjs"
);
const { getExpansionView } = await import(dir + "expansion.mjs");
const { renderExpansion, localizeExpansionOutcome } = await import(dir + "expansion-ui.mjs");
const { chooseLanguage } = await import(dir + "i18n.mjs");
test("recovery preserves rendered expansion snapshots", async () => {
  await loadExpansionRuntime();
  let s = expandGame(createGame({ seed: 49, name: "Deniz" }));
  let v = getExpansionView(s);
  let out = {};
  let e = (x) =>
    String(x ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  let samples = [["initial", v, getActions(s)]];
  let full = structuredClone(v);
  full.family.player.died = 1;
  full.family.people.push({
    id: "family:90",
    name: "<Ada>",
    parents: [full.family.player.id],
    age: 25,
    died: null,
    retired: false,
  });
  full.family.unions.push({ first: full.family.player.id, second: "family:90", status: "married" });
  full.family.household.children.push(full.family.people.at(-1));
  Object.assign(full.economy.properties[0], {
    mortgage: 23000,
    arrears: 800,
    repairCost: 123,
    rentCashFlow: -456,
    leaseDueDay: 12,
    mortgageDueDay: 17,
    mortgagePayment: 678,
  });
  full.economy.business = {
    name: "<Shop>",
    capital: 5000,
    stock: 4,
    workers: 2,
    revenue: 8000,
    costs: 6000,
    wageDue: 300,
    taxDue: 200,
    clients: 9,
    reputation: 55,
    wageRate: 220,
    overhead: 70,
  };
  full.institutions.illness = { severity: 30, since: 3 };
  full.institutions.program = { course: "finance", sessions: 1, requiredSessions: 4, grant: 0 };
  full.events = [
    {
      at: 0,
      type: "family-adoption",
      subject: "family:90",
      detail: "<Ada> evlat edinildi ve aileye katıldı.",
    },
    { at: 0, type: "migration", subject: "izmir", detail: "istanbul:2" },
    { at: 0, type: "education", subject: full.family.player.id, detail: "Eğitim kaydı açıldı." },
    { at: 0, type: "unknown", subject: "unknown", detail: "<legacy>" },
  ];
  samples.push(
    ["populated", full, []],
    [
      "heir",
      full,
      [{ id: "family:successor:family:90", label: "Continue", description: "x", reason: "" }],
    ],
  );
  for (const f of ["v7-ankara-family-day35.state.json", "v7-izmir-family-day40.state.json"]) {
    let path = "../release-save-fixtures/" + f;
    if (fs.existsSync(path)) {
      let state = JSON.parse(fs.readFileSync(path));
      samples.push([f, getExpansionView(state), getActions(state)]);
    }
  }
  const approvedCopy = [
    [
      "Yetişkin bir ardıl yok; bu yaşam sona erdi. Kaydı dışa aktarabilir veya menüden yeni yaşam başlatabilirsin.",
      "Yetişkin bir ardıl yok; bu karakterle oynanabilir yaşam sona erdi. Aile kaydını dışa aktarabilir veya menüden yeni bir yaşam başlatabilirsin.",
    ],
    [
      "No adult successor; this life has ended. Export the family save or start a new life from the menu.",
      "No adult successor is available; this life has ended. Export the family save or start a new life from the menu.",
    ],
    [
      "Brak dorosłego następcy; życie dobiegło końca. Eksportuj zapis rodziny lub rozpocznij nowe życie z menu.",
      "Brak dorosłego następcy; to życie dobiegło końca. Wyeksportuj zapis rodziny lub rozpocznij nowe życie z menu.",
    ],
    [
      "Your character died. Continue with an eligible heir.",
      "Your character died. You can continue with an eligible heir.",
    ],
    [
      "Postać zmarła. Kontynuuj z uprawnionym następcą.",
      "Twoja postać zmarła. Możesz kontynuować z uprawnionym następcą.",
    ],
    [
      "Dziecko dołączyło do przygotowanego finansowo gospodarstwa.",
      "Do przygotowanego finansowo gospodarstwa dołączyło dziecko.",
    ],
  ];
  // The simulation's reviewed e02444eb action-copy edits are normalized only
  // for these exact IDs, languages and descriptions. Other fields and all
  // unlisted text remain part of the original byte-for-byte snapshot.
  const actionCopy = [
    {
      lang: "tr",
      ids: ["institution:withdraw"],
      current: "Ücret iadesiz. Beceriler kalır.",
      previous: "Ücret iade edilmez; kazanılan beceriler kalır.",
    },
    {
      lang: "tr",
      ids: [
        "institution:petition:skills",
        "institution:petition:health",
        "institution:petition:housing",
      ],
      current: "Belediye başvuru ve bütçeyi üç günde inceler.",
      previous: "Belediye başvuruyu ve bütçeyi üç günde değerlendirir.",
    },
    {
      lang: "tr",
      ids: ["institution:publish"],
      current: "Doğrulanmış belediye sonucunu yayımla. Güven ve kamuoyu değişir.",
      previous: "Doğrulanmış belediye sonucunu yayımla; güven ve kamuoyu değişir.",
    },
    {
      lang: "tr",
      ids: ["institution:rent-aid"],
      current: "Belediye fonu kira borcunu doğrudan öder.",
      previous: "Belediye fonu doğrudan kira borcuna aktarılır.",
    },
    {
      lang: "tr",
      ids: ["world:move:istanbul", "world:move:izmir", "world:move:ankara"],
      current: "Taşınınca aile, borç ve mülk korunur.",
      previous: "Ailen, borçların ve mülklerin taşınma sonrasında devam eder.",
    },
    {
      lang: "tr",
      ids: ["world:meal"],
      current: "Yemek ücreti şehir fiyatlarına bağlı.",
      previous: "Yemek ücreti şehrin fiyat düzeyine göre değişir.",
    },
    {
      lang: "tr",
      ids: ["world:rest"],
      current: "Dinlenirken zaman ve rutinler ilerler.",
      previous: "Dinlenirken saat ve dünyanın rutinleri ilerler.",
    },
    {
      lang: "en",
      ids: [
        "institution:petition:skills",
        "institution:petition:health",
        "institution:petition:housing",
      ],
      current: "Council reviews petition and budget within three days.",
      previous: "The council reviews the petition and budget within three days.",
    },
    {
      lang: "en",
      ids: ["institution:publish"],
      current: "Publish a verified council result. Trust and opinion change.",
      previous: "Publish a verified council outcome; trust and opinion change.",
    },
    {
      lang: "en",
      ids: ["world:move:istanbul", "world:move:izmir", "world:move:ankara"],
      current: "Family, debts and property carry over.",
      previous: "Your family, debts and property carry over when you move.",
    },
    {
      lang: "en",
      ids: ["world:meal"],
      current: "Meal cost follows local prices.",
      previous: "The meal price reflects the city's price index.",
    },
    {
      lang: "en",
      ids: ["world:rest"],
      current: "Time and world routines advance while you rest.",
      previous: "Time and the world's routines advance while you rest.",
    },
    {
      lang: "pl",
      ids: ["institution:rent-aid"],
      current: "Fundusz rady spłaca zaległy czynsz bezpośrednio.",
      previous: "Fundusz rady bezpośrednio spłaca zaległy czynsz.",
    },
    {
      lang: "pl",
      ids: ["world:meal"],
      current: "Koszt posiłku zależy od cen w mieście.",
      previous: "Cena posiłku zależy od poziomu cen w mieście.",
    },
    {
      lang: "pl",
      ids: ["world:rest"],
      current: "Odpoczynek przesuwa czas i rutyny świata.",
      previous: "Podczas odpoczynku płynie czas, a świat żyje swoim rytmem.",
    },
  ];
  function snapshotAction(action, language) {
    let description = action.description;
    const entry = actionCopy.find(
      (row) => row.lang === language && row.ids.includes(action.id) && row.current === description,
    );
    if (entry) description = entry.previous;
    // a0679fd4 moves only amounts already shown in the card's cost field out
    // of descriptions. Match the complete approved wording and reconstruct
    // the baseline with the same authoritative cost; no value is discarded.
    if (action.id.startsWith("economy:buy:")) {
      const copy = {
        tr: ["Tapu bedeli.", `Tapu bedeli ${action.cost} TL.`],
        en: ["Purchase price.", `Purchase price: ${action.cost} TL.`],
        pl: ["Cena zakupu.", `Cena zakupu: ${action.cost} TL.`],
      }[language];
      if (description === copy[0]) description = copy[1];
    }
    if (action.id.startsWith("economy:mortgage:")) {
      const compact = {
        tr: [
          "Bedel peşinattır. Aylık %0,8 faiz, %4 anapara. Üç ödenmeyen taksitte tasfiye riski.",
          `Peşinat ${action.cost} TL. Aylık %0,8 faiz ve %4 anapara; üç kaçan vade tasfiye riski yaratır.`,
        ],
        en: [
          "Cost is the deposit. Monthly: 0.8% interest, 4% principal. Three missed payments risk foreclosure.",
          `Deposit: ${action.cost} TL. Monthly 0.8% interest and 4% principal. Three missed payments risk foreclosure.`,
        ],
        pl: [
          "Koszt to wkład własny. Miesięcznie: 0,8% odsetek, 4% kapitału. Po 3 zaległościach grozi przejęcie.",
          `Wkład własny: ${action.cost} TL. Co miesiąc 0,8% odsetek i 4% kapitału. Trzy zaległości grożą przejęciem.`,
        ],
      }[language];
      if (description === compact[0]) description = compact[1];
      const templates = {
        tr: [
          /^Peşinat (\d+) TL\. Aylık %0,8 faiz, %4 anapara\. Üç ödenmeyen taksitte tasfiye riski\.$/,
          "Peşinat $1 TL. Aylık %0,8 faiz ve %4 anapara; üç kaçan vade tasfiye riski yaratır.",
        ],
        en: [
          /^Deposit: (\d+) TL\. Monthly: 0\.8% interest, 4% principal\. Three missed payments risk foreclosure\.$/,
          "Deposit: $1 TL. Monthly 0.8% interest and 4% principal. Three missed payments risk foreclosure.",
        ],
        pl: [
          /^Wkład własny: (\d+) TL\. Miesięcznie: 0,8% odsetek, 4% kapitału\. Po 3 zaległościach grozi przejęcie\.$/,
          "Wkład własny: $1 TL. Co miesiąc 0,8% odsetek i 4% kapitału. Trzy zaległości grożą przejęciem.",
        ],
      };
      const [pattern, previous] = templates[language];
      const match = pattern.exec(description);
      if (match) {
        assert.equal(Number(match[1]), action.cost, "mortgage deposit stays authoritative");
        description = description.replace(pattern, previous);
      }
    }
    return JSON.stringify({ ...action, description });
  }
  for (let language of ["tr", "en", "pl"]) {
    await chooseLanguage(language);
    const expectedTravelOutcome = {
      tr: "Yolculuk tamamlandı.",
      en: "Journey completed.",
      pl: "Podróż zakończona.",
    };
    assert.equal(
      localizeExpansionOutcome("Yolculuk tamamlandı.", language),
      expectedTravelOutcome[language],
    );
    for (let [name, view, actions] of samples)
      for (let section of ["family", "finance", "world"]) {
        let html = renderExpansion({
          view,
          actions,
          actionCard: (a) => snapshotAction(a, language),
          sectionHeader: (x) => `<h1>${e(x)}</h1>`,
          money: (n) => `[${n}]`,
          esc: e,
          language,
          section,
        });
        if (name === "initial" && section === "world") {
          const current = {tr: "Şu an: Kadıköy", en: "Currently: Kadıköy", pl: "Obecnie: Kadıköy"}[language];
          const indicators = {tr: "Semt göstergeleri", en: "District indicators", pl: "Wskaźniki dzielnicy"}[language];
          assert.ok(html.includes(current), "current district is visible");
          assert.ok(html.includes(`<summary>${indicators}</summary>`), "district details remain available");
          assert.match(html, /95 (?:dk|min) · 65 TL/, "public centre shows authoritative time and fare");
        }
        if (name === "populated" && section === "family") {
          assert.ok(html.includes("&lt;Ada&gt;"), "family names remain escaped");
          assert.ok(!html.includes("<Ada>"));
        }
        if (name === "populated" && section === "finance") {
          assert.ok(html.includes("&lt;Shop&gt;"), "business names remain escaped");
          assert.ok(!html.includes("<Shop>"));
          // Debt, arrears, repair, cash flow, instalment, then the shop's till, revenue, costs, dues and rates.
          for (const amount of [23000, 800, 123, -456, 678, 5000, 8000, 6000, 300, 200, 220, 70])
            assert.ok(html.includes(`[${amount}]`), `${language}: ${amount} stays on the property page`);
        }
        if (name === "populated" && section === "world") {
          assert.ok(html.includes("&lt;legacy&gt;"), "archived event text remains escaped");
          assert.ok(!html.includes("<legacy>"));
        }
        for (const [current, previous] of approvedCopy) html = html.replaceAll(current, previous);
        out[`${language}/${name}/${section}`] = createHash("sha256").update(html).digest("hex");
      }
  }
  // The city guide and the property page were rebuilt as rows of facts on 2026-12-23: every value
  // shown before is still there, the transit diagram moved to the table and the ambition guide to
  // the Goals page. Their hashes were renewed then; the family page is byte-for-byte the released one.
  const expected = {
    "tr/initial/family": "8a4a64b0ad91daf0cb8762dabef571f0de6b89f406f83af0b5701e6c44ec6007",
    "tr/initial/finance": "4301994504633eb521fb27e4dc9dd43e7544be08005549ab0dac8bfe8f4e543e",
    "tr/initial/world": "eb49cec368620cc925858cdf4a08295fd637d31e305ca7c0dae1252773ab5729",
    "tr/populated/family": "8d05f4bb0069161dfe559309d4847262d0ee88133a271cedd354b94f011717ce",
    "tr/populated/finance": "463338a979b7c8b1fe1b86bce05f79edb873b727864ab6c8e82d1b029af070aa",
    "tr/populated/world": "70ea8f67f4e3f2fea3e72c1d4b14875fad8c4d1526dd85e46ee7a2df22671324",
    "tr/heir/family": "f11eb8c0b90f31a933909e121d05e8216c7a84a29787812def084b811a506642",
    "tr/heir/finance": "463338a979b7c8b1fe1b86bce05f79edb873b727864ab6c8e82d1b029af070aa",
    "tr/heir/world": "70ea8f67f4e3f2fea3e72c1d4b14875fad8c4d1526dd85e46ee7a2df22671324",
    "en/initial/family": "754fed20538784efde0bc97846c4fe5d04ee5fd3e3bb81c98cdb834ad153fd29",
    "en/initial/finance": "7910f66309ac2d587b1d2ee62a0d7c79fd70445be4a5e4aec6428450a5f856a3",
    "en/initial/world": "a1af4729f20cb76711701821d1fe3953dd8fc4dfd527b3b6ebcfeb65c9063fcd",
    "en/populated/family": "3535f467513aa9b4eea9912f0203bfb291537c8814a3610eca843b50ec15c16a",
    "en/populated/finance": "7fff3faad8cc9664e6043a33b9fd4ae5e863940453957858458409566d0bdccf",
    "en/populated/world": "5b90f5e5733eb383bdb38ed10d0e8241a155670c15520332313a25f664af9e01",
    "en/heir/family": "7e7554fd47a7b97a393c286b52352ee0a408f5fc7964b73306de155ca092b5ea",
    "en/heir/finance": "7fff3faad8cc9664e6043a33b9fd4ae5e863940453957858458409566d0bdccf",
    "en/heir/world": "5b90f5e5733eb383bdb38ed10d0e8241a155670c15520332313a25f664af9e01",
    "pl/initial/family": "146f825c308b5e048a7bcead9fe1e641d777062063b6a9e675f879e557394217",
    "pl/initial/finance": "576f512ff28668ec189f7df0e406052db2567c7b414e48876368aeb1392aaff6",
    "pl/initial/world": "e5f1171e4610e3a3fdd684066460d2b0cbf72b8958ecbcfc74310576c3609a53",
    "pl/populated/family": "bd8145681ee28e0b41f18600ea70e9449260d69e965a4a61ba4aba0e0421db4a",
    "pl/populated/finance": "19a047a0b5d081314406cb8da2def1d6f11c07cd7f015166baa15f00a56d807c",
    "pl/populated/world": "b675b03a98d47fb125d21fb512eb69e9e981d9b5201fda26032fdc26be066fe1",
    "pl/heir/family": "00cfa7f37ca3d9113832b18e4fff775f48783e17057c0817e088eb39292513f2",
    "pl/heir/finance": "19a047a0b5d081314406cb8da2def1d6f11c07cd7f015166baa15f00a56d807c",
    "pl/heir/world": "b675b03a98d47fb125d21fb512eb69e9e981d9b5201fda26032fdc26be066fe1"
};
  for (const [name, digest] of Object.entries(out)) assert.equal(digest, expected[name], name);
});
