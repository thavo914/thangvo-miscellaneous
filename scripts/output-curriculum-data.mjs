// Authored teaching content. These scenarios are exercises, not claims about future user activity.
const phrase = (term, meaning, dailyQ, daily, techQ, tech, source = 'FSRS · week-30/weekly-source.md') =>
  ({ term, meaning, dailyQ, daily, techQ, tech, source });
const error = 'Sổ lỗi · b2-roadmap/error-log.md';
const extra = 'Bổ sung giáo án · chưa phải thẻ FSRS';
export const phrases = {
  plan: phrase('plan on + V-ing', 'dự định làm gì',
    'What are you planning for the weekend?', "I plan on / visiting my parents / after my Saturday morning run.",
    'What will you work on after lunch?', "I plan on / checking the failed batch / after our team meeting."),
  due: phrase('due to', 'do, bởi vì + danh từ',
    'Why is your delivery late?', "My delivery is late / due to heavy rain / near the local warehouse.",
    'Why is the report late?', "The report is late / due to a failed upload / from our supplier."),
  hand: phrase('on hand', 'có sẵn để dùng',
    'Can we cook without going shopping?', "We have enough rice / and vegetables on hand / for dinner tonight.",
    'Can we investigate without requesting more logs?', "We have enough logs / on hand to check / the failed upload now."),
  case: phrase('In that case', 'nếu vậy thì',
    'The outdoor tables are all wet. What now?', "In that case, / let's sit inside / and order some coffee while we wait.",
    'The new table is not ready. What now?', "In that case, / let's use yesterday's snapshot / and clearly label its date."),
  talk: phrase('talk it over', 'bàn kỹ trước khi quyết định',
    'Are you ready to book the holiday?', "I'd like to / talk it over with my family / before booking the trip.",
    'Can you approve the design right now?', "Let's talk it over / with the team / before we approve the new design."),
  happen: phrase('happen to', 'tình cờ có hoặc biết',
    'Can you help me find a phone charger?', "I happen to have / a spare charger / that you can borrow this afternoon.",
    'Does anyone have an example of the failing input?', "I happen to have / a sample file / that shows the same error."),
  meet: phrase('meet your requirements', 'đáp ứng yêu cầu của bạn',
    'Is this room suitable for my stay?', "This room should / meet your requirements / because it has a desk and reliable Wi-Fi.",
    'Will this report be useful to Finance?', "This report should / meet your requirements / because it includes daily totals by region."),
  another: phrase('for another three days', 'thêm ba ngày nữa',
    'When do you need to return the borrowed bike?', "I can keep / the borrowed bike / for another three days before returning it.",
    'When will we remove the old table?', "We'll keep / the old table available / for another three days during the migration."),
  sense: phrase('That makes sense', 'nghe hợp lý',
    'Shall we leave early to avoid the traffic?', "That makes sense, / so let's leave early / and have breakfast near the station.",
    'Should we test on a small sample first?', "That makes sense, / so let's test a small sample / before running the full batch."),
  arrangements: phrase('arrangements', 'việc thu xếp cụ thể',
    'Have you sorted out your airport transport?', "I've made arrangements / for an early taxi / so we won't miss our flight.",
    'Who will check the dashboard while you are away?', "I've made arrangements / for Linh to check / the dashboard while I'm away."),
  place: phrase('take place', 'diễn ra theo lịch',
    'When is the running club meeting?', "The club meeting will / take place on Saturday / after our easy morning run.",
    'When is the review of the release?', "The release review will / take place tomorrow morning / before we change the schedule."),
  short: phrase('long story short', 'tóm lại; dùng khi thực sự cần tóm tắt',
    'Did you manage to get home?', "Long story short, / I missed the last bus / and took a taxi home.",
    'What happened to the overnight batch?', "Long story short, / the upload failed / and we restored yesterday's verified snapshot."),
  recommend: phrase('recommend + V-ing', 'đề xuất làm gì; không dùng recommend me',
    'Which route would you suggest for a relaxed run?', "I'd recommend / taking the riverside route / because it has fewer cars in the morning.",
    'How should we check this change?', "I'd recommend / testing one partition first / because we can inspect the results quickly.", error),
  tell: phrase('tell someone not to + verb', 'bảo ai đừng làm gì',
    'Your friend wants to take a flooded road. What will you say?', "I'll tell him / not to take that road / because the river has flooded it.",
    'Someone may rerun the batch before the fix. What will you do?', "I'll tell the team / not to rerun the batch / until we finish checking.", error),
  wait: phrase('wait for + noun + to + verb', 'chờ ai hoặc việc gì xảy ra',
    'Why have you not left the restaurant yet?', "We're waiting for / our friend to arrive / before we order dinner together.",
    'What is blocking the reload?', "We're waiting for / the supplier to confirm / which file contains the corrected records.", error),
  past: phrase('past simple + finished time', 'quá khứ đơn với thời gian đã kết thúc',
    'When did you return the headphones?', "I returned / the faulty headphones yesterday / and asked the shop for a replacement.",
    'When did you request access?', "I submitted / the access request on Monday / and followed up again this morning.", error),
  duration: phrase('for + duration / in + ETA', 'for = kéo dài; in = sau bao lâu',
    'How long did you wait, and when will you leave?', "I waited / for twenty minutes, / but the next bus leaves in ten minutes.",
    'How long has the job run, and when will it finish?', "The job has run / for thirty minutes / and should finish in ten minutes.", error),
  even: phrase('even though + clause', 'mặc dù; không thêm but cho cùng liên từ',
    'Why are you taking a rest day?', "Even though / the weather is good, / I'm resting because my legs still feel tired.",
    'Why are you delaying the release after tests passed?', "Even though / the tests passed, / we still need to check the production settings.", error),
  clarify: phrase('Could you clarify ...?', 'nhờ làm rõ điều cụ thể',
    'You are unsure whether breakfast is included. What do you ask?', "Could you clarify / whether breakfast is included / in the price of this room?",
    'Does the request include archived accounts?', "Could you clarify / whether the report should include / accounts that we archived last month?", extra),
  confirm: phrase('Just to confirm', 'xác nhận lại một thông tin',
    'You want to check the collection time. What do you ask?', "Just to confirm, / should I collect the parcel / before the shop closes at six?",
    'You want to check the delivery format. What do you ask?', "Just to confirm, / do you need a CSV file / rather than a dashboard link?", extra),
  mean: phrase('Do you mean ...?', 'hỏi lại ý cụ thể',
    'Your friend says to meet at the entrance. Which one?', "Do you mean / the main entrance / or the smaller gate near the car park?",
    'Someone says the total is wrong. Which total?', "Do you mean / the daily total / or the monthly figure on the dashboard?", extra),
  before: phrase('before + present simple', 'mệnh đề thời gian tương lai không dùng will',
    'When will you pay for the repair?', "I'll check / the final price / before I agree to pay for the repair.",
    'When will you publish the replacement table?', "I'll compare / the row counts / before I publish the replacement table for Finance.", extra),
  instead: phrase('instead of + V-ing', 'thay vì làm gì',
    'What will you do if the café is full?', "Instead of / waiting outside in the rain, / we can try the café next door.",
    'Can we avoid reloading the whole dataset?', "Instead of / reloading every partition, / we can rebuild only the dates with missing records.", extra),
  aslong: phrase('as long as', 'miễn là có điều kiện cụ thể',
    'Can we move dinner to a later time?', "We can eat later / as long as / we get home before the last bus.",
    'Can the test run tonight?', "We can run / the test tonight / as long as someone checks the results tomorrow.", extra),
  concern: phrase('My main concern is ...', 'nêu một mối lo cụ thể',
    'Why do you prefer the refundable booking?', "My main concern is / losing the deposit / if our travel dates change next week.",
    'Why not release the change immediately?', "My main concern is / missing records / if the supplier changes the file format again.", extra),
  suggest: phrase('I suggest + V-ing', 'đề xuất một hành động',
    'How can we make the group trip easier to plan?', "I suggest / choosing a date first / so everyone can check their work schedule.",
    'How can we reduce risk before the release?', "I suggest / checking the backup first / so we can recover if the release fails.", extra),
  agree: phrase('I agree that ..., but ...', 'đồng tình một phần rồi nêu giới hạn',
    'Your friend wants the cheapest hotel. Do you agree?', "I agree that / price matters, / but we also need somewhere safe near the station.",
    'A teammate wants to skip the review. Do you agree?', "I agree that / speed matters, / but we still need someone to review the change.", extra),
  check: phrase("Let's check ... before ...", 'kiểm tra bằng chứng trước khi quyết định',
    'Should we replace the washing machine now?', "Let's check / the repair quote / before we decide to buy a new washing machine.",
    'Should we add more workers right now?', "Let's check / the slowest stage / before we decide to add more workers tonight.", extra),
  prefer: phrase("I'd prefer ... because ...", 'nêu lựa chọn và lý do',
    'Would you rather run early or late?', "I'd prefer / an early run / because the roads are quieter before breakfast.",
    'Would you rather use a batch or a stream?', "I'd prefer / a daily batch / because Finance only needs updated totals each morning.", extra),
  next: phrase('The next step is to ...', 'chốt bước tiếp theo',
    'How will you sort out the incorrect delivery?', "The next step is / to contact the shop / with a photo of the wrong item.",
    'What will happen after you reproduce the error?', "The next step is / to test the fix / on a small copy of the dataset.", extra)
};

