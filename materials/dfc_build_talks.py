"""Single source of the practice-room talks. Writes materials/talks.json and assets/dfc-talks.js.

    python3 materials/dfc_build_talks.py

Tags: F names a fact, E names the effect, R makes a request, J judges the person,
S softens until the point is gone, Q asks a question, L listens back.
"""
import json
import pathlib

HERE = pathlib.Path(__file__).resolve().parent


def o(tags, text, nxt=None):
    return {"tags": list(tags), "text": text, "next": nxt}


TALKS = [
    {
        "id": "fourth", "name": "The fourth project", "who": "Teska", "role": "a director, two levels above you",
        "scene": "You have three reports due on Friday. Teska stops at your desk.",
        "nodes": {
            "open": ["I need you on the pricing review as well. It starts today.", [
                o("S", "Sure, it should be fine. It is a bit busy, but I will find a way somehow.", "soft"),
                o("FE", "I have three reports due on Friday. If I start this today, one of them will be late.", "push"),
                o("J", "You never check what people already have before you hand out more work.", "hurt"),
                o("FQ", "I have three reports due on Friday. What is driving the start today?", "push")]],
            "soft": ["Great, thanks. I will tell them you are in.", [
                o("Q", "Before you tell them, what does the review need this week?", "warm"),
                o("J", "Fine. Nobody here listens to a no anyway.", "tense"),
                o("S", "Okay. I might just be a little slow on some other things, no problem.", "drift"),
                o("FE", "Wait, I answered too fast. Three reports are due on Friday, and one will be late if I join.", "warm")]],
            "hurt": ["That is unfair. I came to you because you are good at this.", [
                o("FR", "I have three reports due on Friday. Please take one off me.", "tense"),
                o("LQ", "You came to me because you trust the work, and I snapped. What does the review need?", "warm"),
                o("S", "Sorry, forget I said anything. I will do it.", "drift"),
                o("J", "That is what you always say when you want something.", "tense")]],
            "push": ["Everyone is busy. The board wants pricing on Monday.", [
                o("FE", "It is still three reports, and one of them will still be late.", "tense"),
                o("J", "The board always wants something, and you always say yes for us.", "tense"),
                o("LQ", "So Monday is fixed. Which part does the board need to see?", "warm"),
                o("S", "Right, of course. I suppose I can squeeze it in.", "drift")]],
            "warm": ["Monday needs the price table, not the whole review.", [
                o("S", "Okay, let us see how it goes. We can sort out the reports later."),
                o("ER", "If I do the table, the stock report slips to Tuesday. Please confirm that today."),
                o("J", "You could have said that before you came over."),
                o("LR", "The table by Monday, then. Please move the stock report to Tuesday.")]],
            "tense": ["I do not have time for this. Are you in or not?", [
                o("FR", "Not with three reports due. Pick the one that moves."),
                o("LR", "You need an answer now. I am in for the price table if you move one report to Tuesday."),
                o("S", "In. Do not worry about the rest."),
                o("J", "This is exactly why people stop telling you things.")]],
            "drift": ["Perfect. I will put your name on the plan.", [
                o("J", "You would have done it anyway."),
                o("S", "Okay, thanks."),
                o("FR", "Please wait. Three reports are due on Friday. Move one first, then add my name.")]],
        },
        "ends": {
            "agreed": "Teska agrees which report moves and writes it down. Nothing slips by surprise.",
            "heard": "Teska understood the clash. Nobody agreed which report moves, so all three are still due on Friday.",
            "nice": "It ended friendly. Teska thinks you have room. On Friday one report is late, and it is a surprise.",
            "broken": "Teska remembers the tone, not the three reports. The review is still yours.",
        },
    },
    {
        "id": "date", "name": "The promised date", "who": "Orlo", "role": "the head of sales",
        "scene": "Orlo has just come off a call with a client. Your team still has eight days of testing to do.",
        "nodes": {
            "open": ["I told the client it ships on Friday. Make it happen.", [
                o("J", "You promised something you had no right to promise.", "hurt"),
                o("Q", "What did the client ask for, exactly?", "push"),
                o("S", "Friday might be a little tight, but we will do our best.", "soft"),
                o("FE", "Testing needs eight more days. If we ship on Friday, the client finds the faults before we do.", "push")]],
            "soft": ["Good. Friday it is. I knew you would sort it.", [
                o("S", "We will try. There may be one or two rough edges.", "drift"),
                o("FR", "I was not clear. Testing needs eight more days. Please do not confirm Friday yet.", "tense"),
                o("J", "You hear what you want to hear.", "tense")]],
            "hurt": ["I closed the deal this team needed. Do not lecture me.", [
                o("L", "You carried that deal and it matters to all of us. I started badly.", "warm"),
                o("FE", "Testing still needs eight days, and the faults will reach the client.", "tense"),
                o("S", "You are right, sorry. We will make Friday work.", "drift"),
                o("J", "Closing it was the easy part.", "tense")]],
            "push": ["If the date moves, I look like I cannot keep a promise.", [
                o("S", "I understand. Let us leave it at Friday and hope.", "drift"),
                o("FR", "It is eight days of testing. Tell them the new date today.", "tense"),
                o("LQ", "So it is about your word to them. What did they need Friday for?", "warm"),
                o("J", "That is your problem, not ours.", "tense")]],
            "warm": ["They have a demo on Friday. They do not need all of it live.", [
                o("LR", "A demo on Friday, then. Please tell them the full release comes after testing."),
                o("J", "You should have found that out before you promised."),
                o("FR", "The demo screens are tested. The rest needs eight days. Please offer them that split."),
                o("S", "Great, then it will probably all work out.")]],
            "tense": ["So what do I tell them? That you said no?", [
                o("J", "Tell them whatever you told them last time."),
                o("ER", "If faults reach them, we lose more than a date. Ask them for eight days."),
                o("LR", "You need something to say to them. Offer a demo on Friday and the full release after testing."),
                o("S", "No, no. Say Friday. We will manage.")]],
            "drift": ["I will send them the confirmation now.", [
                o("S", "Great. Fingers crossed."),
                o("FR", "Please do not send it. Testing needs eight more days."),
                o("J", "You never think past the signature.")]],
        },
        "ends": {
            "agreed": "Orlo tells the client that the full release comes after testing. Their word holds, and so does yours.",
            "heard": "Orlo knows testing is not finished. Nobody agreed what the client will be told.",
            "nice": "Orlo leaves happy and confirms Friday. The client meets the faults first.",
            "broken": "You are now two people who argued. The client still expects Friday.",
        },
    },
    {
        "id": "handover", "name": "The late handover", "who": "Bexa", "role": "a colleague at your level",
        "scene": "Bexa sends you the numbers for Monday's pack. They are due on Friday. The last two came on Monday morning.",
        "nodes": {
            "open": ["You wanted to talk?", [
                o("FQ", "The last two handovers came on Monday morning, not Friday. What happens on Fridays?", "push"),
                o("S", "It is nothing, really. The pack timing is sometimes a bit, you know. Never mind.", "soft"),
                o("FE", "The last two handovers came on Monday morning. Both times I built the pack in one hour.", "push"),
                o("JE", "You are careless with the handover, and it makes my Mondays awful.", "hurt")]],
            "soft": ["Okay. Is something wrong? You seem off.", [
                o("J", "I think you know what is wrong.", "tense"),
                o("FE", "Yes. The last two handovers came on Monday, and I had one hour to build the pack.", "warm"),
                o("S", "No, no. All good. Everyone is busy.", "drift")]],
            "hurt": ["Careless? I was here until nine on Friday night.", [
                o("J", "Then you are slow as well.", "tense"),
                o("S", "Sorry, sorry. Forget it, it is fine.", "drift"),
                o("LQ", "You were here until nine, and I called it careless. What kept the file so late?", "warm"),
                o("FE", "The file still came on Monday, and I still had one hour.", "tense")]],
            "push": ["I get the raw numbers at six on Friday. What am I supposed to do?", [
                o("LQ", "So they reach you at six and the evening is gone. What would have to change?", "warm"),
                o("S", "No, you are right. I will just work around it.", "drift"),
                o("J", "Plan better. Everyone else manages.", "tense"),
                o("FR", "They are due on Friday. Please send them on Friday.", "tense")]],
            "warm": ["If the raw file came at three, I could send it the same day.", [
                o("J", "You could have thought of that a month ago."),
                o("ER", "Then I would have the weekend, not an hour. Please ask for the three o'clock file this week."),
                o("S", "Well, let us see if it gets better by itself."),
                o("LR", "Three o'clock is what makes it possible. Come with me on Monday and we will ask for it.")]],
            "tense": ["You know what, do the numbers yourself.", [
                o("S", "Okay, leave it. I will sort it out."),
                o("LR", "You are tired of taking the blame for a late file. Let us ask for it at three, together."),
                o("FR", "They came on Monday twice. Send them on Friday."),
                o("J", "At least then they would be right.")]],
            "drift": ["Okay! Same time next week, then.", [
                o("FR", "Before you go: the last two handovers came on Monday. I need them on Friday."),
                o("J", "Same as usual. That is the problem with you."),
                o("S", "Sure, same as usual.")]],
        },
        "ends": {
            "agreed": "Bexa agrees that the numbers come on Friday, and you both know what has to change for that.",
            "heard": "Bexa knows the file is late and knows it hurts you. Nobody has agreed how Friday will be different.",
            "nice": "Bexa has no idea anything is wrong. Next Monday looks the same.",
            "broken": "Bexa remembers one word from this talk, and it is not Friday.",
        },
    },
    {
        "id": "name", "name": "The missing name", "who": "Davin", "role": "your manager",
        "scene": "Davin showed your cost analysis in a big meeting. Your name was not on it. You are walking out together.",
        "nodes": {
            "open": ["Good meeting, I thought.", [
                o("JF", "You showed my analysis and took the credit for it.", "hurt"),
                o("FE", "My cost analysis had no name on it. People are now bringing you the questions I should answer.", "push"),
                o("FQ", "My cost analysis had no name on it. How did that happen?", "push"),
                o("S", "Yes, great meeting. I was a tiny bit surprised, but it is fine.", "soft")]],
            "soft": ["Surprised? By what?", [
                o("S", "Oh, nothing. The colours on the slide.", "drift"),
                o("J", "If you do not know, that says a lot about you.", "tense"),
                o("FE", "My name was not on the cost analysis, so people think it is yours.", "warm")]],
            "hurt": ["I see. (Davin looks at the floor.)", [
                o("FR", "It was my analysis. Put my name on it.", "tense"),
                o("J", "Say something. This is typical of you.", "tense"),
                o("LQ", "That landed hard, and I said it as an accusation. How did you see it?", "warm"),
                o("S", "It is okay, honestly. Let us move on.", "drift")]],
            "push": ["(Davin says nothing for a while.)", [
                o("J", "Your silence tells me everything.", "tense"),
                o("Q", "Take a moment. What is going through your mind?", "warm"),
                o("FE", "There was no name. People think you did it.", "tense"),
                o("S", "Never mind, it is not important.", "drift")]],
            "warm": ["I ran out of time and cut the last slide. The names were on it.", [
                o("LR", "So the names went with the last slide. Please send the deck again with them on it."),
                o("ER", "The questions are going to the wrong person. Please tell the group who did the analysis."),
                o("J", "That is a convenient excuse."),
                o("S", "Oh, then it does not matter at all.")]],
            "tense": ["I do not think this is the right time.", [
                o("S", "No, of course. It was nothing."),
                o("J", "There is never a right time with you."),
                o("FR", "It was my analysis. Correct it today."),
                o("LR", "Not now, then. Please give me ten minutes at nine tomorrow.")]],
            "drift": ["Good. On to the next one, then.", [
                o("S", "Yes. On to the next one."),
                o("J", "You really notice nothing."),
                o("FR", "One thing first. The cost analysis was mine. Please add my name and send it again.")]],
        },
        "ends": {
            "agreed": "There is a next step you both said out loud, and Davin was not cornered into it.",
            "heard": "Davin knows what happened. Nothing is agreed yet, so the deck stays as it is.",
            "nice": "Davin does not know there is anything to fix. The next deck goes out the same way.",
            "broken": "Davin feels accused. The missing name never became the subject.",
        },
    },
]


def main():
    for t in TALKS:
        t["nodes"] = {k: {"says": v[0], "options": v[1]} for k, v in t["nodes"].items()}
    s = json.dumps(TALKS, indent=1)
    (HERE / "talks.json").write_text(s + "\n")
    (HERE.parent / "assets" / "dfc-talks.js").write_text(
        "/* Constructed scenes. Generated from one file so the page and the check read the same lines. */\n"
        "var DFC_TALKS = " + json.dumps(TALKS, separators=(",", ":")) + ";\n"
        "if (typeof module !== \"undefined\") module.exports = DFC_TALKS;\n")
    print(len(TALKS), "talks,", sum(len(n["options"]) for t in TALKS for n in t["nodes"].values()), "lines")


if __name__ == "__main__":
    main()
