# Visualiser contract

The contract between the analyser (which understands a person) and the visualiser (which draws what their inside looks like). Nothing here draws anything yet, and the app does not use it yet.

- `language.ts`: the shared words. 52 places, 25 structural and 8 function changes (each with three described levels), 7 carriers, and which change makes sense where.
- `document.ts`: the body state document and `check`, which refuses a document that steps outside the language.
- `rules.ts`: the mechanism library and how dials move a state. The document's strengths are kept; rules only scale them when a dial moves. Every dial at typical gives a body with no findings.
- `people/default-man.json`: the first test input. A 55-year-old man with ten years of type 2 diabetes, twenty years of smoking, raised blood pressure and a recent pneumonia: 25 findings, 19 links, 6 dials.

```sh
npm run test:visualiser
```

Not reviewed: the medicine in the word lists, the default man and above all the rule curves comes from general knowledge and placeholders. Nobody medically trained has read it.

Not done yet: "from now on" dials (years ahead, treatments, with scars that do not heal), direct dials carrying their change down the chain, and anything that draws.
