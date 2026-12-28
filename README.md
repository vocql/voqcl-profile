# voqcl profile

    index.html      page layout
    data.js         YOUR info: trophies, games, socials (edit this)
    css/style.css   look and colors
    js/app.js       how the page works
    icons/          game pictures (write only the file name in data.js)

Keep these folders as they are when you upload.

## Add a game
One line inside `games` in data.js:

    { title: "Astro Bot", percent: 80, platinum: false, icon: "astro.png" },

## Deploy
GitHub: Settings > Pages > Deploy from a branch > `main`, `/ (root)`.
Vercel: import the repository and set the framework to Other.
