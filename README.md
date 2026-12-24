# The World of Trappy

[Open the website](https://keithwilliams.org/trappy-story/)

At home, Trappy is the king’s son. On the school ferry, he has to explain taxes to Pell with four doughnuts.

Watch six episodes of *Lillypad Junction*. Read the illustrated adaptation of *The House at Lillypad Junction*. The story includes addiction and recovery.

## Languages and media

The site has English, Mexican Spanish, Brazilian Portuguese, Filipino and French versions. Each version has six films with captions. Episode 6 also has Hindi subtitles for the English audio.

1. To change the site language, select the globe at the top of the page.
2. Select an episode.
3. To change the audio, select a language in the player.
4. For Hindi subtitles, open Episode 6 and select `EN + हिन्दी CC`.

- [Film sources and checksums](credits/films.json)
- [Picture sources and checksums](credits/pictures.json)
- [ImageGen prompt for the home page](credits/hero-prompt.json)
- [ImageGen prompts for the shop](credits/product-prompts.json)

## Shop simulation

The shop uses sample prices in US dollars. The order has no payment or shipment. The site does not request an address or a card number.

Select a product and the quantity. For a shirt, select the size. Select **Add to bag** and then **Checkout**. Select a destination in the story. Select **Place demo order**. To see the receipt again, open **Order history**.

The browser keeps the language, the last story page, the bag and the test orders in `localStorage`. The keys start with `trappy-story.`. Other devices do not receive this data from the site.

## Local use

Use Node.js 24 and npm.

1. Install the dependencies with `npm ci`.
2. Start the development server with `npm run dev`.
3. Open [the local site](http://localhost:3000/trappy-story/).

## Tests and publication

Use Google Chrome for the browser tests. Run `npm test` to start Playwright. For a test of a deployed site, set `SITE_URL` to the full site URL with a final slash.

Run `npm run build` to make a static copy in `out/`. The site uses the path `/trappy-story/`.

After a push to `main`, the [workflow](.github/workflows/pages.yml) builds the site and sends the static copy to GitHub Pages.

[Work record and verification](https://github.com/kaw393939/trappy-story/issues/1)
