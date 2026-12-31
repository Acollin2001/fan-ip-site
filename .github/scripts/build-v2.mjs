// Builds the second version of the home page: v2/index.html (English) and v2/fr/index.html (French).
// One template, both languages side by side: L('English', 'French'). Run: node .github/scripts/build-v2.mjs
import { writeFileSync } from 'node:fs';
const ROOT = new URL('../../', import.meta.url);

function page(fr) {
  const L = (en, f) => (fr ? f : en);
  const up = fr ? '../../' : '../', loc = fr ? '../../fr/' : '../', A = fr ? '../assets/' : 'assets/'; // site root, pages that exist in this language, v2 files
  const demo = L('Book a demo', 'Réserver une démo'), book = `${loc}book-a-demo.html`, start = 'https://app.fan-ip.com/start';
  const mark = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" focusable="false"><rect x=".5" y=".5" width="31" height="31" class="m-tile"/><path d="M20 5 12 27" class="m-stroke"/></svg><span>FAN<i>/</i>IP</span>';
  const nav = `<a href="#how">${L('How it works', 'Comment ça marche')}</a><a href="${up}platform.html">${L('Platform', 'Plateforme')}</a><a href="${loc}pricing.html">${L('Pricing', 'Tarifs')}</a>`;
  const lang = `<nav class="lang" aria-label="${L('Language', 'Langue')}"><a href="${fr ? '../' : './'}" lang="en" hreflang="en-GB"${fr ? '' : ' aria-current="page"'}>EN<span class="sr"> English</span></a><a href="${fr ? './' : 'fr/'}" lang="fr" hreflang="fr-FR"${fr ? ' aria-current="page"' : ''}>FR<span class="sr"> Français</span></a></nav>`;
  const still = (n, c = '') => `<div class="slot ${c}"><img class="still" data-still="${n}" alt=""></div>`;

  const worlds = [
    [L('Sport', 'Sport'), L('Give your sponsors more than a logo on a shirt.', 'Offrez à vos sponsors plus qu’un logo sur un maillot.'), L('Football, basketball, ice hockey, cycling, esports teams, gaming venues.', 'Football, basket, hockey sur glace, cyclisme, équipes esport, salles gaming.'), 'sport.html', L('Read the page for clubs and teams', 'Voir la page des clubs et des équipes')],
    [L('Artists and creators', 'Artistes et créateurs'), L('Turn every show into a week of posts.', 'Faites de chaque concert une semaine de publications.'), L('Bands, DJs, rappers, festivals, podcasters, YouTubers.', 'Groupes, DJ, rappeurs, festivals, podcasteurs, youtubeurs.'), 'artists.html', L('Read the page for artists', 'Voir la page des artistes')],
    [L('Brands', 'Marques'), L('Get talked about without an ad budget.', 'Faites parler de vous sans budget pub.'), L('Beauty, fashion, food, coffee, sportswear, shops.', 'Beauté, mode, alimentation, café, sportswear, boutiques.'), 'brands.html', L('Read the page for brands', 'Voir la page des marques')],
  ];
  const seasons = [
    [L('Season 1', 'Saison 1'), L('Twelve posts sent and approved.', 'Douze posts envoyés et validés.'), L('XP counts as soon as a post is sent. If you turn the post down, its XP comes off and the fan is told why. Points arrive once you approve it.', 'L’XP compte dès l’envoi d’un post. Si vous refusez le post, son XP est retirée et le fan reçoit un message qui explique pourquoi. Les points arrivent une fois le post validé.')],
    [L('At the shop', 'À la boutique'), L('500 points spent in the shop.', '500 points dépensés à la boutique.'), L('Spending never touches XP, so the fan keeps their place in the ranking.', 'Dépenser ne touche jamais à l’XP : le fan garde sa place au classement.')],
    [L('Season 2', 'Saison 2'), L('A new season begins.', 'Une nouvelle saison commence.'), L('Everyone starts the ranking from zero. Points stay, and so do level 3 and its perks, all season.', 'Tout le monde repart de zéro au classement. Les points restent, le niveau 3 et ses avantages aussi, toute la saison.')],
  ];
  const soon = L('Soon', 'Bientôt');
  const apps = [
    { n: 'Aldermoor', w: L('A football club', 'Un club de football'), demo: 'aldermoor', open: L('Open the club demo', 'Ouvrir la démo du club'), fan: L('The club’s crest, colours and words. Members predict the score, carry their card and climb the club table.', 'Le blason, les couleurs et les mots du club. Les membres pronostiquent le score, ont leur carte et grimpent au classement du club.'),
      rows: [[L('Views of fans’ posts', 'Vues des publications des fans'), L('2.9M', '2,9 M')], [L('Members who took part', 'Membres qui ont participé'), L('1,859', '1 859')], [L('Potential reach, followers of the accounts that posted', 'Portée potentielle, abonnés des comptes qui ont publié'), L('5.63M', '5,63 M'), soon], [L('New members through the sponsor', 'Nouveaux membres venus par le sponsor'), '288']], sum: L('2.9M views × €7 per 1,000 = <b>€20,300</b> media value', '2,9 M vues × 7 € les 1 000 = <b>20 300 €</b> de valeur média'), what: L('For its sponsor Weirbank Motors, this season. The sponsor gets this report through a private link.', 'Pour son sponsor Weirbank Motors, cette saison. Le sponsor reçoit ce rapport par un lien privé.') },
    { n: 'Ilsa Morrow', w: L('An artist on tour', 'Une artiste en tournée'), demo: 'ilsa-morrow', open: L('Open the artist demo', 'Ouvrir la démo de l’artiste'), fan: L('The next stop on the tour, a fan pass and rewards named by the artist, in the tour’s own colours.', 'La prochaine date de la tournée, une carte de fan et des récompenses nommées par l’artiste, aux couleurs de la tournée.'),
      rows: [[L('Views of fans’ posts', 'Vues des publications des fans'), L('4.19M', '4,19 M')], [L('Fans’ posts', 'Publications des fans'), L('3,530', '3 530')], [L('Potential reach, followers of the accounts that posted', 'Portée potentielle, abonnés des comptes qui ont publié'), L('6.56M', '6,56 M'), soon], [L('New members from fans’ posts', 'Nouveaux membres venus des publications des fans'), '340']], sum: L('4.19M views × €5 per 1,000 = <b>€20,950</b> media value', '4,19 M vues × 5 € les 1 000 = <b>20 950 €</b> de valeur média'), what: L('Show by show and mission by mission, so you know which idea to run again on the next date.', 'Concert par concert et mission par mission, pour savoir quelle idée relancer à la prochaine date.') },
    { n: 'Maison Aube', w: L('A beauty brand', 'Une marque de beauté'), demo: 'maison-aube', open: L('Open the brand demo', 'Ouvrir la démo de la marque'), fan: L('A member card called Le Jardin, its own tiers and the winter collection, in the brand’s typeface.', 'Une carte de membre appelée Le Jardin, ses propres paliers et la collection d’hiver, dans la police de la marque.'),
      rows: [[L('Views of fans’ posts', 'Vues des publications des fans'), L('2.07M', '2,07 M')], [L('Members’ posts', 'Publications des membres'), L('1,800', '1 800')], [L('Potential reach, followers of the accounts that posted', 'Portée potentielle, abonnés des comptes qui ont publié'), L('3.62M', '3,62 M'), soon], [L('New members from posts', 'Nouveaux membres venus des publications'), '406']], sum: L('2.07M views × €8 per 1,000 = <b>€16,560</b> media value', '2,07 M vues × 8 € les 1 000 = <b>16 560 €</b> de valeur média'), what: L('Last 30 days. What the same views would have cost as ads, mission by mission.', 'Les 30 derniers jours. Ce que ces vues auraient coûté en publicité, mission par mission.') },
  ];
  const plans = [
    ['Starter', '', L('€99', '99 €'), L('/ month, or €990 / year', '/ mois, ou 990 € / an'), L('No set-up fee, no commitment, 7-day free trial', 'Sans frais de mise en place, sans engagement, essai gratuit de 7 jours'), L('For a small community that runs on its own. Sign up online and set it up yourself.', 'Pour une petite communauté qui tourne toute seule. Inscrivez-vous en ligne et configurez tout vous-même.'),
      L(['Up to 150 active members, then a waiting list', 'Missions, rewards and a leaderboard ranked by season XP', 'Your colours, fonts and logo, on a FAN/IP subdomain', 'Online guide and set-up emails; human support from Club'], ['Jusqu’à 150 membres actifs, puis une liste d’attente', 'Missions, récompenses et un classement par XP de saison', 'Vos couleurs, vos polices et votre logo, sur un sous-domaine FAN/IP', 'Guide en ligne et e-mails pour la mise en route ; support humain à partir de Club']), start, L('Start my free trial', 'Commencer mon essai gratuit')],
    ['Club', '', L('€490', '490 €'), L('/ month', '/ mois'), L('Set-up €1,250: your space, domain and brand configured with you', 'Mise en place 1 250 € : votre espace, votre domaine et votre marque configurés avec vous'), L('For a brand launching its first community.', 'Pour une marque qui lance sa première communauté.'),
      L(['Up to 1,500 active members', '3 team seats, with admin and moderator roles', 'Your own subdomain or domain'], ['Jusqu’à 1 500 membres actifs', '3 accès pour l’équipe, avec rôles admin et modérateur', 'Votre propre sous-domaine ou domaine']), book, demo],
    ['Season', L('Recommended', 'Recommandée'), L('€1,290', '1 290 €'), L('/ month', '/ mois'), L('Set-up €2,500: a design workshop, your first season built by FAN/IP and your team trained', 'Mise en place 2 500 € : un atelier de conception, votre première saison montée par FAN/IP et votre équipe formée'), L('For brands, clubs and festivals with a real fan base.', 'Pour les marques, clubs et festivals qui ont une vraie base de fans.'),
      L(['Up to 10,000 active members', 'Community goals and team battles', 'Shop and email tool set-up, done with you: reward codes and member lists ready for Shopify or Klaviyo', 'A review every quarter, with your media value report'], ['Jusqu’à 10 000 membres actifs', 'Objectifs collectifs et batailles d’équipes', 'Mise en place de votre boutique et de votre outil d’e-mailing, faite avec vous : codes de récompense et listes de membres prêts pour Shopify ou Klaviyo', 'Un bilan chaque trimestre, avec votre rapport de valeur média']), book, demo],
    ['Legacy', '', L('<small>From</small> €2,900', '<small>Dès</small> 2 900 €'), L('/ month', '/ mois'), L('Set-up from €5,000, each space on quote', 'Mise en place dès 5 000 €, chaque espace sur devis'), L('The group offer: several brands, clubs, sections or countries on one contract, with one contact.', 'L’offre des groupes : plusieurs marques, clubs, sections ou pays sous un même contrat, avec un seul interlocuteur.'),
      L(['More than 10,000 active members', 'Each brand, club or country is its own space, priced on quote', 'A member layout designed for your brand', 'A named contact and a monthly results review'], ['Plus de 10 000 membres actifs', 'Chaque marque, club ou pays a son propre espace, chiffré sur devis', 'Une interface membre dessinée pour votre marque', 'Un interlocuteur dédié et un bilan mensuel des résultats']), book, demo],
  ];
  const T = {
    board: L('YOUR AD', 'VOTRE PUB'), figure: L('1,860', '1 860'), yourName: L('Your name', 'Votre nom'),
    piles: L([[['1,200', ''], ['1,200', ''], ['3', '']], [['1,200', 'unchanged'], ['700', 'after the shop'], ['3', 'unchanged']], [['0', 'new season'], ['700', 'kept'], ['3', 'kept']]], [[['1 200', ''], ['1 200', ''], ['3', '']], [['1 200', 'inchangée'], ['700', 'après la boutique'], ['3', 'inchangé']], [['0', 'nouvelle saison'], ['700', 'gardés'], ['3', 'gardé']]]),
    seats: L(['Starter: up to 150 active members. 150 of these 1,860 seats.', 'Club: up to 1,500 active members. 1,500 of these 1,860 seats.', 'Season: up to 10,000 active members. More than five stands like this one.', 'Legacy: more than 10,000 active members, in as many spaces as you need.'], ['Starter : jusqu’à 150 membres actifs. 150 de ces 1 860 places.', 'Club : jusqu’à 1 500 membres actifs. 1 500 de ces 1 860 places.', 'Season : jusqu’à 10 000 membres actifs. Plus de cinq tribunes comme celle-ci.', 'Legacy : plus de 10 000 membres actifs, dans autant d’espaces qu’il en faut.']),
    screens: ['aldermoor', 'ilsa-morrow', 'maison-aube'].map((n) => ({ fan: `${up}assets/demo-shots/${n}-app.jpg`, admin: `${up}assets/demo-shots/${n}-result.jpg` })),
    alts: L([{ fan: 'Aldermoor Athletic member app: matchday prediction, member card and the club table.', admin: 'Aldermoor club admin, Results: the Weirbank Motors sponsor report.' }, { fan: 'Ilsa Morrow fan app: next stop Lyon, the fan pass and the tour.', admin: 'Ilsa Morrow artist admin, Results.' }, { fan: 'Maison Aube member app: the Le Jardin member card, tiers and the winter collection.', admin: 'Maison Aube brand admin, Results for the last 30 days.' }],
      [{ fan: 'L’app membre d’Aldermoor Athletic : pronostic du match, carte de membre et classement du club.', admin: 'Espace admin du club Aldermoor, Résultats : le rapport du sponsor Weirbank Motors.' }, { fan: 'L’app fan d’Ilsa Morrow : prochaine date à Lyon, la carte de fan et la tournée.', admin: 'Espace admin de l’artiste Ilsa Morrow, Résultats.' }, { fan: 'L’app membre de Maison Aube : la carte de membre Le Jardin, les paliers et la collection d’hiver.', admin: 'Espace admin de la marque Maison Aube, Résultats des 30 derniers jours.' }]),
  };
  const url = `https://fan-ip.com/v2/${fr ? 'fr/' : ''}`;
  const html = `<!doctype html>
<html lang="${L('en-GB', 'fr')}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${L('FAN/IP: get your brand talked about by your fans, without ads', 'FAN/IP : vos fans font parler de votre marque, sans pub')}</title>
  <meta name="description" content="${L('Get your brand talked about without an ad budget. FAN/IP gives your fans a reason to post about you, rewards them for it and shows you how many people they reached.', 'Faites parler de votre marque sans budget pub. FAN/IP donne à vos fans une raison de publier, les récompense et vous montre combien de personnes ils touchent.')}">
  <!-- Second version, for comparison: kept out of search engines. When it replaces the home page, take this line out and bring over the canonical, hreflang, og: and JSON-LD blocks of index.html. -->
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#12110E">
  <link rel="icon" href="${up}favicon.ico" sizes="48x48">
  <link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
  <link rel="preload" href="${up}assets/FunnelDisplay-6ac179b9.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="${up}assets/FunnelSans-d35c4c8a.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="modulepreload" href="${A}crowd.js">
  <link rel="modulepreload" href="${A}forms.js">
  <link rel="modulepreload" href="${A}vendor/three.module.min.js">
  <link rel="stylesheet" href="${A}v2.css">
  <script>document.documentElement.classList.add('js')</script>
  <script src="${up}assets/analytics.js" defer></script>
  <script type="module" src="${A}page.js"></script>
</head>
<body>
  <a class="skip" href="#main">${L('Skip to content', 'Aller au contenu')}</a>
  <canvas id="crowd" aria-hidden="true"></canvas>
  <script type="application/json" id="t">${JSON.stringify(T).replace(/</g, '\\u003c')}</script>

  <header class="top" data-bg="dark">
    <a class="logo" href="#top" aria-label="${L('FAN/IP, home', 'FAN/IP, accueil')}">${mark}</a>
    <nav class="nav" aria-label="${L('Site', 'Site')}">${nav}</nav>
    ${lang}
    <a class="btn top-cta" href="${book}">${fr ? '<span class="long">Réserver une démo</span><span class="short" aria-hidden="true">Démo</span>' : demo}</a>
    <details class="menu"><summary>Menu</summary><div class="menu-panel"><nav aria-label="Menu">${nav}</nav>${lang}</div></details>
  </header>

  <main id="main">
    <section id="top" class="hero dark" data-bg="dark" aria-labelledby="h-hero">
      <div class="hero-text">
        <h1 id="h-hero" lang="en">Turn fandom<br> into <span class="hero-word">impact.</span></h1>
        <div class="hero-side">
          <p class="hero-promise">${L('Get your brand talked about. Without an ad budget.', 'Faites parler de votre marque. Sans budget pub.')}</p>
          <p>${L('Your fans already talk about you. FAN/IP gives them a reason to post, rewards them for it and shows you how many people they reached.', 'Vos fans parlent déjà de vous. FAN/IP leur donne une raison de publier, les récompense et vous montre combien de personnes ils ont touchées.')}</p>
          <p class="acts"><a class="btn" href="${book}">${demo}</a><a class="link" href="#try">${L('See your name in the crowd', 'Voir votre nom dans la tribune')}</a></p>
        </div>
      </div>
      <div class="hero-slot"><img class="still" data-still="hero" alt=""></div>
      <p class="hero-note">${L('1,860 people, 1,860 cards: one for each view of a single fan’s post. Follow them down the page.', '1 860 personnes, 1 860 cartons : un pour chaque vue du post d’un seul fan. Suivez-les dans la page.')}</p>
    </section>

    <section id="why" class="why light" data-bg="light" aria-labelledby="h-why">
      <div class="split">
        <div class="col">
          <div class="step why-step"><h2 id="h-why">${L('Paid reach stops when the budget does.', 'La portée payante s’arrête avec le budget.')}</h2><p>${L('An ad is reach you rent. You pay, it runs, people see it.', 'Une pub, c’est une portée que vous louez. Vous payez, elle passe, les gens la voient.')}</p>${still('board', 'slot-m')}</div>
          <div class="step why-step"><h3 class="big">${L('Stop paying, and the views stop.', 'Vous arrêtez de payer, les vues s’arrêtent.')}</h3>${still('heap', 'slot-m')}</div>
          <div class="step why-step"><h3 class="big">${L('Then there is reach you don’t pay for.', 'Et puis il y a la portée que vous ne payez pas.')}</h3><p>${L('One fan posts, and their own followers see it. FAN/IP gets your fans to do it more, rewards them and counts every view.', 'Un fan publie, et ses propres abonnés le voient. FAN/IP incite vos fans à le faire plus souvent, les récompense et compte chaque vue.')}</p>
            <dl class="acts-list"><div><dt>${L('Post a photo', 'Publier une photo')}</dt><dd>${L('From the stands, the show, the shop', 'Depuis la tribune, la salle, la boutique')}</dd></div><div><dt>${L('Share a story', 'Partager une story')}</dt><dd>${L('The match, the drop, the new single', 'Le match, le drop, le nouveau single')}</dd></div><div><dt>${L('Tag you', 'Vous identifier')}</dt><dd>${L('So their friends find you', 'Pour que leurs amis vous trouvent')}</dd></div><div><dt>${L('Invite a friend', 'Inviter un ami')}</dt><dd>${L('Who joins your community', 'Qui rejoint votre communauté')}</dd></div></dl>${still('rings', 'slot-m')}</div>
        </div>
        <div class="stage why-stage"><img class="still" data-still="rings" alt=""></div>
      </div>
    </section>

    <section id="world" class="pin w-pin" aria-labelledby="h-world" data-bg="dark" data-w="sport">
      <div class="panel w-panel">
        <div class="w-text">
          <h2 id="h-world">${L('Where do your fans gather?', 'Où se retrouvent vos fans ?')}</h2>
          <div class="tabs w-tabs">${worlds.map((w) => `<button type="button" aria-pressed="false">${w[0]}</button>`).join('')}</div>
          <div class="stack">${worlds.map((w) => `<div class="w-card"><h3>${w[1]}</h3><p>${w[2]}</p><p><a class="link" href="${loc}${w[3]}">${w[4]}</a></p></div>`).join('')}</div>
        </div>
        <div class="w-slot"><img class="still" data-still="ball" alt=""></div>
      </div>
    </section>

    <section id="how" class="how light" data-bg="light" aria-labelledby="h-how">
      <div class="split flip">
        <div class="col">
          <h2 id="h-how" class="how-title">${L('Three steps. Your fans do the rest.', 'Trois étapes. Vos fans font le reste.')}</h2>
          <div class="step how-step"><p class="num" aria-hidden="true">1</p><h3>${L('Give them a reason.', 'Donnez-leur une raison.')}</h3><p>${L('Set a mission: a photo from the stands, an unboxing, a friend brought along. You choose the points and the rewards.', 'Créez une mission : une photo depuis la tribune, un unboxing, un ami qui vient avec eux. Vous choisissez les points et les récompenses.')}</p>
            <p class="mission"><span><b>${L('Post your unboxing', 'Publiez votre unboxing')}</b>${L('One photo on your feed. Tag the brand.', 'Une photo sur votre fil. Identifiez la marque.')}</span><strong>+50 <small>${L('XP and points', 'XP et points')}</small></strong></p>${still('parcel', 'slot-m')}</div>
          <div class="step how-step"><p class="num" aria-hidden="true">2</p><h3>${L('They post to their own followers.', 'Ils publient pour leurs propres abonnés.')}</h3><p>${L('Fans share from their own accounts. Each post earns them XP for their level as soon as they send it, and points for the shop once you approve it.', 'Les fans partagent depuis leurs propres comptes. Chaque publication leur rapporte de l’XP pour leur niveau dès l’envoi, et des points pour la boutique une fois validée.')}</p>${still('camera', 'slot-m')}</div>
        </div>
        <div class="stage how-stage"><img class="still" data-still="camera" alt=""></div>
      </div>
    </section>

    <section id="reach" class="reach gold" data-bg="gold" aria-labelledby="h-reach">
      <div class="reach-head"><p class="num" aria-hidden="true">3</p><div><h3 id="h-reach">${L('You see the reach.', 'Vous voyez la portée.')}</h3><p>${L('Every post, the views it earned and what the same views would have cost as ads.', 'Chaque publication, les vues qu’elle a obtenues et ce que ces mêmes vues auraient coûté en publicité.')}</p></div></div>
      <div class="fig-slot" role="img" aria-label="${L('1,860', '1 860')}"><img class="still" data-still="figure" alt=""></div>
      <p class="reach-foot"><b>${L('views of one unboxing post, seen by her own followers.', 'vues d’un seul post d’unboxing, vu par ses propres abonnés.')}</b> ${L('Count the cards if you like: there are 1,860.', 'Comptez les cartons si vous voulez : il y en a 1 860.')}</p>
      <p class="fine">${L('Illustrative values. Every brand names and sets its own missions, levels and rewards.', 'Valeurs indicatives. Chaque marque nomme et règle ses propres missions, niveaux et récompenses.')} <a class="link" href="${up}platform.html">${L('See everything fans can do', 'Voir tout ce que les fans peuvent faire')}</a></p>
    </section>

    <section id="seasons" class="pin s-pin light" data-bg="light" aria-labelledby="h-seasons">
      <div class="panel s-panel">
        <div class="s-text">
          <h2 id="h-seasons">${L('One fan, two seasons.', 'Un fan, deux saisons.')}</h2>
          <p class="s-lead">${L('Season XP decides the ranking and starts again each season. Points are for the shop and never reset. The level a fan reaches stays with them.', 'L’XP de saison fait le classement et repart à zéro à chaque saison. Les points servent à la boutique et ne sont jamais remis à zéro. Le niveau atteint reste acquis.')}</p>
          <div class="tabs s-tabs">${seasons.map((s) => `<button type="button" aria-pressed="false">${s[0]}</button>`).join('')}</div>
          <div class="stack">${seasons.map((s) => `<div class="s-card"><h3>${s[1]}</h3><p>${s[2]}</p></div>`).join('')}</div>
        </div>
        <div class="s-viz">
          <div class="s-slot"><img class="still" data-still="piles0" alt=""></div>
          <div class="piles" aria-live="polite">${[L('Season XP', 'XP de saison'), 'Points', L('Level', 'Niveau')].map((n) => `<p class="pile"><span>${n}</span><b></b><small></small></p>`).join('')}</div>
          <p class="fine">${L('One card for every two XP or points. Illustrative values: each brand names its XP, points and levels its own way.', 'Un carton pour deux XP ou deux points. Valeurs indicatives : chaque marque nomme son XP, ses points et ses niveaux à sa façon.')}</p>
        </div>
      </div>
    </section>

    <section id="white-label" class="app" data-bg="dark" data-brand="sport" aria-labelledby="h-app">
      <div class="app-grid">
        <div class="app-head">
          <h2 id="h-app">${L('Their community. Their world. Powered by FAN/IP.', 'Leur communauté. Leur univers. Propulsé par FAN/IP.')}</h2>
          <p>${L('Your name, your colours, your words. Fans see your brand, not ours.', 'Votre nom, vos couleurs, vos mots. Les fans voient votre marque, pas la nôtre.')}</p>
          <div class="who" role="group" aria-label="${L('Whose app', 'L’appli de qui')}">${apps.map((a) => `<button type="button" aria-pressed="false"><b>${a.n}</b><span>${a.w}</span></button>`).join('')}</div>
        </div>
        <div class="app-slot"><img class="app-still" src="${T.screens[0].fan}" alt="" width="390" height="700"></div>
        <div class="app-info">
          <div class="tabs side" role="group" aria-label="${L('Which screen', 'Quel écran')}"><button type="button" data-side="fan" aria-pressed="true">${L('What fans see', 'Ce que voient les fans')}</button><button type="button" data-side="admin" aria-pressed="false">${L('What you see', 'Ce que vous voyez')}</button></div>
          ${apps.map((a, i) => `<div class="app-data" data-i="${i}" data-side="fan"${i ? ' hidden' : ''}><p>${a.fan}</p><p><a class="btn" href="${up}demo/${a.demo}/">${a.open}</a></p></div><div class="app-data" data-i="${i}" data-side="admin" hidden><dl>${a.rows.map((r) => `<div><dt>${r[0]}</dt><dd>${r[2] ? `<small>${r[2]}</small> ` : ''}${r[1]}</dd></div>`).join('')}</dl><p class="sum">${a.sum}</p><p>${a.what}</p><p><a class="btn" href="${up}demo/${a.demo}/">${a.open}</a></p></div>`).join('')}
        </div>
      </div>
      <p class="fine">${L('Fictional names, illustrative figures. The three demos run on Season, our recommended plan; a few demo screens show features on', 'Noms fictifs, chiffres indicatifs. Les trois démos tournent sur Season, la formule que nous recommandons ; quelques écrans des démos montrent des fonctions prévues dans')} <a class="link" href="${up}whats-new.html">${L('our roadmap', 'notre feuille de route')}</a>. ${L('Media value is what the same views would cost as ads, at a typical price per 1,000 views for the niche (€7 sport, €5 music, €8 brands). You set your own.', 'La valeur média correspond à ce que les mêmes vues coûteraient en publicité, au prix habituel des 1 000 vues dans la niche (7 € pour le sport, 5 € pour la musique, 8 € pour les marques). Vous fixez votre propre tarif.')} <a class="link" href="${up}reach-calculator.html">${L('Work out your numbers', 'Calculez vos chiffres')}</a> <a class="link" href="${up}sample-report.html">${L('See a sample sponsor report', 'Voir un exemple de rapport sponsor')}</a></p>
    </section>

    <section id="pricing" class="pricing dark" data-bg="dark" aria-labelledby="h-pricing">
      <div class="price-head"><h2 id="h-pricing">${L('Pay for the community that shows up.', 'Payez pour la communauté qui participe.')}</h2><p>${L('Starter for a small community that runs on its own, then three plans billed monthly on a 12-month term. We count active members: people who sent a mission in the last 90 days, not dormant sign-ups.', 'Starter pour une petite communauté qui tourne toute seule, puis trois formules facturées au mois, avec un engagement de 12 mois. Nous comptons les membres actifs : les personnes qui ont envoyé une mission ces 90 derniers jours, pas les inscrits dormants.')}</p></div>
      <div class="plan-slot"><img class="still" data-still="plans" alt=""></div>
      <p id="seat-line" aria-live="polite"></p>
      <div class="plans">${plans.map((p, i) => `<article class="plan${i === 2 ? ' on' : ''}"><h3>${p[0]}${p[1] ? ` <small>${p[1]}</small>` : ''}</h3><p class="price"><b>${p[2]}</b> ${p[3]}</p><p class="setup">${p[4]}</p><p class="for">${p[5]}</p><ul>${p[6].map((x) => `<li>${x}</li>`).join('')}</ul><a class="btn" href="${p[7]}" aria-label="${p[8]}, ${p[0]}">${p[8]}</a></article>`).join('')}</div>
      <div class="which"><h3>${L('Which plan?', 'Quelle formule choisir ?')}</h3>
        <dl>${L([['Clubs and teams', 'Most start on Club; Season once several sponsors run quests all season.'], ['Artists and creators', 'Club for a first tour, Season once more than 1,500 fans are active (a post in the last 90 days).'], ['Brands', 'Club to launch your community, Season once it passes 1,500 active members.'], ['Groups', 'Several brands, clubs, sections or countries go on Legacy, one contract, each space on quote.']], [['Clubs et équipes', 'La plupart commencent avec Club ; Season quand plusieurs sponsors mènent des quêtes toute la saison.'], ['Artistes et créateurs', 'Club pour une première tournée, Season dès que plus de 1 500 fans sont actifs (un post dans les 90 derniers jours).'], ['Marques', 'Club pour lancer votre communauté, Season dès qu’elle dépasse 1 500 membres actifs.'], ['Groupes', 'Plusieurs marques, clubs, sections ou pays passent sur Legacy, un seul contrat, chaque espace sur devis.']]).map((x) => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></div>
      <p class="fine">${L('Works alongside your online shop and email tool, like Shopify or Klaviyo: reward codes export as spreadsheets, and member lists too from Club, with nothing to install.', 'Fonctionne avec votre boutique en ligne et votre outil d’e-mailing, comme Shopify ou Klaviyo : les codes de récompense s’exportent en tableur, et les listes de membres aussi à partir de Club, sans rien à installer.')} <a class="link" href="${up}faq.html#integrations">${L('How it works', 'Comment ça marche')}</a> ${L('Prices in euros, with no VAT charged (§ 19 UStG).', 'Prix en euros, TVA non applicable (§ 19 UStG).')} <a class="link" href="${loc}pricing.html">${L('Compare the plans', 'Comparer les formules')}</a></p>
    </section>

    <section id="try" class="try gold" data-bg="gold" aria-labelledby="h-try">
      <div class="try-head">
        <div><h2 id="h-try">${L('Now see it with your name.', 'Voyez ce que ça donne à votre nom.')}</h2><p>${L('Type it: the crowd writes it. Then open your own fan club in Starter, free for 7 days. Nothing is created until you finish.', 'Écrivez-le : la tribune l’affiche. Ouvrez ensuite votre propre fan club en Starter, gratuit pendant 7 jours. Rien n’est créé tant que vous n’avez pas terminé.')}</p></div>
        <form id="name-form" action="${start}" method="get"><label for="your-name">${L('Your brand, club or artist name', 'Le nom de votre marque, club ou artiste')}</label><div><input id="your-name" name="name" type="text" maxlength="80" autocomplete="organization" spellcheck="false"><button class="btn" type="submit">${L('Start my free trial', 'Commencer mon essai gratuit')}</button></div></form>
      </div>
      <div class="name-slot"><img class="still" data-still="name" alt=""></div>
    </section>

    <section id="closing" class="closing dark" data-bg="dark" aria-labelledby="h-end">
      <div><h2 id="h-end">${L('Build a community people want to be part of.', 'Construisez une communauté dont on a envie de faire partie.')}</h2><p class="acts"><a class="btn" href="${book}">${demo}</a></p></div>
      <div class="end-slot"><img class="still" data-still="mark" alt=""></div>
    </section>
  </main>

  <footer class="foot dark">
    <div class="foot-brand"><a class="logo" href="#top" aria-label="${L('FAN/IP, home', 'FAN/IP, accueil')}">${mark}</a><p>${L('FAN/IP gets brands talked about by their own fans.', 'FAN/IP fait parler des marques par leurs propres fans.')}</p></div>
    ${[
      [L('The product', 'Le produit'), [['#why', L('Why FAN/IP', 'Pourquoi FAN/IP')], ['#how', L('How it works', 'Comment ça marche')], ['#white-label', L('White-label', 'Marque blanche')], [up + 'platform.html', L('Platform', 'Plateforme')], [loc + 'pricing.html', L('Pricing', 'Tarifs')], [up + 'whats-new.html', L('What’s new', 'Nouveautés')]]],
      [L('Built for', 'Conçu pour'), [[loc + 'brands.html', L('Brands', 'Marques')], [loc + 'sport.html', L('Sport and esports', 'Sport et esport')], [loc + 'artists.html', L('Artists and creators', 'Artistes et créateurs')]]],
      [L('Learn', 'Comprendre'), [[up + 'approach.html', L('Approach', 'Approche')], [up + 'compare.html', L('Compare', 'Comparer')], [up + 'reach-calculator.html', L('Reach calculator', 'Calculateur de portée')], [up + 'glossary.html', L('Glossary', 'Glossaire')], [up + 'faq.html', 'FAQ']]],
      ['FAN/IP', [[up + 'about.html', L('About', 'À propos')], [book, demo], [loc + 'contact.html', 'Contact']]],
    ].map(([h, l]) => `<nav aria-label="${h}"><h2>${h}</h2>${l.map(([u, n]) => `<a href="${u}">${n}</a>`).join('')}</nav>`).join('')}
    <p class="foot-legal"><span>© 2026 FAN/IP</span>${[['legal', L('Imprint', 'Mentions légales')], ['privacy', L('Privacy', 'Confidentialité')], ['data-deletion', L('Data deletion', 'Suppression des données')], ['terms', L('Terms', 'Conditions d’utilisation')], ['security', L('Security', 'Sécurité')]].map(([u, n]) => `<a href="${up}${u}.html">${n}</a>`).join('')}</p>
  </footer>
</body>
</html>
`;
  // French typography: narrow no-break space inside numbers and before ; ! ?, no-break space before : and units
  return fr ? html.replace(/(\d) (\d{3})(?!\d)/g, '$1\u202f$2').replace(/ ([;!?])(?=[\s<"])/g, '\u202f$1').replace(/ :(?=[\s<"])(?!\{)/g, '\u00a0:').replace(/(\d) (€|M\b|%)/g, '$1\u00a0$2') : html;
}
writeFileSync(new URL('v2/index.html', ROOT), page(false));
writeFileSync(new URL('v2/fr/index.html', ROOT), page(true));
console.log('v2/index.html, v2/fr/index.html');
