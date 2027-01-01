# Pokémon GO Outfit Matcher

[Open the automatic matcher](https://thegurush.github.io/pokemon-go-outfit-matcher/automatic.html) · [Browse the wardrobe index](https://thegurush.github.io/pokemon-go-outfit-matcher/wardrobe-index.html) · [Use the original manual tool](https://thegurush.github.io/pokemon-go-outfit-matcher/)

## Automatic matcher · Early access

Choose an image of a Pokémon on a plain or transparent background. Tap the uploaded thumbnail to inspect the detected foreground. The matcher uses the sampled colors to propose up to three outfits. Swap changes one garment at a time and refreshes the suggested hair and eye colors. Save stores the outfit in the current browser. Export JSON makes a backup.

- Free includes past free rewards. Turn on Obtainable too for currently documented free routes.
- Obtainable requires a documented way for an eligible player to obtain the item. Some routes require a purchase, research, rank or location. Unknown availability stays out of this view. The app checks time-limited offers against the device clock.
- Neither filter changes color scores. Ownership is never assumed.
- Your Pokémon image stays on your device. The page requests pictures for visible and nearby items from the existing site assets, Serebii and PokeMiners on GitHub. The wardrobe index also uses WikiDex for six hairstyles. Those hosts can see requests for specific catalog files. The app does not send them your upload, filename, search text or palette.

## How the looks differ

Best match has the lowest combined color and headwear score among the finalists. The other looks favor different clothing families, alternate bottoms and shoes, and different base colors. The matcher also checks neutral tops with colored trim that repeats elsewhere in the outfit. It considers a dark base with bright trim when dark shades are prominent on the Pokémon. Hats need a stronger improvement than small accessories because they can hide the recommended hair color.
The Wear checkboxes control suggested bags, hats and gloves for each look independently. Unchecking an item updates the suggested hair and eyes and excludes that item from future saves. Rechecking it restores the current swap. Changing the photo or filters creates fresh looks. The matcher compares accessory combinations and weighs the best available hair swatch against a hat.

## Hair and eye colors

Below the look buttons, each outfit shows a hair color and an eye color. Open **Show position** to see the highlighted dot in the two sections of each Appearance grid. Free and Obtainable apply to clothing only. Color availability is unverified. Saved outfits retain the suggested colors. The matcher compares all 640 hair and eye pairs against the current clothing. It estimates how much of each shade the clothing covers. A tiny matching logo contributes less than a full garment. Larger gaps favor hair, while small accents can guide the eyes. Hair can also repeat a prominent shade when the outfit already covers the key colors. Swapping or restoring a garment refreshes this calculation for the current look.

The matcher skips bags with full onesies and conservatively omits them from combined garments except the separate Crown Tundra pieces and the documented Clemont outfit. This is a styling rule, not a claim about every combination the game allows.

Choose **Items with pairing rules** in the wardrobe index to see which separate pieces the matcher leaves off. Headwear that includes eyewear or covers the face can suppress extra glasses or masks. These are conservative styling choices. Accessory suggestions refresh after a swap.

## Matching and filter checks

The matcher considers all measured colors, including trim. Each swatch contributes to color coverage according to its visible area and similarity to the target. This affects clothing, hair and eye suggestions. It penalizes excess black relative to the sample and gives similar shades more latitude than unrelated hues. The same prominent palette guides clothes, hair and eyes. The matcher does not locate Pokémon eyes or give tiny isolated highlights special priority. A worn reference for the green-strap Egg Backpack informs its visible area and strap weighting. Other garments primarily use icon colors. Optional bags, hats and gloves can be omitted. Known wardrobe locations appear on clothing cards.

The **2016 with modern comparison** view shows 41 historical records. Open one to compare its measured colors with a modern image and palette. These comparisons do not establish that a legacy item is the same as the modern garment. **Unconfirmed PokéCoin price** lists choices with a known currency and an uncertain amount. **Historical price evidence** narrows that list to dated or cut-specific reports. Past prices never set a current price or qualify an item for Free.

The **Latest catalog review** filter shows records with a documented change on the catalog date. Searching the index also checks price notes. The wardrobe index offers **Competition prizes** and **Matching items with missing cost or access info** under Review status. Filter counts for matching choices deduplicate related cuts. Only matching choices enter outfits. The [New Year's announcement](https://www.pokemongo.com/en/news/new-years-2027) supplies the free shop window for two measured tops. [Serebii’s event gallery](https://www.serebii.net/pokemongo/events/newyear%27s2027.shtml) provides the individual icons. The two tops enter matching at 10 am local time on December 29. The free shop window ends January 4 at 8 pm local time. After that, they remain available for matching previously owned items. The [Winter Holiday announcement](https://pokemongo.com/news/winter-holiday-2026) confirms continued sales of the sweater and cardigan. Previously unlocked headbands can be claimed before December 30 at 8 pm local time. The [Max Out announcement](https://pokemongo.com/news/go-battle-league-max-out) and [gloves catalog](https://bulbapedia.bulbagarden.net/wiki/Style_(GO)/Gloves) identify the past Expert reward. The [2026 Asia Championship Series](https://goasia-championship-2026.com/en/) identifies a route for the Regional Champ 2026 Tee.

Run `node check-matcher.cjs` from the repository root with Node 22 or later to compare the two pages, test event boundaries, check clothing compatibility and exercise color scoring. This test does not call external image hosts.

## Viewing garments

Tap a picture in an outfit, swap list, saved look, detail panel or wardrobe entry to enlarge it. Close the picture to stay on the same page. If a source fails, the app tries a reviewed backup where available. **Retry preview** makes another attempt without changing the outfit. The matcher uses the previously measured colors even if the network is offline.

## Catalog snapshot · December 29, 2026

The wardrobe index contains 1,820 records. All 1,630 matching choices have an inline picture assigned. The **Wardrobe photos** filter shows 282 choices covered by 277 photos on the existing site. Another 1,348 choices use individual garment icons from their original hosts. Related cuts can share a picture. The full index also includes 52 hair and eye color swatches and 23 hairstyle entries, 10 with individual previews.

During the New Year’s shop window, 42 choices have unconfirmed availability and 340 have no active route. The Regional Champ 2027 Tee is a catalog listing only, pending confirmation of its artwork and release. Two choices have unknown acquisition cost, the Fitted Shirt and Arizona Helmet. Another 53 have a documented PokéCoin route without a confirmed numeric price. A coin purchase is excluded from current free results regardless of the amount. Competition prizes have a separate label because tournament admission can vary. Current counts change with event deadlines. Separate from these figures, 55 historical entries need identity checks and two black Team Valor garments need independent visual evidence. Those 57 records stay searchable outside the matching pool.

The two Egg Incubator Backpack entries now use the orange incubator and its measured palette. Availability checks also resolved 10 variants of past sponsor rewards. Some equipment combinations still have conservative restrictions. Prices and eligibility can change. Complex image backgrounds and color rankings may still need improvement.

## Sources and display

This independent, noncommercial project loads item illustrations on demand from [Serebii](https://www.serebii.net/pokemongo/style.shtml), [PokeMiners](https://github.com/PokeMiners/pogo_assets) and [WikiDex](https://www.wikidex.net/wiki/Tienda_de_moda). No third-party image library is included in this update. Image availability depends on the original hosts. Artwork remains with its rights holders. Inline references do not establish permission to redistribute artwork.

## Site files

GitHub Pages serves the root of the main branch. Keep the two generated HTML files, `index.html`, `pages.json` and the existing `assets/` folder together. Changing a wardrobe screenshot requires rechecking its crop positions and file digest. The original manual tool remains available for browsing screenshots, sampling colors and saving manual selections. Manual and automatic outfit saves are separate.

Adapted catalog text from [Bulbapedia contributors](https://bulbapedia.bulbagarden.net/wiki/Style_(GO)) is shared under [CC BY-NC-SA 2.5](https://creativecommons.org/licenses/by-nc-sa/2.5/). The index standardizes variant names, categories and prices and adds color measurements and acquisition checks. See each entry for supporting references. Artwork retains its respective rights. Independent fan project.
