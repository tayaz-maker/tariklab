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
      for (let section of ["family", "finance", "world", "civic", "night", "stories", "log"]) {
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
        }
        if (name === "initial" && section === "civic")
          assert.match(html, /95 (?:dk|min) · 65 TL/, "public centre shows authoritative time and fare");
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
        if (name === "populated" && section === "log") {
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
  // On 2026-12-24 the city guide was divided between the apps of the phone: the map, the offices, the
  // underworld, the stories and the journal. Family and property kept their hashes.
  const expected = {
    "tr/initial/family": "8a4a64b0ad91daf0cb8762dabef571f0de6b89f406f83af0b5701e6c44ec6007",
    "tr/initial/finance": "4301994504633eb521fb27e4dc9dd43e7544be08005549ab0dac8bfe8f4e543e",
    "tr/initial/world": "01cbc5612d2ad1275d408184f8d7266aecc9c7f978188808381c1d340ca6a296",
    "tr/initial/civic": "a2a941ca6f51d5ff523e00f4215aa0476467cb59279c91bb456b93493f81c9f3",
    "tr/initial/night": "120cbf4d3a4291ee1abed0f0ebeb350e247b754e649832bf014750a02e39f362",
    "tr/initial/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "tr/initial/log": "72318b0ace4b2ba94e02a90ab333ffb9b079a0d23d3471b124a1017075f8fc6d",
    "tr/populated/family": "8d05f4bb0069161dfe559309d4847262d0ee88133a271cedd354b94f011717ce",
    "tr/populated/finance": "463338a979b7c8b1fe1b86bce05f79edb873b727864ab6c8e82d1b029af070aa",
    "tr/populated/world": "01cbc5612d2ad1275d408184f8d7266aecc9c7f978188808381c1d340ca6a296",
    "tr/populated/civic": "a7a980e699d6a1a8572545cc4e1f695384c132d4868ae0bb32785de9b6a3158d",
    "tr/populated/night": "120cbf4d3a4291ee1abed0f0ebeb350e247b754e649832bf014750a02e39f362",
    "tr/populated/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "tr/populated/log": "680013d87217b846d3d5049145d86ae2c6bf6e4c21636d4c0a43146361521c83",
    "tr/heir/family": "f11eb8c0b90f31a933909e121d05e8216c7a84a29787812def084b811a506642",
    "tr/heir/finance": "463338a979b7c8b1fe1b86bce05f79edb873b727864ab6c8e82d1b029af070aa",
    "tr/heir/world": "01cbc5612d2ad1275d408184f8d7266aecc9c7f978188808381c1d340ca6a296",
    "tr/heir/civic": "a7a980e699d6a1a8572545cc4e1f695384c132d4868ae0bb32785de9b6a3158d",
    "tr/heir/night": "120cbf4d3a4291ee1abed0f0ebeb350e247b754e649832bf014750a02e39f362",
    "tr/heir/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "tr/heir/log": "680013d87217b846d3d5049145d86ae2c6bf6e4c21636d4c0a43146361521c83",
    "en/initial/family": "754fed20538784efde0bc97846c4fe5d04ee5fd3e3bb81c98cdb834ad153fd29",
    "en/initial/finance": "7910f66309ac2d587b1d2ee62a0d7c79fd70445be4a5e4aec6428450a5f856a3",
    "en/initial/world": "e3ae5469b8b36f9c8c58f54ce43f6df7b7d0ce166db22b1df8f2f6404214d09d",
    "en/initial/civic": "10f8fe807154c058cb197dcd8b17a55780cbbb78be34a7370abfe022e1316a9f",
    "en/initial/night": "08c796309e5bf22c62e7b1fb19615b69e2aaa4dfd8b8a7d157b779e5da44664b",
    "en/initial/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "en/initial/log": "1960ebc5efd19343078490447725765841e9a5752b9027447c99ec7397de34fc",
    "en/populated/family": "3535f467513aa9b4eea9912f0203bfb291537c8814a3610eca843b50ec15c16a",
    "en/populated/finance": "7fff3faad8cc9664e6043a33b9fd4ae5e863940453957858458409566d0bdccf",
    "en/populated/world": "e3ae5469b8b36f9c8c58f54ce43f6df7b7d0ce166db22b1df8f2f6404214d09d",
    "en/populated/civic": "924e608982109de6cf7cab4ca7974f1b69d046d5fe44c911099f0ac11205ec99",
    "en/populated/night": "08c796309e5bf22c62e7b1fb19615b69e2aaa4dfd8b8a7d157b779e5da44664b",
    "en/populated/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "en/populated/log": "e44473f64113c7347fa48d7c559449548e2d715049413ff16835b24dfaa80fb9",
    "en/heir/family": "7e7554fd47a7b97a393c286b52352ee0a408f5fc7964b73306de155ca092b5ea",
    "en/heir/finance": "7fff3faad8cc9664e6043a33b9fd4ae5e863940453957858458409566d0bdccf",
    "en/heir/world": "e3ae5469b8b36f9c8c58f54ce43f6df7b7d0ce166db22b1df8f2f6404214d09d",
    "en/heir/civic": "924e608982109de6cf7cab4ca7974f1b69d046d5fe44c911099f0ac11205ec99",
    "en/heir/night": "08c796309e5bf22c62e7b1fb19615b69e2aaa4dfd8b8a7d157b779e5da44664b",
    "en/heir/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "en/heir/log": "e44473f64113c7347fa48d7c559449548e2d715049413ff16835b24dfaa80fb9",
    "pl/initial/family": "146f825c308b5e048a7bcead9fe1e641d777062063b6a9e675f879e557394217",
    "pl/initial/finance": "576f512ff28668ec189f7df0e406052db2567c7b414e48876368aeb1392aaff6",
    "pl/initial/world": "998c2b34063083fb0743fa600066e962306d51ff6c0d5219151df4cf03ee6084",
    "pl/initial/civic": "4d676873f1e668dda2ec3e02a998063a34680fc8aaa61a410cd4922030e0f0fb",
    "pl/initial/night": "7434954e623fb26970434674aab1fd38046ef045df1939182466c8071ff3cd36",
    "pl/initial/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "pl/initial/log": "79773c2d94659aa2f12ed6d19ff5bbd0b9ef2dff57a184e2cfe9c7f14281893c",
    "pl/populated/family": "bd8145681ee28e0b41f18600ea70e9449260d69e965a4a61ba4aba0e0421db4a",
    "pl/populated/finance": "19a047a0b5d081314406cb8da2def1d6f11c07cd7f015166baa15f00a56d807c",
    "pl/populated/world": "998c2b34063083fb0743fa600066e962306d51ff6c0d5219151df4cf03ee6084",
    "pl/populated/civic": "ff3606a4b587542e6c8a6ab8b3054e907411b0e696a596abf2b33529cb0c9cc5",
    "pl/populated/night": "7434954e623fb26970434674aab1fd38046ef045df1939182466c8071ff3cd36",
    "pl/populated/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "pl/populated/log": "843a432e9114ab5d54586cfe8009d3a31fcc3f0c7d831f334d70d4d0381cda4d",
    "pl/heir/family": "00cfa7f37ca3d9113832b18e4fff775f48783e17057c0817e088eb39292513f2",
    "pl/heir/finance": "19a047a0b5d081314406cb8da2def1d6f11c07cd7f015166baa15f00a56d807c",
    "pl/heir/world": "998c2b34063083fb0743fa600066e962306d51ff6c0d5219151df4cf03ee6084",
    "pl/heir/civic": "ff3606a4b587542e6c8a6ab8b3054e907411b0e696a596abf2b33529cb0c9cc5",
    "pl/heir/night": "7434954e623fb26970434674aab1fd38046ef045df1939182466c8071ff3cd36",
    "pl/heir/stories": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    "pl/heir/log": "843a432e9114ab5d54586cfe8009d3a31fcc3f0c7d831f334d70d4d0381cda4d",
};
  for (const [name, digest] of Object.entries(out)) assert.equal(digest, expected[name], name);
});
