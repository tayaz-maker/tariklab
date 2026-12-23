/**
 * Where an event happens and who is speaking. One line per place and speaker.
 *
 * Two readers: the engine keeps home, work and street events away from somebody
 * who is in the barracks or in custody, and the event window shows the right
 * place and the right face. Text, choices and effects stay in the event files.
 */
const LINES = `
ev partner relationship_tension separation_review separation_discussion relationship_breakup family_intent_discussion family_intent_review cohabitation_discussion cohabitation_move household_adjustment household_honeymoon household_families engagement_preparation marriage_discussion marriage_commitment parent_planning parent_planning_review parent_confirm parent_preparation parent_care_review parent_budget_review parent_housing_review sex_protection sex_consequence_callback partner_grocery_list partner_tired_evening lc_partner_slow lc_partner_tea lc_care_day lc_care_night lc_overtime_partner lc_secret_kept lc_sleep_debt life_depth_relationship_reckoning
ev anne family_budget_talk family_late_night family_money_check mom_needs_money jobless_family_ask family_independence_talk family_independence_followup family_expectation_window family_expectation_followup house_family_dropin rl_chn15_comment rl_chn15_later rl_chn17_family life_anne_komsu_compare life_anne_elif_dinner life_unexpected_bill life_chn12_anne_asks life_chn12_table life_chn14_promise life_chn14_due life_chn14_after health_support_disclosure household_family_visit parent_family_support fam_marriage_pressure lc_metro_notice lc_bayram_invite lc_bayram_table lc_nikah_ask lc_nikah_wait lc_nikah_held lc_abroad_family lc_staff_keep lc_near_family lc_near_family_week lc_near_job_quiet lc_exam_form lc_grandma_care lc_grandma_tired lc_crisis_home lc_aunt_again lc_anne_ask lc_anne_pot lc_funeral_house lc_iftar_table lc_jobless_ad lc_jobless_week midlife_family_obligation midlife_family_obligation_followup family_privacy family_marriage_hint fam_bayram_travel lc_mehmet_cash romance_privacy secret_confrontation family_circle_reaction
ev baba edu_family_doubt life_baba_benzin life_baba_ask_money family_obligation lc_crisis_home_week lc_father_cough lc_nikah_money
ev kardes le_sibling_crisis_return lc_sibling_back
ev elif elif_stayed_over elif_alone_at_home elif_morning_after pregnancy_scare life_elif_phone life_chn12_elif_hears
ev selin lc_selin_visit
ev mehmet life_mehmet_secret
ev evark money_shared_internet roommate_fight housing_squeeze
ev komsu house_neighbor_noise rl_chn16_neighbor lc_neighbor lc_neighbor_day lc_sugar_ask lc_sugar_back lc_dues_meet
ev kapici house_lock_broken rl_chn16_repair rl_chn16_deposit lc_dues_paint lc_downsize_key lc_key_keep lc_key_give lc_name_plate
ev usta lc_stay_repair
ev evsahibi lc_kira_letter lc_landlord_sale lc_rent_weight lc_deposit_ask
ev cocuk child_peer_concern child_relationship_conflict child_autonomy_disclosure child_activity_choice child_conflict_repair child_autonomy_followup child_activity_review child_future_discussion child_budget_shock adult_child_discussion lc_child_table lc_child_fever_night lc_child_ask lc_child_year lc_child_transfer
ev buyuk fam_elder_care
ev - burnout_warning unemployed_pressure tuition_pressure retire_morning single_quiet_sunday jobless_silence money_relief_choice money_relief_due privacy_context_event midlife_career_family_pressure retirement_planning retirement_transition education_path_window education_window_followup perception_reality_gap health_recovery_review health_inactivity_review health_overload_outcome health_recovery_outcome health_inactivity_outcome health_support_callback le_regret_call le_old_guarantee le_old_guarantee_return comparison_circle_update lc_ot_body lc_exam_night lc_manage_night lc_crisis_alone lc_card_interest lc_quiet_flat lc_metro_move lc_kira_search lc_downsize_talk lc_downsize_box lc_own_table lc_home_radio lc_home_window lc_box_open lc_box_leave lc_leave_monday lc_goal_housing lc_newyear_alone lc_sunday_empty lc_night_lamp lc_late_clinic lc_arrears_quiet lc_ref_file lc_near_guest class_shift wedding_budget_reflection housing_move_followup market_hangover infidelity_tempt
tel mehmet social_invitation loan_repayment night_call_mehmet mehmet_ignored_ping payday_iban_help mehmet_debt_story rl_chn17_result rl_chn18_story life_mehmet_new_job life_mehmet_needed_you mehmet_needs_money money_ask_mehmet_small lc_crisis_alone_week lc_wedding_skip lc_wedding_cold lc_mehmet_payback lc_mehmet_coldcash lc_old_number lc_old_silence lc_old_photo lc_wedding_year lc_mehmet_years
tel elif elif_old_photo_like elif_seen_not_replied partner_location_ping life_elif_weekend_alone life_regret_text life_chn11_elif_waits life_chn13_elif_comment life_chn11_saturday_ask lc_elif_calendar lc_elif_distance lc_elif_pace elif_neglect_week
tel anne family_holiday_visit family_group_photo lc_bayram_cold lc_funeral_call lc_funeral_cold lc_iftar_cold lc_selin_photo lc_own_call
tel kardes le_sibling_crisis lc_sibling_rent
tel selin lc_selin_ring lc_selin_cold
tel emre lc_emre_loan
tel burak lc_metro_offer lc_cert_door lc_abroad_offer lc_mentor_leave lc_mentor_ref lc_ref_offer lc_ref_debt lc_consult_ask lc_consult_end lc_old_office_mail lc_reference_ask network_referral_offer network_referral_followup
tel buyuk fam_emergency_ask family_funeral
tel evsahibi lc_deposit_wait
tel memur scam_call lc_credit_limit lc_card_sms lc_car_taksit lc_arrears_letter lc_tax_notice lc_pension_day
tel tanidik network_reconnect_news former_contact_reconnect network_ask_help le_regret_call_return net_npc_job_shift lc_old_street lc_leave_clean lc_photo_ask lc_quiet_return network_favor_due
tel mudur rl_chn17_lead life_saturday_shift lc_kres_fever job_tech_oncall
is mudur work_review job_pressure job_start job_market_late_close job_market_missing_item job_spec_deck body_skipped_lunch rl_chn15_overtime life_work_credit life_work_mistake life_chn13_morning_work career_responsibility_offer career_responsibility_review career_promotion_window career_promotion_review job_security_warning job_security_review work_bad_boss le_workplace_voice_return life_depth_overwork_echo life_depth_education_leverage lc_ot_window lc_local_promo lc_staff_ceiling lc_id_stamp lc_iftar_call experience_opportunity education_opportunity le_second_city
is isark job_office_meeting job_office_form mid_plateau_desk life_office_rumor work_mentor work_layoff_rumor work_accident le_workplace_voice lc_local_team lc_office_cc lc_office_side lc_last_desk lc_consult_month late_career_workload health_overload_review lc_kres_list lc_clinic_slot
is musteri job_tech_part lc_free_offer lc_free_month lc_side_tax
is guvenlik lc_last_badge lc_jobless_call
kafe mehmet mehmet_elif_gossip promise_mehmet_reference reference_promise_outcome reference_followup_positive reference_followup_negative social_help_request friend_followup debt_elif_comment single_third_wheel jobless_mehmet_lead rl_chn18_trip rl_chn18_next life_meyhane_tab life_chn13_night life_depth_friend_return mehmet_learns_secret
kafe elif romantic_opportunity partner_transition elif_what_are_we elif_asks_about_secret life_elif_shared_bill life_chn11_elif_remembers move_in_with_elif
kafe burak lc_cert_offer
kafe tanidik romance_wide_meet net_referral_offer net_intro_chance visa_talk network_return_favor network_housing_conversation lc_old_street_bill lc_club_chair lc_club_absent
kafe selin network_housing_lead
kafe musteri job_spec_dinner
kafe isark lc_afterwork lc_afterwork_bill lc_plaza_lunch lc_plaza_invite lc_status_dinner
sokak mehmet moving_help_mehmet lc_move_help_echo
sokak elif life_commitment_pace lc_elif_walk
sokak selin weak_selin_favor
sokak musteri job_courier_rain job_courier_dispute
sokak komsu lc_near_job lc_stay_stair
sokak galerici lc_car_offer
sokak polis illegal_close_call
sokak - lc_morning_walk lc_car_echo lc_near_sunday lc_funeral_year
durak - commute_fatigue lc_metro_month lc_morning_empty lc_stair_week le_second_city_return
durak sofor lc_winter_bus
durak anne lc_bayram_year
sinif hoca study_workload_pressure education_completed edu_shift_clash lc_cert_exam lc_english_ad lc_english_talk lc_late_school lc_late_exam child_school_transition child_attendance_concern
sinif emre weak_emre_notes
hastane doktor health_warning body_pharmacy lc_clinic_result lc_manage_pain lc_morning_year
hastane baba fam_aging_clinic lc_father_clinic lc_father_hospital
hastane partner parent_birth lc_partner_clinic
hastane buyuk lc_aunt_call
ev - veda_baba veda_anne veda_buyuk
sokak - veda_yil
resmi memur lc_id_queue military_letter
resmi hakim criminal_hearing criminal_verdict
resmi avukat child_other_parent_contact child_contact_followup
dugun kuzen cousin_wedding_gold single_wedding_invite
dugun mehmet lc_wedding_invite lc_wedding_return wedding_reciprocity_return
carsi esnaf lc_side_stall
resmi komutan military_window
kafe tanidik social_promise_due
`;
const PLACE = new Map();
for (const line of LINES.trim().split("\n")) {
  const [yer, kim, ...ids] = line.trim().split(/\s+/);
  for (const id of ids) PLACE.set(id, { yer, kim: kim === "-" ? "" : kim });
}
// Stories that need a thing nobody owned yet: no blue ticks in 1986, no IBAN in 1999.
const SINCE = {
  1998: "job_spec_deck lc_sibling_back lc_child_fever_night",
  2000: "mehmet_ignored_ping payday_iban_help life_mehmet_new_job life_elif_weekend_alone life_saturday_shift life_chn11_elif_waits rl_chn17_result network_ask_help infidelity_tempt lc_car_taksit lc_crisis_alone lc_wedding_skip lc_elif_calendar lc_sibling_rent lc_child_ask lc_card_sms life_work_mistake lc_local_promo lc_office_cc lc_mentor_leave lc_mentor_ref lc_ref_offer lc_ref_debt lc_last_desk lc_consult_ask lc_consult_end lc_old_office_mail lc_abroad_offer lc_metro_offer lc_elif_walk lc_iftar_table lc_pension_day",
  2003: "lc_exam_form lc_exam_night money_shared_internet",
  2006: "lc_cert_door lc_kira_search lc_father_hospital lc_arrears_letter",
  2008: "lc_mehmet_payback lc_deposit_wait lc_emre_loan lc_tax_notice",
  2010: "lc_clinic_slot",
  2012: "elif_old_photo_like mehmet_debt_story elif_seen_not_replied partner_location_ping family_group_photo rl_chn18_story life_regret_text life_elif_phone life_chn13_elif_comment lc_old_street lc_bayram_cold lc_wedding_cold lc_mehmet_coldcash lc_funeral_cold lc_iftar_cold lc_selin_photo lc_selin_cold lc_leave_clean lc_wedding_year lc_quiet_flat lc_old_photo",
  2016: "job_courier_rain job_courier_dispute",
};
const YEAR = new Map(Object.entries(SINCE).flatMap(([year, ids]) => ids.split(" ").map((id) => [id, Number(year)])));
/** Could this happen in the year the player is living in? */
export const donemeUygun = (id, year) => (YEAR.get(id) || 0) <= (Number.isFinite(year) ? year : 9999);
export const OLAY_DONEMLERI = YEAR;

