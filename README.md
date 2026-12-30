<!-- learn-with-phoebe hub banner -->
> ### 📚 Part of [**Learn with Phoebe**](https://phoebefu6.github.io/learn-with-phoebe/)
> The shelf of 273 free, hands-on courses on AI, data, and the craft around them. **[Browse every course ↗](https://phoebefu6.github.io/learn-with-phoebe/)**
<!-- /learn-with-phoebe hub banner -->

# Learn Difficult Conversations and Feedback with Phoebe

How do you say the hard thing and still work together on Monday? Six 45-minute sessions, by Phoebe Fu:

1. Why we wait too long
2. Say what happened, not who they are
3. When they get upset, or go quiet
4. Saying no to someone senior (the practice room)
5. Repairing trust after it broke
6. Your conversation, rehearsed

## Run it

Static pages, no build step. Open `index.html` in a browser. Everything works offline, apart from outside links.

## The practice room

Four constructed talks, 228 paths. Each line carries tags, and a short printed rule set turns the tags into three readings.
It is a teaching model, not a prediction of a real person. What a learner types is not saved or sent.

To change a talk, edit `materials/dfc_build_talks.py`, then:

```
python3 materials/dfc_build_talks.py
python3 materials/dfc_reference.py --audit
python3 materials/dfc_reference.py > /tmp/py.json
node materials/dfc_canon.js > /tmp/node.json
python3 materials/compare-canon.py /tmp/py.json /tmp/node.json
```

## Data and licence notes

No dataset is shipped. Scenes, names and spoken lines are constructed. Research is cited and linked on each page, in our own words;
the papers belong to their publishers.
