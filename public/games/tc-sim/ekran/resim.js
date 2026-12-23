/** Which picture belongs to a thing, a job, a school or a home. All of them are photographs of models built in code. */
import { evDonemi, kucukYol } from "./sahne.js?v=10";
import { gorunumOf } from "./gorunum.js?v=10";
import { ikon } from "./ikon.js?v=10";
import { portre } from "./portre.js?v=10";

const urun = (ad) => new URL(`../assets/urun/${ad}.webp`, import.meta.url).href, yer = (ad) => new URL(`../assets/ev/k-${ad}.webp`, import.meta.url).href;
const RESIMLI = new Set("appliance bed bike cafe car_service casino cassette cheap_clothes cinema cleaning clothing club_night coffee concert daytrip dentist dinner dvd_rental entertainment family_gift feature_phone friend_gift furniture gaming gift grocery gym_drop haircut headphones heavy_drink hobby homefilm international internet_cafe_hour laptop luxury_watch mobile_data new_phone newspaper nightlife office online_film partner_gift pet_care phone_plan private_clinic reading remote_course repair restaurant romantic scooter sports status_shoes takeaway theatre therapy vacation video_rental weekend workwear".split(" "));
const BASKA = { privateweekend: "weekend", betting: "casino", phone: "new_phone", computer: "laptop", streaming: "online_film", music: "headphones", gym: "gym_drop", dating: "new_phone" };
/** Picture of something for sale; an empty string where none fits. */
export function urunResmi(id, year = 2027) {
  let ad = BASKA[id] || id;
  if (ad === "new_phone" && year < 2008) ad = "feature_phone";
  if (ad === "laptop" && year < 2004) ad = "internet_cafe_hour"; // a computer was a box then
  return RESIMLI.has(ad) ? urun(ad) : "";
}
export const aracResmi = (tier) => urun(`arac_${tier}`);
// A job is shown by the thing that is always in its hands.
const IS = "is_kasa:market,cashier_big is_kurye:courier repair:technician,master_tech is_kablo:electrician haircut:hairdresser headphones:callcenter laptop:support_it,dev_jr,developer,freelance_any cleaning:cleaner is_canta:office,specialist,manager_office,hr_asst,startup is_hesap:accountant_jr,accountant is_muhur:bank_teller,clerk_public,civil_specialist,banker office:product_lead restaurant:waiter coffee:barista is_sapka:security is_kask:factory,engineer,foreman,construction,municipal is_koli:warehouse,logistics_lead is_taksi:taxi is_kamyon:driver_logistics clothing:sales_floor is_anahtar:realestate_asst,realtor is_hesap:sales_lead grocery:shop_owner private_clinic:nurse_aide,nurse,nurse_senior,doctor_res is_ilac:pharmacy_tech reading:teacher_aide,teacher is_mezun:academic_asst hobby:designer_jr,apprentice_craft is_mikrofon:media_runner,journalist club_night:club_staff concert:musician_gig is_terazi:lawyer_jr,lawyer";
const ISTE = new Map(IS.split(" ").flatMap((row) => { const [ad, ids] = row.split(":"); return ids.split(",").map((id) => [id, ad]); }));
export const isResmi = (jobId) => urun(ISTE.get(jobId) || "is_canta");
const DUKKAN = { repair: "repair", market: "grocery", internet: "internet_cafe_hour", device: "new_phone", digital: "is_koli" };
export const dukkanResmi = (id) => urun(DUKKAN[id] || "is_kasa");
const OKUL = { vocational_course: "repair", university: "is_mezun", associate_admin: "is_muhur", open_uni: "remote_course", bootcamp: "laptop", language_course: "reading", driving_license: "arac_used", apprentice_path: "is_kask", health_support: "is_ilac", nursing_assoc: "private_clinic", sales_cert: "is_kasa", accounting_cert: "is_hesap", kpss_prep: "is_muhur", law_faculty: "is_terazi", edu_faculty: "reading", creative_school: "hobby", tech_uni: "is_kablo", masters_work: "is_mezun" };
export const okulResmi = (id) => urun(OKUL[id] || "is_mezun");
const EV = { family: "aile", shared: "ortak", studio: "studyo" };
export const evResmi = (state, homeId) => yer(EV[homeId] ? `${EV[homeId]}-${evDonemi(state, homeId)}` : "sokak");
export const sokakResmi = () => yer("sokak");

// A weekly choice shows the person it is about, or the thing it is done with; the place stands in for the rest.
const KISI = { family: "aile", "call-anne": "anne", friend: "mehmet", "reconnect-mehmet": "mehmet", "help-friend": "mehmet", "lend-friend": "mehmet", "partner-evening": "partner", "partner-file": "partner", "pocket-family-debt": "anne", "pocket-family-repay": "anne" };
const ESYA = { rest: "bed", "quiet-evening": "reading", "reset-routine": "coffee", exercise: "gym_drop", "body-care": "private_clinic", "hatir-full": "gift", "hatir-small": "friend_gift", overtime: "*", "peer-shift": "*", "march-overtime": "*", "practice-skill": "is_canta", "job-search": "newspaper", "home-routine": "cleaning", "budget-check": "is_hesap", "parent-budget": "is_hesap", "pocket-gold": "luxury_watch", "pocket-sell": "is_koli", "pocket-volunteer": "grocery", "march-move": "is_koli", "risk-night": "nightlife", "risk-shortcut": "is_koli", "icra-evidence": "is_muhur", "icra-counsel": "is_terazi", "icra-appeal": "is_terazi", "icra-wage": "is_hesap", "icra-object": "is_muhur", "icra-pay": "is_hesap", "icra-installment": "is_hesap", "icra-ignore": "is_canta" };
export function kartGorseli(state, id, kart) {
  let who = KISI[id];
  if (who === "partner") who = state.social?.currentPartnerNpcId;
  if (who === "aile") who = ["anne", "baba", "kardes"].find((k) => state.people?.some((p) => p.id === k && !p.deceased));
  if (who && state.people?.some((p) => p.id === who)) return `<span class="oneri-simge yuzlu">${portre(gorunumOf(state, who))}</span>`;
  const ad = ESYA[id], src = ad === "*" ? (state.career?.jobId ? isResmi(state.career.jobId) : urun("is_canta")) : ad ? urun(ad) : "";
  return src ? `<span class="oneri-simge esyali"><img src="${src}" alt="" loading="lazy" decoding="async" draggable="false"></span>` : `<span class="oneri-simge s-${kart.raf}" style="--yer:url('${kucukYol(state, kart)}')">${ikon(kart.simge)}</span>`;
}