// Six targets per day; E1/E2 etc are drill priorities, not fabricated measured rankings.
export const weeks = [
  { week: 30, start: '2026-12-28', topic: 'Work Updates', focus: ['E1', 'E2'], days: [
    { title: 'Báo tiến độ và đổi giờ hẹn', targets: ['plan','due','hand','case','another','sense'],
      medium: ['Why are you moving dinner rather than canceling it?', 'Why is the daily report late, and what can Finance use now?', 'Explain “due to a delayed upload” to a friend without technical terms.'],
      dialogue: [
        ['Can we still meet for dinner at six?', 'plan / work late / seven instead', "I plan on / finishing work at six. Could we meet / at seven instead?"],
        ['Is your report delayed again?', 'due to / late file / nearly done', "It's late / due to a missing file. We have the file now, / so I'm checking it."],
        ['Should we cancel if you need more time?', 'In that case / message by six / keep booking', "In that case, / I'll message you by six. Please keep / the booking for now."]
      ],
      hard: 'Should you promise a completion time when the final data file has not arrived?',
      model: ["I wouldn't promise / a fixed completion time yet.", "The missing file / is outside our control.", "If it stays late, / we have yesterday's snapshot / on hand.", "In that case, / I plan on / labeling the report as provisional.", "I'll confirm / a revised completion time / once the file arrives."],
      role: 'a friend arranging dinner while my work is running late. Offer an earlier table, then ask what happens if I miss the new time' },
    { title: 'Chốt lịch xử lý và người cập nhật', targets: ['place','talk','arrangements','wait','duration','plan'],
      medium: ['Why should the release review happen before the schedule changes?', 'How will you keep a friend informed while you wait for a delivery?', 'Explain “waiting for the upload to finish” using a simple everyday comparison.'],
      dialogue: [
        ['Can we move the backfill to tonight?', 'talk it over / owner / first', "Let's talk it over / with the owner first. We need someone / to check the results."],
        ['The owner is away. Who can cover?', 'arrangements / Linh / morning checks', "I've made arrangements / for Linh to check / the results tomorrow morning."],
        ['When will you confirm the plan?', 'review / take place / three today', "The review will / take place at three. I'll confirm / the plan after that."]
      ],
      hard: 'How should you update stakeholders when a batch has run longer than expected?',
      model: ["I'd explain / what has finished / and what is still running.", "The job has run / for forty minutes / because the input is larger.", "We're waiting for / the final partition to finish.", "I plan on / checking it again / in fifteen minutes.", "Let's talk it over / if the next check / shows no progress."],
      role: 'a tech lead planning an overnight backfill. Ask who owns the morning checks, then challenge my estimate and fallback' },
    { title: 'Báo việc phát sinh, không đổ lỗi', targets: ['happen','short','due','past','tell','case'],
      medium: ['Why would you contact a shop before returning an item?', 'What did you verify before reporting the upload failure?', 'Explain “the supplier file is invalid” without blaming the supplier.'],
      dialogue: [
        ['Your parcel arrived, but the box is damaged. Can you collect it?', 'happen to / photo / check first', "I happen to have / the delivery photo. Could you check / whether the item is damaged too?"],
        ['The item looks fine. Do you still want to complain?', 'long story short / packaging / document', "Long story short, / the packaging was damaged. I'd still like / to document it."],
        ['Should I throw the box away?', 'tell / not to / keep evidence', "Please keep it / for now. I'll tell the shop / not to close the case yet."]
      ],
      hard: 'How can you report an incident clearly when you have not confirmed its cause?',
      model: ["I'd separate / the facts / from our current guess.", "The upload failed / at eight this morning.", "I happen to have / a sample that reproduces the error.", "Long story short, / we can investigate / without changing production.", "In that case, / I'll share the findings / before naming a cause."],
      role: 'a shop assistant handling a damaged delivery. Ask for evidence, offer a replacement, then explain that collection may be delayed' },
    { title: 'Cập nhật kết quả và bàn giao', targets: ['meet','another','arrangements','sense','hand','before'],
      medium: ['Why should a handover include checks rather than just a link?', 'Why would you keep a borrowed item for three more days?', 'Explain “the report meets the acceptance criteria” in everyday English.'],
      dialogue: [
        ['Can I remove the old table after this release?', 'another three days / compare / totals', "Let's keep it / for another three days. We still need / to compare the totals."],
        ['Will the new export work for Finance?', 'meet your requirements / daily / region', "It should / meet your requirements. It includes / daily totals by region."],
        ['Who checks it while you are off?', 'arrangements / Linh / checklist', "I've made arrangements / for Linh to check it. She has / the checklist on hand."]
      ],
      hard: 'What should you include in a handover before taking a day off?',
      model: ["I'd hand over / the current status / and the next check.", "The report should / meet your requirements / after today's comparison.", "We'll keep the old table / for another three days.", "I've made arrangements / for Linh to monitor / the first run.", "She has the recovery steps / on hand / if the totals differ."],
      role: 'a teammate receiving my handover. Ask which result is verified, who owns the next check, and when we can remove the old table' },
    { title: 'Tóm tắt tuần và giữ lịch cá nhân', targets: ['short','plan','talk','case','meet','even'],
      medium: ['What changed between Monday’s estimate and Friday’s result?', 'Why might you keep a short weekend run after a busy week?', 'Turn a technical weekly update into two sentences a friend can understand.'],
      dialogue: [
        ['Do you want to join a long run tomorrow?', 'plan / easy run / tired', "I plan on / doing an easy run. I'm still tired / after this week."],
        ['Could you join for the first few kilometres?', 'talk it over / route / finish early', "Let's talk it over. I can join / if the route lets me finish early."],
        ['We can shorten the route. Does that help?', 'In that case / join / confirm tonight', "In that case, / I'd be happy to join. I'll confirm / the meeting point tonight."]
      ],
      hard: 'How would you summarize a week that included both a delay and a useful recovery?',
      model: ["Long story short, / the report is ready / after a delayed upload.", "The new export / meets the team's requirements.", "Even though / we recovered quickly, / our original estimate was too confident.", "I plan on / adding a check / before the next deadline.", "Let's talk it over / in Monday's review."],
      role: 'a running friend planning the weekend. Ask me to explain my busy week simply, then negotiate a shorter route and a clear meeting time' }
  ] },
  { week: 31, start: '2027-01-04', topic: 'Asking & Clarifying', focus: ['E2', 'E4'], days: [
    { title: 'Hỏi rõ giá và phạm vi', targets: ['clarify','confirm','mean','meet','happen','sense'],
      medium: ['Why would you confirm the full room price before paying?', 'What must you clarify before adding archived accounts to a report?', 'Explain “scope” to a friend using a room-booking example.'],
      dialogue: [
        ['We have a quiet room available. Shall I book it?', 'clarify / breakfast / included', "Could you clarify / whether breakfast is included? I'd like / to know the total price."],
        ['Breakfast costs extra. Do you still want it?', 'Do you mean / per person / per room', "Do you mean / the extra charge is per person / rather than per room?"],
        ['It is per room. Shall I confirm two nights?', 'Just to confirm / two nights / total price', "Just to confirm, / that's two nights / at the total price we discussed?"]
      ],
      hard: 'Which questions should you ask before accepting a vague reporting request?',
      model: ["I'd clarify / who will use the report / and which decision it supports.", "A vague request / can lead to unnecessary work.", "Could you clarify / whether archived accounts / belong in the total?", "Just to confirm, / I'd also ask / which date range matters.", "That makes sense / before we promise / a delivery time."],
      role: 'a hotel receptionist describing an unclear price. Let me clarify inclusions, dates, and cancellation terms before I agree' },
    { title: 'Làm rõ lỗi thay vì đoán', targets: ['mean','clarify','confirm','hand','wait','before'],
      medium: ['Why is “the dashboard is wrong” not enough to start a fix?', 'How would you clarify an unclear pickup location?', 'Explain “reproduce the issue” without engineering jargon.'],
      dialogue: [
        ['The numbers are wrong again. Can you fix them?', 'Do you mean / daily / monthly', "Do you mean / the daily total / or the monthly total? I need / one example."],
        ['The daily total differs from the CSV.', 'clarify / date / time zone', "Could you clarify / the date and time zone? That will help / me compare the same records."],
        ['It is yesterday in Vietnam time.', 'confirm / same filters / compare', "Just to confirm, / I'll use the same filters. Then I'll compare / the underlying records."]
      ],
      hard: 'How do you investigate conflicting totals without assuming either report is correct?',
      model: ["I'd compare / the definitions / before changing either report.", "We may be counting / different dates or account types.", "Do you mean / Vietnam time / when you say yesterday?", "We have a sample / on hand / to check both calculations.", "Just to confirm, / I'll document the filters / before we compare results."],
      role: 'a PM saying that a dashboard total is wrong. Give details only when I ask; challenge my assumptions about date, filters, and account status' },
    { title: 'Xác nhận lịch và điều kiện', targets: ['confirm','place','arrangements','duration','case','clarify'],
      medium: ['Why would you repeat the collection time at the end of a call?', 'How do you distinguish a thirty-minute task from a task due in thirty minutes?', 'Explain the difference between a deadline and a duration with one everyday example.'],
      dialogue: [
        ['Your repair should be ready on Friday. Can you collect it?', 'Just to confirm / before six / Friday', "Just to confirm, / can I collect it / before six on Friday?"],
        ['Yes, but the inspection may take another hour.', 'clarify / ready time / call first', "Could you clarify / whether I should call first? I don't want / to arrive before it's ready."],
        ['Please call at four. We will know then.', 'In that case / arrangements / later pickup', "In that case, / I'll call at four / and make arrangements for a later pickup."]
      ],
      hard: 'How can you make an appointment clear without sounding repetitive?',
      model: ["I'd confirm / only the details / that could change the plan.", "The start time / and the expected duration / are different things.", "Could you clarify / how long / the inspection normally takes?", "Just to confirm, / I'll call before / I leave home.", "In that case, / neither of us / needs to wait unnecessarily."],
      role: 'a repair-shop assistant arranging collection. Give an estimated finish time, then introduce a delay and ask me to confirm the revised plan' },
    { title: 'Chốt tiêu chí trước khi làm', targets: ['meet','before','clarify','mean','talk','aslong'],
      medium: ['Why does a report need an agreed definition of “active user”?', 'How would you clarify what a friend means by a cheap restaurant?', 'Explain “acceptance criteria” as a short practical checklist.'],
      dialogue: [
        ['Can you add active users to the export?', 'Do you mean / signed in / purchased', "Do you mean / users who signed in / or users who made a purchase?"],
        ['Anyone who signed in during the last month.', 'clarify / calendar month / thirty days', "Could you clarify / whether that's a calendar month / or the last thirty days?"],
        ['Use the last thirty days, ending yesterday.', 'meet requirements / example / before build', "I'll share an example / before I build it. We can check / whether it meets your requirements."]
      ],
      hard: 'Should you start building when the stakeholder says “use your judgment” but the metric is undefined?',
      model: ["I'd clarify / the metric / before building the full report.", "Different definitions / can produce very different totals.", "Could you clarify / which user action / should count?", "Let's talk it over / using a small example / rather than a full build.", "We can proceed / as long as / we agree on that definition."],
      role: 'a tech lead requesting an active-user export. Initially say “use your judgment”; let me clarify the metric, date window, and completion check' },
    { title: 'Xác nhận lại mà không hỏi lan man', targets: ['confirm','sense','case','meet','mean','next'],
      medium: ['Which three details matter most before confirming a group booking?', 'How would you summarize an agreed reporting request in two sentences?', 'Replace “validate the requirements” with a simple everyday explanation.'],
      dialogue: [
        ['Can you book somewhere for Saturday dinner?', 'Do you mean / six people / seven', "Do you mean / six people at seven, / like we discussed yesterday?"],
        ['Yes, but one person needs a vegetarian meal.', 'meet requirements / menu / check', "I'll check the menu / to make sure / it meets your requirements."],
        ['Great. Can you send us the details tonight?', 'next step / confirm booking / message', "The next step is / to confirm the booking. I'll message everyone / once it's accepted."]
      ],
      hard: 'How can you tell whether you have asked enough clarification questions?',
      model: ["I'd stop / when we agree / on the action and its limits.", "More questions / aren't useful / if they won't change the decision.", "Just to confirm, / I'd repeat / the date, output, and owner.", "That makes sense / for both bookings / and reporting requests.", "The next step is / to send / a short written summary."],
      role: 'a friend arranging a group meal. Add one dietary requirement, change the headcount, and ask me to summarize the final agreement without repeating every question' }
  ] },
  { week: 32, start: '2027-01-11', topic: 'Solutions', focus: ['E1', 'E3'], days: [
    { title: 'Chọn cách sửa nhỏ trước', targets: ['recommend','instead','check','due','case','next'],
      medium: ['Why would you compare a repair quote before buying a new appliance?', 'Why might rebuilding one partition be safer than reloading everything?', 'Explain “a targeted fix” to someone without technical experience.'],
      dialogue: [
        ['The washing machine stopped. Should we buy a new one?', 'check / repair quote / first', "Let's check / the repair quote first. We might only need / a small replacement part."],
        ['The shop can inspect it tomorrow for a fee.', 'recommend / inspection / total cost', "I'd recommend / getting the inspection. Let's ask / whether the fee counts toward the repair."],
        ['What if the repair costs almost as much as a new one?', 'In that case / compare / warranty', "In that case, / we'll compare the full price / and warranty before deciding."]
      ],
      hard: 'When is a small targeted fix better than rebuilding the whole pipeline?',
      model: ["I'd recommend / a targeted fix / if we can isolate the bad records.", "A full rebuild / takes longer / and may affect verified data.", "Instead of / reloading everything, / we can test one partition.", "Let's check / its totals / against the source file.", "The next step is / to expand the repair / only if that test passes."],
      role: 'a repair technician comparing a small repair with a replacement. Challenge my budget, ask about reliability, and introduce a delayed spare part' },
    { title: 'So sánh chi phí và tốc độ', targets: ['prefer','aslong','concern','instead','duration','suggest'],
      medium: ['Why might a daily batch be enough for Finance?', 'When would you pay more for a shorter trip?', 'Explain “latency versus cost” with a delivery example.'],
      dialogue: [
        ['Should we stream every event to make the dashboard faster?', 'prefer / daily batch / morning use', "I'd prefer / a daily batch / because Finance only checks the dashboard each morning."],
        ['But the operations team wants hourly numbers.', 'main concern / cost / separate need', "My main concern is / the extra running cost. Could we separate / their hourly report?"],
        ['What would you test before making that decision?', 'suggest / small trial / measure', "I suggest / running a small trial. We should measure / cost and freshness together."]
      ],
      hard: 'How would you choose between hourly updates and a cheaper daily batch?',
      model: ["I'd prefer / the daily batch / for the Finance report.", "My main concern is / paying for updates / that nobody uses.", "Operations can get / a separate hourly summary / instead of a full reload.", "I suggest / measuring usage / during a short trial.", "We can keep both / as long as / the extra cost stays within budget."],
      role: 'a tech lead comparing hourly and daily reporting. Ask for evidence about users, challenge the cost estimate, and introduce a freshness requirement' },
    { title: 'Giữ phương án dự phòng', targets: ['arrangements','aslong','even','hand','another','plan'],
      medium: ['Why would you choose a refundable booking even when it costs more?', 'What makes a backup plan usable rather than theoretical?', 'Explain “rollback readiness” using a simple travel analogy.'],
      dialogue: [
        ['The cheaper hotel does not offer refunds. Should we book it?', 'even though / cheaper / dates uncertain', "Even though / it's cheaper, / our dates are still uncertain. I'd keep / a refundable option."],
        ['The refundable room is only held until tonight.', 'arrangements / confirm leave / by five', "I'll make arrangements / to confirm my leave by five. Then we can / choose the room."],
        ['What if you still have no answer by then?', 'as long as / refundable / book one night', "We can book / one night first / as long as cancellation is still free."]
      ],
      hard: 'When is it worth paying more to keep your plans flexible?',
      model: ["I'd pay more / when a likely change / would be expensive to undo.", "Even though / the cheaper booking looks good, / our dates aren't confirmed.", "I plan on / checking my leave / before tonight.", "We should keep / another option on hand / until then.", "I'll make arrangements / as long as / we can still cancel without a fee."],
      role: 'a friend choosing between refundable and non-refundable travel. Change one date, question the extra cost, and ask for a fallback before the booking expires' },
    { title: 'Bảo vệ giải pháp bằng bằng chứng', targets: ['check','past','recommend','concern','before','next'],
      medium: ['What evidence would support adding more pipeline workers?', 'Why should a repair recommendation include the inspection result?', 'Explain the difference between a guess and a verified finding.'],
      dialogue: [
        ['The batch is slow. Shall we double the workers?', 'check / slowest stage / first', "Let's check / the slowest stage first. More workers may not help / a slow source."],
        ['I thought extra workers fixed this last month.', 'past / different cause / source limit', "We added workers / last month for a different issue. This time, / the source is limiting requests."],
        ['What do you want to try now?', 'recommend / smaller requests / measure', "I'd recommend / testing smaller requests. The next step is / to compare their completion times."]
      ],
      hard: 'How would you defend a solution when a teammate prefers the fix that worked last time?',
      model: ["I'd compare / the current evidence / with the previous incident.", "We added workers / last month / because the processing stage was slow.", "My main concern now is / the source request limit.", "I'd recommend / testing smaller requests / before we change capacity.", "The next step is / to share the timing results / with the team."],
      role: 'a senior engineer who wants to double workers because it helped before. Ask me to distinguish the old cause from current evidence and define a fair test' },
    { title: 'Chọn giải pháp đủ tốt và hẹn kiểm tra', targets: ['suggest','sense','aslong','instead','short','next'],
      medium: ['When is a temporary workaround acceptable?', 'Why might a shorter running route be a better choice this weekend?', 'Explain “success criteria” without using management terms.'],
      dialogue: [
        ['The riverside route is closed. Should we cancel the run?', 'Instead of / canceling / shorter route', "Instead of / canceling the run, / we can use the shorter park route."],
        ['Will that still work for everyone?', 'as long as / easy pace / early finish', "It should work / as long as / we keep an easy pace and finish early."],
        ['How will we decide whether to use it again?', 'suggest / try once / feedback', "I suggest / trying it once. The next step is / to ask everyone afterward."]
      ],
      hard: 'How do you prevent a temporary workaround from becoming an unchecked permanent solution?',
      model: ["I'd give / the workaround / an owner and a review date.", "It can help / as long as / we keep its limits visible.", "Instead of / calling it finished, / we should record what remains.", "I suggest / checking errors and costs / after the first week.", "The next step is / to keep, improve, or remove it / based on those results."],
      role: 'a running friend choosing an alternative route. Ask about pace, safety, and how we will judge it; then change the weather forecast' }
  ] },
  { week: 33, start: '2027-01-18', topic: 'Team Discussions', focus: ['E1', 'E4'], days: [
    { title: 'Đồng tình một phần, góp ý rõ ràng', targets: ['agree','concern','talk','suggest','sense','case'],
      medium: ['How can you disagree about a hotel without dismissing a friend’s budget?', 'Why should a design review separate the goal from the proposed method?', 'Rewrite “I reject this proposal” as a respectful but clear response.'],
      dialogue: [
        ['Everyone wants the cheapest hotel. Are you happy with it?', 'agree / price matters / location', "I agree that / price matters, / but this hotel is far from the station."],
        ['We can take taxis. Is that really a problem?', 'main concern / total cost / late arrival', "My main concern is / the total cost. We may need / several late-night taxis."],
        ['What would you suggest instead?', 'talk it over / compare two / total price', "Let's talk it over / after comparing two options. I suggest / including transport in the total."]
      ],
      hard: 'How can you disagree with a teammate while still supporting the same goal?',
      model: ["I'd agree / on the goal / before questioning the method.", "I agree that / faster reports help, / but accuracy still matters.", "My main concern is / removing checks / before we understand their cost.", "I suggest / measuring each check / during a short trial.", "Let's talk it over / using those results / rather than assumptions."],
      role: 'a friend defending the cheapest hotel. Acknowledge the shared budget, challenge my transport concern, and ask me to propose a fair comparison' },
    { title: 'Hướng dẫn người mới mà không bỏ kiểm tra', targets: ['tell','recommend','before','agree','aslong','check'],
      medium: ['Why should a new teammate start with a safe small task?', 'How would you help a friend learn a route without taking over?', 'Explain “read-only access” in everyday English.'],
      dialogue: [
        ['Should our new engineer fix a production ticket today?', 'agree / real practice / small task', "I agree that / real practice helps, / but I'd start with a small task."],
        ['Would that slow the rest of the team down?', 'recommend / pairing / first attempt', "I'd recommend / pairing for the first attempt. We can review / the change together."],
        ['Can they rerun the failed batch alone afterward?', 'tell / not to / before review', "I'll tell them / not to rerun it / before we review the results together."]
      ],
      hard: 'How would you balance a new teammate’s independence with the risk of production mistakes?',
      model: ["I'd recommend / giving them / a small task with clear checks.", "I agree that / independence matters, / but the first task needs support.", "We can use / a copy of the data / before changing production.", "I'll tell them / not to publish / until the review is complete.", "They can work alone / as long as / the task stays within those limits."],
      role: 'a tech lead wanting a new hire to work independently immediately. Ask me about team time, safety checks, and when supervision can be reduced' },
    { title: 'Chia việc và đặt giới hạn lịch sự', targets: ['plan','arrangements','concern','aslong','talk','confirm'],
      medium: ['Why should a group trip have a named person for each booking?', 'How would you decline an extra task while offering a useful next step?', 'Explain “capacity” without calling yourself “fully utilized.”'],
      dialogue: [
        ['Can you handle every booking for our weekend trip?', 'plan / book hotel / not transport', "I plan on / booking the hotel, / but I can't handle the transport too."],
        ['Nobody else has offered. Could you do both this time?', 'main concern / work / missed details', "My main concern is / missing details / while I'm busy with work."],
        ['I can book the train. Can you send the hotel details?', 'as long as / confirm dates / tonight', "Yes, / as long as / we confirm the dates tonight. I'll send / the hotel details afterward."]
      ],
      hard: 'How do you set a boundary without leaving the group with an unclear plan?',
      model: ["I'd say / what I can own / and what needs another person.", "I plan on / booking the hotel / after we confirm the dates.", "My main concern is / taking both jobs / and missing an important detail.", "Let's talk it over / and assign / the train booking separately.", "I'll make arrangements / as long as / the responsibilities are clear."],
      role: 'a friend asking me to organize the entire trip. Push once after I set a boundary, then help divide the tasks and confirm ownership' },
    { title: 'Dừng tranh luận, thống nhất phép thử', targets: ['agree','check','suggest','before','mean','next'],
      medium: ['How can a team move forward when both options sound reasonable?', 'What would be a fair way to compare two running routes?', 'Explain “a measurable trial” using a nontechnical example.'],
      dialogue: [
        ['I still think streaming is the only sensible option.', 'agree / freshness / actual need', "I agree that / freshness matters, / but let's check / how often people use the report."],
        ['Do you mean we should ignore the operations team?', 'not ignore / separate needs / trial', "No, / I suggest / testing their hourly summary separately. We shouldn't assume / everyone needs the same thing."],
        ['What would convince you to choose streaming?', 'check / usage cost / before decision', "Let's check / usage and running cost / before deciding. The next step is / a one-week trial."]
      ],
      hard: 'What should you do when a design discussion turns into defending personal preferences?',
      model: ["I'd bring / the discussion / back to the shared requirement.", "I agree that / both options / have useful strengths.", "Let's check / which result / our users actually need.", "I suggest / a one-week trial / before we choose.", "The next step is / to agree / on the measures and the decision owner."],
      role: 'an engineer strongly defending streaming. Misinterpret one point once, then let me clarify it and propose a fair trial with agreed measures' },
    { title: 'Chốt quyết định, chủ việc và bước tiếp', targets: ['short','confirm','next','sense','even','meet'],
      medium: ['What belongs in a short decision summary after a team meeting?', 'Why should friends confirm both the booking and the cancellation deadline?', 'Turn “align on ownership and follow-up” into ordinary English.'],
      dialogue: [
        ['Have we actually decided where to stay?', 'long story short / central hotel / budget', "Long story short, / we chose the central hotel. It fits / our budget without extra taxis."],
        ['Who is booking it, and when do we pay?', 'Just to confirm / I book / tomorrow', "Just to confirm, / I'll book it tomorrow / after everyone confirms the dates."],
        ['What if someone cannot come after all?', 'next step / check cancellation / before pay', "The next step is / to check the cancellation deadline / before we pay the deposit."]
      ],
      hard: 'How do you close a discussion so that people know exactly what will happen next?',
      model: ["Long story short, / I'd record / the decision and its reason.", "The chosen option / meets our requirements / at the current cost.", "Even though / not everyone preferred it, / the trial supports that choice.", "Just to confirm, / I'd name / the owner and the deadline.", "The next step is / to check the first result / at the agreed review."],
      role: 'a friend closing the group travel plan. Ask for the final choice, owner, payment date, and fallback; make me summarize without reading a model' }
  ] }
];
