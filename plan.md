curspot, plan:
- get animated character in three.js window working first
- surround w/ card https://kenney.nl/assets/ui-pack-adventure

notes:
`assets/obj/` contains OBJ subdir of https://kenney.nl/assets/mini-characters-1

your task is to make an extremely minimal implementation of the following:
- a single html page
- a single constrained (300px square) three.js window using whatever GPU accelleration is available
- load a single character (character female f) from the assets dir using whatever format is best
- there should be animations available somewhere, figure that out
- have them appear in the window with a transparent background (change page bg color to show this)
- report on what animations are available and use them if possible
- ideally, we would have two animations: (1) idle, (2) a wave. idle should have some motion and head turning to show they're active. wave is a friendly single-handed wave. they should stay in idle for 8-12 seconds (random), transition to wave, complete the wave, then go back to idle
- use bun, vite, typescript, only three.js, ask for any additional libraries you want to use
- keep the code minimal, concise, and readable

---

we've got an animating character in the site right now (in character-card/), in a three.js window. our next task is to build a full character card using vanilla html elements, images, text, and the three.js window featured on top of the card on the left. the images will be ui elements in public/assets/ui-vector. the overall character card should be
- aspect ratio 1h : 4w
- start with height of 250
- the card background should be a framed image (more on that soon)
- the character (three.js) should be in front of round_damged_brown.svg, with the three.js background transparent
- the title on top of the card (centered) should be white text on top of banner_classic_curtain.svg
- the text should have a key phrase at the top in larger text (all text #A4703A)
- then there should be an organized pros and cons section beneth, using smaller text, with progress_green_small.svg an icon by pros, and progress_red_small.svg indicating cons (single icon by eahc)

here's text content to use

banner: the incrementalist
- key phrase: publishes small innovations to existing tasks and methods to improve performance in some setting
- pros: understands the SOTA very well, helps us find the ceiling in established techniques, can write textbooks
- cons: genuinely new innovations unlikely, clings to field paradigms after they’ve expired

now, the most interesting part: the card background! we will use an svg that needs to be sliced up into 9 parts, with all parts but the corners appropriately repeated, to create an arbitrarily large background that covers the whole card. we'll use panel_brown_corners_b.svg, but may change this later.

implement this all in a fully new section at the top of the page, just move your old work down

---

great start!
- use tailwind for all styling
- make page scale correctly so mobile good
- card actually dynamic width, with max width a bit smaller (let's use 1:3 ratio)
- on mobile, wrap character up above all the text
- banner should be overlaid above the card, so it's 50% above and 50% below the top border. it should be totally centered. around the whole card
- banner should be scaled ~2x what it is, and the text too
- we want the circle behind the character to actually frame it, so it cuts off the character being rendered outside of it. it has a non-transparent inner color which we can remove. this may be involved but it's important to get it right
- add tasteful text shadows to banner title and key characteristic
- pro and cont font size larger


ok this looks amazing. some more changes
- character are needs to be a bit bigger. maybe we can very slightly increase the card width
- the z of the character border needs to be higher than character so it blocks it from escaping
- (also maybe full rounded on the rendering window so character can't escape out of it?)
- zoom in a bit more on the character's head, it should be mostly a portrait, right now we see its full body
- i do want the actual text "PROS" and "CONS" to appear tastefully in the formatting
- if we can apply a very suble weathered texture look to the overall card background that would help the feel

make a bit more compact
- top banner 2/3 of current size
- decrease all text sizes by one step