// Amounts the texts say aloud without a currency sign ("2.500 lazım"). The window
// prints them in the money of the period, next to effects that already are.
const SPOKEN = { mehmet_needs_money: [2500, 1000], cousin_wedding_gold: [800], mom_needs_money: [800], payday_iban_help: [600], job_tech_part: [740], money_shared_internet: [480], money_ask_mehmet_small: [400], body_pharmacy: [95], rl_chn18_trip: [650], life_elif_shared_bill: [640], life_unexpected_bill: [1800], life_meyhane_tab: [1100], life_baba_ask_money: [1200], lc_mehmet_cash: [3500] };
/** Rewrites spoken amounts in any language: 2.500, 2,500, 2 500 and 2500 all mean the same sum. */
export function soylenenTutar(id, text, money) {
  let out = String(text ?? "");
  for (const amount of SPOKEN[id] || []) {
    const digits = String(amount).replace(/\B(?=(\d{3})+$)/g, "[.,\\s\u00a0]?");
    out = out.replace(new RegExp(`(?<![\\d₺.,])${digits}(?!\\d|[.,]\\d)(?:\\s?(?:TL|lira|liras|liry|lir)\\b)?`, "gu"), () => money(amount));
  }
  return out;
}

/** `yer`: ev, tel, is, kafe, sokak, durak, sinif, hastane, resmi, dugun, carsi. `kim`: a person id or a role. */
export const olayYeri = (id) => PLACE.get(id) || { yer: "ev", kim: "" };
/** A warning heard three times waits longer before it is told again: up to five years. */
export const yankiMolasi = (state, id, gap = 16) => { const echo = state.flags?.eventEcho?.[id]; return echo?.count > 2 ? echo.week + Math.min(240, gap * echo.count) : 0; };
/** A story told by somebody who has died is never told. */
export const konusanHayatta = (state, id) => { const { kim } = olayYeri(id), who = kim === "partner" ? state.social?.currentPartnerNpcId : kim; return !who || state.people?.find((p) => p.id === who)?.deceased !== true; };
export const olayYeriVar = (id) => PLACE.has(id);
export const OLAY_YERLERI = PLACE;
