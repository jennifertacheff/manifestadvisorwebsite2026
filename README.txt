MANIFEST ADVISORS — COMPLETE HTML WEBSITE

This archive contains the complete exported website: all 35 content pages,
120 legacy redirects, CSS, JavaScript, images, logos, local fonts, 3D assets,
and Lottie animations.

VIEW THE WEBSITE LOCALLY
1. Extract the entire ZIP.
2. Open the manifest-advisors-website folder.
3. On Mac, launch Start-Mac.command. On Windows, launch Start-Windows.bat.
   These launchers require Python 3 and open the site in your browser.

Alternatively, open a terminal in this folder and run:

    python3 serve.py

On Windows, you can also use:

    py -3 serve.py

The server prints the local address and normally opens http://127.0.0.1:8000/.
Keep the terminal open while viewing the site. Press Ctrl+C to stop it.

You can also double-click index.html: pages, navigation, and the 3D hero
shape all work from disk. Browsers block the blog search and the service
page animations on file://, so use the local server to see those.
No npm installation or build step is needed.

HOST THE WEBSITE
The production site is https://manifestadviso.rs (bare domain, no www). It is
served from the domain root by GitHub Pages; the CNAME file holds the domain.
All asset and page links are relative, so the site also works when opened
locally. The homepage is index.html. Keep the folder structure intact so links,
fonts, images, and animation assets continue to work. serve.py and the
Mac/Windows launchers are only needed for local viewing.

EDIT THE WEBSITE
Page content is in the HTML files. Shared styling is in the CSS files, and
interactive behavior is in the JavaScript files. assets/ contains images,
logos, fonts, and animation data. The homepage's 3D hero shape is embedded
(base64 GLB) in assets/hero.js. pages.json is the blog search
index. manifest-data.js contains homepage carousel and testimonial data.

CONTACT FORM
Delivery uses Web3Forms Pro and Cloudflare Turnstile. Set up both before launch.

1. In https://app.web3forms.com/ verify Jennifer’s inbox as the recipient
   and select the contact form. Turnstile requires Web3Forms Pro.
2. Create a Managed Turnstile widget for manifestadviso.rs in Cloudflare.
3. In the Web3Forms form settings, select Turnstile as the CAPTCHA provider,
   enter the Cloudflare secret key and save. Keep this secret out of Git,
   client code, and PRs. Web3Forms must validate tokens on the server.
4. In contact/index.html set the hidden access_key value to the public
   Web3Forms access key and data-sitekey on #contact-turnstile to Cloudflare's
   public site key. If either is blank, the form stays disabled with LinkedIn
   available as an alternative.
5. Test on an allowed HTTPS hostname. Check that Web3Forms rejects requests
   without a valid cf-turnstile-response. Send a test inquiry and confirm
   "New inquiry | Manifest Advisors" arrives and Reply addresses the visitor.

https://docs.web3forms.com/getting-started/pro-features/cloudflare-turnstile-captcha

SEO AND STRUCTURED DATA (scripts/seo_build.py)
scripts/seo_build.py is the single source of truth for the site URL
(SITE_URL = https://manifestadviso.rs) and for every page's title, meta
description, canonical, Open Graph and Twitter tags, and JSON-LD. It also
generates sitemap.xml, robots.txt, and llms.txt, and points each redirect
stub's canonical at its target page. After changing page copy, a title, or a
description, run:

    python3 scripts/seo_build.py          # regenerate
    python3 scripts/seo_build.py --check  # validate only

The check fails on titles over 60 characters, descriptions over 155, duplicate
titles or descriptions, pages without exactly one <h1>, wrong canonicals,
unparseable JSON-LD, unresolved @id references, and <img> tags without alt.
A new page must be added to PAGES in the script, or the build stops.

The social share image is assets/og-image.png (1200x630); its source is
assets/og/og-image.html. The favicon set (assets/favicon.svg and the PNG
sizes) comes from assets/og/favicon-preview.html.

BRAND SEARCH ("manifest advisors" / "manifest advisor")
The homepage H1, titles, and JSON-LD lead with "Manifest Advisors" and list
"Manifest" and "Manifest Advisor" as alternate names. Keep the name written
exactly "Manifest Advisors" in new copy and on outside profiles, and link
those profiles to https://manifestadviso.rs/. Several unrelated firms use
similar names; the FAQ entry "not-affiliated", the Organization
disambiguatingDescription, and the "Not to be confused with" section of
llms.txt keep them apart. Edit all three together.

contact-us/, home/, speaking/, growth-strategy/, coaching/, founder-coaching/,
sparks/, and en/ hold redirects from old URLs to their new pages so their
search history carries over. Keep them.

AI ANSWER ENGINES (ChatGPT, Perplexity, Claude, Google AI Overviews)
- faq/ answers the questions people ask about Manifest in plain, quotable
  sentences. Its FAQPage JSON-LD is generated from the visible answers by
  scripts/seo_build.py, so edit the HTML and re-run the script.
- llms.txt is a plain-text summary of the firm with links to the key pages.
  It is generated by scripts/seo_build.py; update its facts there.
- robots.txt allows every crawler and names the AI crawlers (GPTBot,
  OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot,
  Google-Extended, Applebot-Extended, Bingbot) explicitly. Keep it that way.
- Microsoft Copilot, and in part ChatGPT search, draw on Bing's index, so
  also verify the site in Bing Webmaster Tools and submit sitemap.xml there.
