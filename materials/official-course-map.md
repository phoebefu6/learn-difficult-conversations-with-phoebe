# Source map - learn-difficult-conversations-with-phoebe ("Difficult Conversations and Feedback")

Internal build document, never linked from a page. Built 2026-12-30. Single track, 6 sessions x 45 min, session 4 = bench.
Question: how do you say the hard thing and still work together on Monday? All scenes are constructed; people are "they".

Tiers. **read** = read in the paper itself, its abstract, or the publisher's or institution's own page during this build.
**reported** = seen only in a summary by somebody else; pages say "reported". **computed** = both engines agree.

## 1. Canon (frozen before any page quoted a number)
Engines: `assets/dfc-live.js` and `materials/dfc_reference.py` (separate code, same `talks.json`). Compared by value with
`materials/compare-canon.py`: 2,678 values, 0 mismatches; a planted 0.1 percent fault makes it fail (exit 1).
Nothing is drawn at random, so there is no seed.

Rules: message = fact 40 + effect 30 + request 30, each at its best landing (full, half, zero). Half if the line also judges
or safety is under 40 when it is said. Zero if the line softens the point away. Safety starts at 60: judge -25, listen back
+15, question +10, soften +5, a line with a fact or effect -5, from line 2 a line with neither question nor listening -10.
Clamp 0 to 100. Received = message 60+. Safe enough = 40+. Next step = request landed, and both.

| Talk | Paths | Agreed | Heard, nothing agreed | Pleasant, not heard | Not heard, not safe | Best path |
|---|---|---|---|---|---|---|
| fourth | 60 | 11 | 18 | 11 | 20 | 234 (100 / 95) |
| date | 56 | 11 | 16 | 9 | 20 | 431 (100 / 95) |
| handover | 56 | 11 | 17 | 8 | 20 | 314 (100 / 95) |
| name | 56 | 10 | 18 | 8 | 20 | 221 (100 / 80) |
| all | 228 | 43 | 69 | 36 | 80 | |

By first line: plain 30 of 120 agreed, soft 10 of 48, blunt 3 of 60.
Of 43 agreed paths, 38 hold a question or listening back and 3 hold a judgement. All 80 "not heard, not safe" paths hold one.
Habits (message / safety after line 3): soft every time 0 / 55 in all four; blunt every time 0 / 0, 0 / 0, 15 / 0, 20 / 0
(fourth, date, handover, name); facts only 100 / 25 in all four (no next step). Safety trace, fourth: soft 65 60 55, blunt 35 0 0, facts
55 40 25, best 55 80 95. The 3 agreed paths after a blunt opening all go: listen back and ask, then effect and request.
Audit (`dfc_reference.py --audit`): every line reachable, one best path per talk, never the longest path, never always the first
option, all four outcomes occur in each talk.
Counts describe the lines written, never a chance or a success rate. Points and tags are assumed.

## 2. Facts by session
**S1** MUM effect: Rosen and Tesser 1970, Sociometry 33, 253-263 (reported, via The Decision Lab: 2 people passed on the full bad news
at once, 9 the good news; group sizes not given there). Why is disputed: Bond and Anderson, being seen to deliver it (reported).
Milliken, Morrison, Hewlin 2003, J. Management Studies 40(6), 1453-1476: 40 interviews, most had held back, main reason fear of being
viewed or labelled negatively and damaging relationships (read, abstract on RePEc). 34 of 40, 85 percent (reported, psychsafety.com).
Abi-Esber, Abel, Schroeder, Gino 2022, JPSP: pilot 4 of 155 (2.6 percent) told a researcher about a mark on their face; five
experiments, N = 1,984; people underestimate how much others want feedback; taking the receiver's view helped most (read, paper).
Note for Phoebe: one co-author, Gino, has had other papers questioned; manycoauthors.org reports that they did not collect or analyse the data here.
Acas page on sexual harassment: helpline, complaint handling, legal advice (read).
**S2** CCL SBI and its fourth step, intent (read, ccl.org). Kluger and DeNisi 1996, Psych. Bulletin 119(2), 254-284: 131 papers, 607
effect sizes, 12,652 participants, 23,663 observations, mean d .41, over 38 percent negative, not explained by feedback sign;
effect falls as attention moves to the self (read, paper). Sandwich: Parkes, Abercrombie, McCarty, Adv. Health Sci. Educ. 18, 397-407:
perceptions, not performance (reported: title and authors read at Crossref, finding from a listing). Prochazka, Ovcari,
Durinik 2020, Learning and Motivation 71, 101649: 91 students, sandwich group solved more on set two; praise unrelated to the work;
authors say partial evidence (read, abstract at muni.cz).
**S3** Stone, Patton, Heen, Difficult Conversations: three conversations, intent and impact, contribution, third story (reported, Beyond
Intractability summary). Itzchakov, Kluger, Castro 2017, PSPB 43(1), 105-120: four lab experiments, listening and less defensive
processing, about attitudes, not workplace feedback (read, abstract). Edmondson 1999, ASQ 44(2), 350-383: 51 teams, one company,
definition, "bring up problems and tough issues" item (read, paper).
**S4** Bench: computed. Milliken again, and Edmondson.
**S5** Lewicki, Polin, Lount 2016, NCMR 9(2), 177-196 (read, paper). Single-part means on a 5-point scale.
Study 1 (333 online adults; one-part group 110): responsibility 3.49, repair 3.34, explanation 3.17, regret 3.03, repentance 3.00,
forgiveness 2.68. Study 2 (422 students): repair 3.62, repentance 3.62, responsibility 3.30, regret 2.86, explanation 2.74,
forgiveness 2.32. Six parts beat one and three; one and three did not differ (study 2). Competence apologies rated above
integrity ones (3.26 and 3.12, study 2). Written, one hiring scenario.
Kim, Ferrin, Cooper, Dirks 2004, J. Applied Psych. 89(1), 104-118: apology for competence, denial for integrity, and later evidence (read, abstract and WashU note).
Kim, Dirks, Cooper, Ferrin 2006, OBHDP 99(1), 49-65: full blame better for competence, reverse for integrity (reported, Harvard PON note).
**S6** No new evidence. Says plainly that no study was found here for this exact rehearsal routine.

## 3. Seams (grepped in 271 live clones, body text)
AI Leadership b5: SBI in one minute as a frame AI drafts to. New here: camera test, sorter, question at the end, evidence.
Communication s6: the written bad-news message. Performance Management b8: promotion, pay, "this is not working". Team Management s5:
Edmondson in depth, task conflict. Stakeholder Management s6: Kim 2004 in depth. AI Writing b8: AI and hard writing. Negotiation: the deal.
Not found anywhere before: MUM effect, Kluger and DeNisi, Lewicki's six parts, the three conversations, a practice room.

## 4. Not covered
Review cycles, performance plans, dismissal, pay, grievance law, therapy, bullying cases, mediation, cross-culture detail (said on s3 as a limit).
