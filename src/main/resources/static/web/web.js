/*
 * Purrrfolio browser client.
 *
 * No build step and no game rules in the client: every value is rendered from the
 * shared backend. The client owns routing, language/theme, accessibility and the
 * loading/error states described in docs/web/design.md.
 */
(function () {
    "use strict";

    var ROUTES = [
        "home", "album", "collection", "card", "pack", "freecard", "craft",
        "trade", "market", "shop", "support", "xp", "settings", "groups", "help"
    ];
    var NAV = ["home", "album", "pack", "freecard", "craft", "trade", "market", "shop", "support", "xp", "settings", "groups", "help"];
    var BOTTOM = ["home", "album", "pack", "market", "settings"];
    var RARITIES = ["common", "uncommon", "rare", "epic", "mythic", "legendary"];

    var TEXT = {
        en: {
            skip: "Skip to content",
            language: "Language",
            theme: "Theme",
            mainNav: "Main",
            home: "Home",
            album: "Album",
            pack: "Pack",
            freecard: "Free card",
            craft: "Craft",
            trade: "Trade",
            market: "Market",
            shop: "Shop",
            support: "Support",
            xp: "XP and history",
            settings: "Settings",
            groups: "Groups",
            help: "Help",
            loading: "Loading…",
            offline: "No connection to the server.",
            retry: "Retry",
            unavailable: "The browser version is not open yet.",
            unavailableText: "The client is prepared but disabled on this server. The bot and the Telegram Mini App keep working.",
            signInTitle: "Sign in with Telegram",
            signInText: "One account for the bot, the Mini App and the browser: the same cards, packs and XP. No separate profile or password.",
            signInHint: "Use the Telegram button below. Your language and collection stay as they are in the game.",
            signInError: "Telegram did not confirm the sign-in. Please try again.",
            signInUnavailable: "Telegram sign-in is not configured on this server.",
            widgetMissing: "The Telegram button did not load. Check your connection and reload the page.",
            hello: "Hi, {name}",
            statXp: "XP",
            statPacks: "Packs",
            statCraft: "Craft points",
            statAlbum: "Album",
            freeCard: "Free card",
            freeNow: "Ready to claim",
            freeLater: "Next card {time}",
            openAlbum: "Open the album",
            openPack: "Open a pack",
            openMarket: "Go to the market",
            signOut: "Sign out",
            signedOut: "You are signed out.",
            searchCollections: "Search collections",
            searchCards: "Search cards",
            filterAll: "All",
            filterGroup: "Filters",
            inProgress: "In progress",
            completed: "Completed",
            special: "Special",
            rewardClaimed: "Reward claimed",
            rewardPending: "Reward available",
            progressOf: "{owned} of {total}",
            ownedTimes: "Owned ×{count}",
            notOwned: "Not owned",
            backToAlbum: "Back to the album",
            backHome: "Home",
            rarity: "Rarity",
            collectionLabel: "Collection",
            ownedLabel: "Owned",
            dropStatus: "Drop",
            dropYes: "Drops today",
            dropNo: "Not dropping today",
            limitedNote: "This card belongs to a limited collection. Cards you already own stay in your album.",
            specialNote: "Special collection card. Its drop window is independent of the other collections.",
            eventLabel: "Event",
            cardActions: "Actions",
            actionCraft: "Craft duplicates",
            actionTrade: "Trade",
            actionShare: "Share",
            actionsSoon: "Trading and sharing open in the next screens.",
            craftTitle: "Duplicates to craft",
            craftPoints: "Craft points",
            craftHint: "Every {count} points build one pack. The last copy is never melted.",
            craftXpNote: "Melting changes neither XP nor the album: only extra copies leave.",
            noDuplicates: "No duplicates yet",
            noDuplicatesHint: "A duplicate appears when you own two or more copies. One copy always stays in the album.",
            meltOne: "Melt a copy",
            craftMeta: "×{quantity} · +{points} points per copy",
            meltTitle: "Melt one copy?",
            meltBody: "“{name}”: {quantity} copies. One copy is melted and you keep {left}, plus +{points} craft points.",
            meltCancel: "Cancel",
            meltConfirm: "Melt",
            melting: "Melting…",
            craftGained: "+{points} craft points. Packs available: {available}.",
            craftPacksBuilt: "+{points} craft points. Packs built: {packs}. Packs available: {available}.",
            craftNoDuplicate: "There is no spare copy to melt. The last copy stays in the album.",
            tradeHint: "Offer a spare copy to the random pool and receive another player's card. Transfers award no XP.",
            tradeOffers: "Duplicates to offer",
            tradeWaiting: "In the random pool",
            tradeWaitingSince: "Offered {time}",
            tradeReturn: "Return",
            tradeOfferOne: "Offer to trade",
            tradeMeta: "×{quantity} · one copy goes to the pool",
            tradeOfferTitle: "Offer one copy?",
            tradeOfferBody: "“{name}”: {quantity} copies. One copy goes to the random pool and you keep {left}. You can return it at any time.",
            tradeOfferConfirm: "Offer",
            tradeOffering: "Offering…",
            tradeWaitingNotice: "The copy is in the random pool. A match happens automatically; you can return it here.",
            tradeMatchedTitle: "Random match found",
            tradeMatchedText: "Your copy went to another player and you received “{received}”.",
            tradeReturned: "“{name}” is back in the album.",
            tradeNotFound: "That offer is no longer in the pool.",
            tradeNoDuplicate: "There is no spare copy to offer. The last copy always stays in the album.",
            tradeNoDuplicates: "No duplicates to offer",
            tradeNoDuplicatesHint: "A duplicate appears when you own two or more copies. The bot and Mini App see the same inventory.",
            tradeEmptyHint: "Nothing is waiting. Offered copies appear here until a random match or your return.",
            tradeAgain: "Back to trades",
            settingsAccount: "Account",
            settingsTelegram: "Telegram",
            settingsSince: "In the game since",
            settingsLanguage: "Language",
            settingsLanguageNote: "Changes the game language for the bot, the Mini App and the browser.",
            settingsSessions: "This browser session is protected by Telegram sign-in. Signing out closes it here; use logout everywhere in the bot for all devices.",
            logoutNote: "You can sign in again at any time with Telegram.",
            groupsTitle: "Group play stays in Telegram",
            groupsText: "Chat ranking, Friends-only drops and group raffles need a verified Telegram chat member, so they are not available in the browser. Your personal album, packs, XP and trades are the same account.",
            helpTitle: "How Purrrfolio works",
            helpText: "The browser, the Mini App and the bot share one account, one collection and one pack balance. Rules, drop rates and prices are the same everywhere.",
            placeholder: "This screen is not connected yet. It does not read or change any data.",
            back: "Back to home",
            failed: "Something went wrong. Please try again.",
            forbidden: "This action is not allowed for this account.",
            tooMany: "Too many attempts. Wait a minute and try again.",
            sessionExpired: "The session expired. Sign in again.",
            notFound: "That page does not exist.",
            resultsCount: "{count} shown",
            emptySearch: "Nothing matches this search.",
            emptyCollection: "This collection has no cards.",
            noCollections: "No collections to show.",
            rarityCommon: "Common",
            rarityUncommon: "Uncommon",
            rarityRare: "Rare",
            rarityEpic: "Epic",
            rarityMythic: "Mythic",
            rarityLegendary: "Legendary",
            packReady: "Ready to open",
            packLeft: "Packs left",
            packHint: "Every pack holds {count} cards. The pack is spent only once; a retry after a network error returns the same cards.",
            noPacks: "No packs left",
            noPacksHint: "Packs come from the shop, from duplicate crafting or from referrals. The bot keeps them in the same account.",
            opening: "Opening the pack…",
            packOpened: "Pack opened",
            packSummary: "{count} cards, {new} new",
            newCard: "New",
            openAnother: "Open another pack",
            toAlbum: "Go to the album",
            claimCard: "Claim the card",
            claiming: "Claiming…",
            cardClaimed: "You got {name}",
            cardOwned: "You own {count} of them",
            nextCard: "Next card {time}",
            packPending: "The pack is not opened yet. Try again — the same opening will be returned, not a new one.",
            collectionDone: "Collection completed: {name}",
            screenshotNote: "Card art loads from the same catalogue as the bot."
        },
        ru: {
            skip: "Перейти к содержимому",
            language: "Язык",
            theme: "Тема",
            mainNav: "Основное",
            home: "Дом",
            album: "Альбом",
            pack: "Пак",
            freecard: "Бесплатная карта",
            craft: "Крафт",
            trade: "Обмен",
            market: "Биржа",
            shop: "Магазин",
            support: "Поддержка",
            xp: "XP и история",
            settings: "Настройки",
            groups: "Группы",
            help: "Справка",
            loading: "Загрузка…",
            offline: "Нет связи с сервером.",
            retry: "Повторить",
            unavailable: "Браузерная версия пока закрыта.",
            unavailableText: "Клиент готов, но выключен на этом сервере. Бот и Telegram Mini App продолжают работать.",
            signInTitle: "Вход через Telegram",
            signInText: "Один аккаунт для бота, Mini App и браузера: те же карты, паки и XP. Отдельного профиля и пароля нет.",
            signInHint: "Нажмите кнопку Telegram ниже. Язык и коллекция останутся такими же, как в игре.",
            signInError: "Telegram не подтвердил вход. Попробуйте ещё раз.",
            signInUnavailable: "Вход через Telegram не настроен на этом сервере.",
            widgetMissing: "Кнопка Telegram не загрузилась. Проверьте соединение и обновите страницу.",
            hello: "Привет, {name}",
            statXp: "XP",
            statPacks: "Паки",
            statCraft: "Очки крафта",
            statAlbum: "Альбом",
            freeCard: "Бесплатная карта",
            freeNow: "Можно забрать",
            freeLater: "Следующая карта {time}",
            openAlbum: "Открыть альбом",
            openPack: "Открыть пак",
            openMarket: "Перейти на биржу",
            signOut: "Выйти",
            signedOut: "Вы вышли из аккаунта.",
            searchCollections: "Поиск коллекций",
            searchCards: "Поиск карт",
            filterAll: "Все",
            filterGroup: "Фильтры",
            inProgress: "В процессе",
            completed: "Собраны",
            special: "Special",
            rewardClaimed: "Награда получена",
            rewardPending: "Награда доступна",
            progressOf: "{owned} из {total}",
            ownedTimes: "Есть ×{count}",
            notOwned: "Нет",
            backToAlbum: "Назад в альбом",
            backHome: "Дом",
            rarity: "Редкость",
            collectionLabel: "Коллекция",
            ownedLabel: "В коллекции",
            dropStatus: "Выпадение",
            dropYes: "Выпадает сегодня",
            dropNo: "Сегодня не выпадает",
            limitedNote: "Это карта лимитированной коллекции. Уже полученные карты остаются в альбоме.",
            specialNote: "Карта Special-коллекции. Её окно выпадения не зависит от остальных коллекций.",
            eventLabel: "Событие",
            cardActions: "Действия",
            actionCraft: "Крафт дубликатов",
            actionTrade: "Обмен",
            actionShare: "Поделиться",
            actionsSoon: "Обмен и шеринг откроются на следующих экранах.",
            craftTitle: "Дубликаты для крафта",
            craftPoints: "Очки крафта",
            craftHint: "Каждые {count} очков дают пак. Последняя копия не разбирается.",
            craftXpNote: "Разбор не меняет XP и альбом: уходят только лишние копии.",
            noDuplicates: "Дубликатов пока нет",
            noDuplicatesHint: "Дубликат появляется, когда у вас две и более копии карты. Одна копия всегда остаётся в альбоме.",
            meltOne: "Разобрать копию",
            craftMeta: "×{quantity} · +{points} очков за копию",
            meltTitle: "Разобрать одну копию?",
            meltBody: "«{name}»: {quantity} копий. Одна копия уйдёт, останется {left}, и вы получите +{points} очков крафта.",
            meltCancel: "Отмена",
            meltConfirm: "Разобрать",
            melting: "Разбираем…",
            craftGained: "+{points} очков крафта. Доступно паков: {available}.",
            craftPacksBuilt: "+{points} очков крафта. Собрано паков: {packs}. Доступно паков: {available}.",
            craftNoDuplicate: "Лишней копии для разбора нет. Последняя копия остаётся в альбоме.",
            tradeHint: "Отдайте лишнюю копию в случайный пул и получите карту другого игрока. Передачи не дают XP.",
            tradeOffers: "Дубликаты для обмена",
            tradeWaiting: "В случайном пуле",
            tradeWaitingSince: "Отдана {time}",
            tradeReturn: "Вернуть",
            tradeOfferOne: "Предложить обмен",
            tradeMeta: "×{quantity} · одна копия уйдёт в пул",
            tradeOfferTitle: "Предложить одну копию?",
            tradeOfferBody: "«{name}»: {quantity} копий. Одна копия будет ждать в случайном пуле, останется {left}. Вернуть можно в любой момент.",
            tradeOfferConfirm: "Предложить",
            tradeOffering: "Предлагаем…",
            tradeWaitingNotice: "Копия в случайном пуле. Совпадение находится автоматически; вернуть карту можно здесь.",
            tradeMatchedTitle: "Случайное совпадение",
            tradeMatchedText: "Ваша копия ушла другому игроку, а вы получили «{received}».",
            tradeReturned: "«{name}» снова в альбоме.",
            tradeNotFound: "Этого предложения больше нет в пуле.",
            tradeNoDuplicate: "Лишней копии для обмена нет. Последняя копия всегда остаётся в альбоме.",
            tradeNoDuplicates: "Нет дубликатов для обмена",
            tradeNoDuplicatesHint: "Дубликат появляется, когда у вас две и более копий. Бот и Mini App видят тот же инвентарь.",
            tradeEmptyHint: "Здесь пока пусто. Отданные копии видны тут до совпадения или возврата.",
            tradeAgain: "К обмену",
            settingsAccount: "Аккаунт",
            settingsTelegram: "Telegram",
            settingsSince: "В игре с",
            settingsLanguage: "Язык",
            settingsLanguageNote: "Меняет язык игры для бота, Mini App и браузера.",
            settingsSessions: "Эта сессия браузера защищена входом через Telegram. Выход закрывает её здесь; чтобы закрыть все устройства, используйте выход везде в боте.",
            logoutNote: "Вы можете снова войти через Telegram в любой момент.",
            groupsTitle: "Групповые сценарии остаются в Telegram",
            groupsText: "Рейтинг чата, дропы Friends и розыгрыши групп требуют подтверждённого участника Telegram-чата, поэтому в браузере их нет. Личный альбом, паки, XP и обмен — тот же аккаунт.",
            helpTitle: "Как устроен Purrrfolio",
            helpText: "Браузер, Mini App и бот используют один аккаунт, одну коллекцию и один баланс паков. Правила, шансы и цены везде одинаковые.",
            placeholder: "Этот экран ещё не подключён. Он не читает и не меняет данные.",
            back: "На главную",
            failed: "Что-то пошло не так. Попробуйте ещё раз.",
            forbidden: "Это действие недоступно для аккаунта.",
            tooMany: "Слишком много попыток. Подождите минуту и повторите.",
            sessionExpired: "Сессия истекла. Войдите снова.",
            notFound: "Такой страницы нет.",
            resultsCount: "Показано: {count}",
            emptySearch: "По этому поиску ничего нет.",
            emptyCollection: "В этой коллекции нет карт.",
            noCollections: "Нет коллекций для показа.",
            rarityCommon: "Обычная",
            rarityUncommon: "Необычная",
            rarityRare: "Редкая",
            rarityEpic: "Эпическая",
            rarityMythic: "Мифическая",
            rarityLegendary: "Легендарная",
            packReady: "Можно открывать",
            packLeft: "Осталось паков",
            packHint: "В паке {count} карт. Пак списывается один раз: повтор после ошибки сети вернёт те же карты.",
            noPacks: "Паков нет",
            noPacksHint: "Паки дают магазин, крафт дубликатов и рефералы. Бот видит тот же баланс.",
            opening: "Открываем пак…",
            packOpened: "Пак открыт",
            packSummary: "{count} карт, новых: {new}",
            newCard: "Новая",
            openAnother: "Открыть ещё пак",
            toAlbum: "Перейти в альбом",
            claimCard: "Забрать карту",
            claiming: "Забираем…",
            cardClaimed: "Вам выпала {name}",
            cardOwned: "Таких карт: {count}",
            nextCard: "Следующая карта {time}",
            packPending: "Пак ещё не открыт. Повторите — вернётся то же открытие, а не новое.",
            collectionDone: "Коллекция собрана: {name}",
            screenshotNote: "Арт карт загружается из того же каталога, что у бота."
        }
    };

    var state = {
        lang: stored("purrrfolio.lang") === "ru" ? "ru" : "en",
        theme: stored("purrrfolio.theme") ||
            (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
        route: "home",
        param: null,
        query: {},
        launch: null,
        auth: "loading",
        profile: null,
        csrf: null,
        loginError: false,
        albumQuery: "",
        albumFilter: "all",
        collectionQuery: "",
        collectionRarity: "all",
        renderToken: 0,
        booted: false,
        offline: false
    };

    var cache = {
        catalog: null,
        collectionId: null,
        collection: null
    };

    function stored(key) {
        try {
            return window.localStorage.getItem(key);
        } catch (_) {
            return null;
        }
    }

    function persist(key, value) {
        try {
            window.localStorage.setItem(key, value);
        } catch (_) {
            /* Private mode can refuse storage; the UI still works for this tab. */
        }
    }

    function t(key, vars) {
        var value = (TEXT[state.lang] && TEXT[state.lang][key]) || TEXT.en[key] || key;
        if (vars) {
            Object.keys(vars).forEach(function (name) {
                value = value.replace("{" + name + "}", String(vars[name]));
            });
        }
        return value;
    }

    /**
     * Small DOM helper. Children may be passed as `options.children` or as the third
     * argument, so call sites stay readable either way.
     */
    function el(tag, options, children) {
        var node = document.createElement(tag);
        var opts = options || {};
        if (opts.className) node.className = opts.className;
        if (opts.text !== undefined) node.textContent = opts.text;
        if (opts.href) node.setAttribute("href", opts.href);
        if (opts.type) node.setAttribute("type", opts.type);
        if (opts.label) node.setAttribute("aria-label", opts.label);
        if (opts.title) node.title = opts.title;
        if (opts.current) node.setAttribute("aria-current", "page");
        if (opts.attrs) {
            Object.keys(opts.attrs).forEach(function (name) {
                var value = opts.attrs[name];
                if (value !== null && value !== undefined) node.setAttribute(name, String(value));
            });
        }
        (opts.children || []).concat(children || []).forEach(function (child) {
            if (child) node.appendChild(child);
        });
        return node;
    }

    function img(src, alt, className) {
        return el("img", {
            className: className,
            attrs: {
                src: src,
                alt: alt || "",
                loading: "lazy",
                decoding: "async",
                width: 1024,
                height: 1536
            }
        });
    }

    function clear(node) {
        node.textContent = "";
    }

    function setStatus(text) {
        document.getElementById("status").textContent = text || "";
    }

    function readRoute() {
        var hash = window.location.hash.replace(/^#\/?/, "");
        var parts = hash.split("?");
        var segments = parts[0].split("/");
        var route = segments[0] || "home";
        if (ROUTES.indexOf(route) === -1) route = "home";
        state.route = route;
        state.param = segments[1] ? decodeURIComponent(segments[1]) : null;
        state.query = {};
        (parts[1] || "").split("&").forEach(function (pair) {
            if (!pair) return;
            var kv = pair.split("=");
            state.query[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || "");
        });
    }

    function go(route) {
        window.location.hash = "#/" + route;
    }

    function errorText(error) {
        if (!error) return t("failed");
        if (error.code === 401) return t("sessionExpired");
        if (error.code === 403) return t("forbidden");
        if (error.code === 404) return t("notFound");
        if (error.code === 429) return t("tooMany");
        return t("failed");
    }

    function api(path, options) {
        var opts = options || {};
        var headers = { Accept: "application/json" };
        if (opts.body !== undefined) headers["Content-Type"] = "application/json";
        if (opts.method && opts.method !== "GET") headers["X-CSRF-Token"] = state.csrf || "";
        return fetch(path, {
            method: opts.method || "GET",
            credentials: "same-origin",
            headers: headers,
            body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
        }).then(function (response) {
            if (response.status === 401) {
                signedOut();
                renderChrome();
                renderView();
                var expired = new Error("unauthorized");
                expired.code = 401;
                throw expired;
            }
            if (!response.ok) return response.json().catch(function () {
                return {};
            }).then(function (body) {
                var error = new Error("http");
                error.code = response.status;
                error.body = body;
                throw error;
            });
            if (response.status === 204) return null;
            return response.json();
        });
    }

    function signedOut() {
        state.auth = "anonymous";
        state.profile = null;
        state.csrf = null;
        cache.catalog = null;
        cache.collection = null;
        cache.collectionId = null;
    }

    function renderChrome() {
        document.documentElement.lang = state.lang;
        document.documentElement.setAttribute("data-theme", state.theme);

        var lang = document.getElementById("lang");
        lang.textContent = state.lang.toUpperCase();
        lang.setAttribute("aria-label", t("language"));

        var theme = document.getElementById("theme");
        theme.textContent = state.theme === "dark" ? "☾" : "☀";
        theme.setAttribute("aria-label", t("theme"));

        renderNav();
    }

    function renderNav() {
        var rail = document.getElementById("rail");
        var bottom = document.getElementById("bottom");
        clear(rail);
        clear(bottom);
        var signedIn = state.auth === "ready";
        rail.setAttribute("aria-label", t("mainNav"));
        bottom.setAttribute("aria-label", t("mainNav"));
        rail.className = "rail" + (signedIn ? "" : " is-hidden");
        bottom.className = "bottom" + (signedIn ? "" : " is-hidden");
        if (!signedIn) return;
        NAV.forEach(function (route) {
            rail.appendChild(navLink(route, false));
        });
        BOTTOM.forEach(function (route) {
            bottom.appendChild(navLink(route, true));
        });
    }

    function navLink(route, mobile) {
        return el("a", {
            href: "#/" + route,
            text: t(route),
            className: mobile ? "bottom-link" : "rail-link",
            current: state.route === route
        });
    }

    function card(children, className) {
        return el("section", { className: "card" + (className ? " " + className : ""), children: children });
    }

    function title(text) {
        return el("h1", { text: text });
    }

    function backLink(href, text) {
        return el("a", { className: "back", href: href, text: "‹ " + text });
    }

    function loadingCard() {
        return card([
            el("p", { className: "muted", text: t("loading") }),
            el("div", { className: "skeleton", attrs: { "aria-hidden": "true" } }, [
                el("span"), el("span"), el("span")
            ])
        ], "skeleton-card");
    }

    function errorCard(error, retry) {
        var button = el("button", { type: "button", className: "action", text: t("retry"), children: [] });
        button.addEventListener("click", retry);
        return card([
            el("p", { className: "error", text: errorText(error) }),
            button
        ]);
    }

    function notice(text) {
        return el("p", { className: "notice", text: text });
    }

    function progress(owned, total) {
        var percent = total > 0 ? Math.round((owned / total) * 100) : 0;
        var bar = el("span", { className: "progress-fill", attrs: { style: "width:" + percent + "%" } });
        return el("div", {
            className: "progress",
            attrs: {
                role: "progressbar",
                "aria-valuemin": 0,
                "aria-valuemax": total,
                "aria-valuenow": owned,
                "aria-valuetext": t("progressOf", { owned: owned, total: total })
            }
        }, [bar]);
    }

    /** The API returns rarities in upper case; CSS classes and filters use lower case. */
    function rarityKey(value) {
        return String(value || "").toLowerCase();
    }

    function badge(text, className) {
        return el("span", { className: "badge" + (className ? " " + className : ""), text: text });
    }

    function renderView() {
        var view = document.getElementById("view");
        clear(view);
        if (!state.launch) {
            view.appendChild(loadingCard());
            return;
        }
        if (!state.launch.enabled) {
            view.appendChild(card([
                title(t("unavailable")),
                el("p", { className: "muted", text: t("unavailableText") })
            ]));
            return;
        }
        if (state.auth === "loading") {
            view.appendChild(loadingCard());
            return;
        }
        if (state.auth === "anonymous") {
            view.appendChild(loginScreen());
            return;
        }
        if (state.auth === "error") {
            view.appendChild(errorCard(state.offline ? { code: 0 } : null, boot));
            return;
        }
        if (state.route === "home") return renderHome(view);
        if (state.route === "album") return renderAlbum(view);
        if (state.route === "collection") return renderCollection(view);
        if (state.route === "card") return renderCard(view);
        if (state.route === "pack") return renderPack(view);
        if (state.route === "freecard") return renderFreeCard(view);
        if (state.route === "craft") return renderCraft(view);
        if (state.route === "trade") return renderTrade(view);
        if (state.route === "settings") return renderSettings(view);
        if (state.route === "groups") return renderGroups(view);
        if (state.route === "help") return renderHelp(view);
        return renderPlaceholder(view);
    }

    function loginScreen() {
        var wrapper = el("section", { className: "auth" });
        wrapper.appendChild(title(t("signInTitle")));
        wrapper.appendChild(el("p", { className: "auth-lead", text: t("signInText") }));
        if (state.loginError) wrapper.appendChild(el("p", { className: "error", text: t("signInError") }));
        var slot = el("div", { className: "tg-login", attrs: { id: "tg-login" } });
        wrapper.appendChild(slot);
        var username = state.launch && state.launch.botUsername;
        if (!username) {
            wrapper.appendChild(el("p", { className: "error", text: t("signInUnavailable") }));
        } else {
            var script = document.createElement("script");
            script.async = true;
            script.src = "https://telegram.org/js/telegram-widget.js?22";
            script.setAttribute("data-telegram-login", username);
            script.setAttribute("data-size", "large");
            script.setAttribute("data-radius", "12");
            script.setAttribute("data-request-access", "write");
            script.setAttribute("data-auth-url", "/api/web/session/callback");
            slot.appendChild(script);
            /* The widget refuses to render for an origin not bound to the bot in
               BotFather, and it renders nothing offline. Say so instead of leaving
               an empty gap under the instructions. */
            window.setTimeout(function () {
                if (!slot.isConnected || slot.querySelector("a, button, iframe")) return;
                slot.appendChild(el("p", { className: "error", text: t("widgetMissing") }));
            }, 5000);
        }
        wrapper.appendChild(el("p", { className: "muted small", text: t("signInHint") }));
        return wrapper;
    }

    function renderHome(view) {
        setStatus(t("home"));
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        api("/api/web/home").then(function (data) {
            if (token !== state.renderToken) return;
            state.profile = data.profile;
            var profile = data.profile;
            clear(view);
            view.appendChild(el("h1", { text: t("hello", { name: profile.firstName || profile.username || "Purrrfolio" }) }));
            view.appendChild(card([
                el("div", { className: "stats" }, [
                    stat(String(profile.xp), t("statXp")),
                    stat(String(profile.packs), t("statPacks")),
                    stat(String(profile.craftPoints), t("statCraft")),
                    stat(profile.ownedUnique + " / " + profile.totalCards, t("statAlbum"))
                ]),
                progress(profile.ownedUnique, profile.totalCards)
            ]));
            view.appendChild(card([
                el("h2", { text: t("freeCard") }),
                el("p", {
                    className: profile.freeCard.available ? "accent-text" : "muted",
                    text: profile.freeCard.available
                        ? t("freeNow")
                        : t("freeLater", { time: formatDate(profile.freeCard.nextAvailableAt) })
                }),
                el("div", { className: "button-row" }, [
                    el("a", { className: "action", href: "#/freecard", text: t("freecard") })
                ])
            ]));
            view.appendChild(card([
                el("div", { className: "button-row" }, [
                    el("a", { className: "action", href: "#/album", text: t("openAlbum") }),
                    el("a", { className: "action secondary", href: "#/pack", text: t("openPack") }),
                    el("a", { className: "action secondary", href: "#/market", text: t("openMarket") })
                ])
            ]));
            view.appendChild(el("p", { className: "muted small", text: t("screenshotNote") }));
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    function stat(value, label) {
        return el("div", { className: "stat" }, [
            el("span", { className: "stat-value", text: value }),
            el("span", { className: "stat-label", text: label })
        ]);
    }

    function renderAlbum(view) {
        setStatus(t("album"));
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        var request = cache.catalog ? Promise.resolve(cache.catalog) : api("/api/web/album").then(function (data) {
            cache.catalog = data;
            return data;
        });
        request.then(function (data) {
            if (token !== state.renderToken) return;
            clear(view);
            view.appendChild(el("div", { className: "page-head" }, [
                title(t("album")),
                el("p", { className: "muted", text: t("progressOf", { owned: data.ownedUnique, total: data.totalCards }) })
            ]));
            var search = searchField(t("searchCollections"), state.albumQuery, function (value) {
                state.albumQuery = value;
                updateAlbumResults();
            });
            var results = el("div", { className: "album-results" });
            view.appendChild(el("div", { className: "toolbar" }, [
                search,
                filterChips([
                    { id: "all", label: t("filterAll") },
                    { id: "progress", label: t("inProgress") },
                    { id: "complete", label: t("completed") },
                    { id: "special", label: t("special") }
                ], state.albumFilter, function (id) {
                    state.albumFilter = id;
                    updateAlbumResults();
                })
            ]));
            var count = el("p", { className: "muted small", attrs: { role: "status", "aria-live": "polite" } });
            view.appendChild(count);
            view.appendChild(results);
            view.appendChild(el("p", { className: "muted small", text: t("screenshotNote") }));

            function updateAlbumResults() {
                var query = state.albumQuery.trim().toLowerCase();
                var shown = data.collections.filter(function (collection) {
                    if (query && collection.name.toLowerCase().indexOf(query) === -1) return false;
                    if (state.albumFilter === "progress") return collection.owned > 0 && !collection.completed;
                    if (state.albumFilter === "complete") return collection.completed;
                    if (state.albumFilter === "special") return collection.special;
                    return true;
                });
                count.textContent = t("resultsCount", { count: shown.length });
                clear(results);
                if (!shown.length) {
                    results.appendChild(el("p", { className: "muted", text: query ? t("emptySearch") : t("noCollections") }));
                } else {
                    results.appendChild(el("div", { className: "collection-grid" }, shown.map(collectionTile)));
                }
            }

            updateAlbumResults();
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    function collectionTile(collection) {
        var children = [
            el("div", { className: "tile-head" }, [
                el("h2", { text: collection.name }),
                collection.special ? badge(t("special"), "special") : null
            ]),
            el("p", { className: "muted", text: t("progressOf", { owned: collection.owned, total: collection.total }) }),
            progress(collection.owned, collection.total)
        ];
        if (collection.completed) {
            children.push(badge(t(collection.claimed ? "rewardClaimed" : "rewardPending"), collection.claimed ? "claimed" : "reward"));
        }
        return el("a", {
            className: "collection-tile" + (collection.completed ? " complete" : ""),
            href: "#/collection/" + encodeURIComponent(collection.id),
            children: children
        });
    }

    function renderCollection(view) {
        setStatus(t("collectionLabel"));
        var token = ++state.renderToken;
        var collectionId = state.param;
        if (!collectionId) {
            view.appendChild(errorCard({ code: 404 }, function () {
                go("album");
            }));
            return;
        }
        view.appendChild(loadingCard());
        var request = cache.collection && cache.collectionId === collectionId
            ? Promise.resolve(cache.collection)
            : api("/api/web/album/" + encodeURIComponent(collectionId)).then(function (data) {
                cache.collectionId = collectionId;
                cache.collection = data;
                return data;
            });
        request.then(function (data) {
            if (token !== state.renderToken) return;
            clear(view);
            view.appendChild(backLink("#/album", t("backToAlbum")));
            view.appendChild(el("div", { className: "page-head" }, [
                title(data.name),
                el("p", { className: "muted", text: t("progressOf", { owned: data.owned, total: data.total }) })
            ]));
            view.appendChild(progress(data.owned, data.total));
            if (data.completed) view.appendChild(notice(t("completed")));

            var rarities = RARITIES.filter(function (rarity) {
                return data.cards.some(function (c) { return rarityKey(c.rarity) === rarity; });
            });
            var chips = [{ id: "all", label: t("filterAll") }].concat(rarities.map(function (rarity) {
                return { id: rarity, label: t("rarity" + rarity.charAt(0).toUpperCase() + rarity.slice(1)) };
            }));
            var results = el("div", { className: "collection-results" });
            view.appendChild(el("div", { className: "toolbar" }, [
                searchField(t("searchCards"), state.collectionQuery, function (value) {
                    state.collectionQuery = value;
                    updateCollectionResults();
                }),
                filterChips(chips, state.collectionRarity, function (id) {
                    state.collectionRarity = id;
                    updateCollectionResults();
                })
            ]));
            var count = el("p", { className: "muted small", attrs: { role: "status", "aria-live": "polite" } });
            view.appendChild(count);
            view.appendChild(results);

            function updateCollectionResults() {
                var query = state.collectionQuery.trim().toLowerCase();
                var shown = data.cards.filter(function (c) {
                    if (query && c.name.toLowerCase().indexOf(query) === -1) return false;
                    return state.collectionRarity === "all" || rarityKey(c.rarity) === state.collectionRarity;
                });
                count.textContent = t("resultsCount", { count: shown.length });
                clear(results);
                if (!data.cards.length) {
                    results.appendChild(el("p", { className: "muted", text: t("emptyCollection") }));
                } else if (!shown.length) {
                    results.appendChild(el("p", { className: "muted", text: t("emptySearch") }));
                } else {
                    results.appendChild(el("div", { className: "card-grid" }, shown.map(cardTile)));
                }
            }

            updateCollectionResults();
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(backLink("#/album", t("backToAlbum")));
            view.appendChild(errorCard(error, renderView));
        });
    }

    function cardTile(c) {
        var owned = c.owned > 0;
        return el("a", {
            className: "card-tile " + (owned ? "owned" : "unowned"),
            href: "#/card/" + encodeURIComponent(c.id),
            children: [
                img(c.image, "", "card-art"),
                el("span", { className: "card-body" }, [
                    el("span", { className: "card-name", text: c.name }),
                    el("span", { className: "card-meta" }, [
                        el("span", { className: "rarity rarity-" + rarityKey(c.rarity), text: c.rarityLabel }),
                        el("span", { className: owned ? "owned-badge" : "unowned-badge", text: owned ? "×" + c.owned : t("notOwned") })
                    ]),
                    c.special ? el("span", { className: "mini-badge", text: t("special") }) : null
                ])
            ]
        });
    }

    function renderCard(view) {
        setStatus(t("album"));
        var token = ++state.renderToken;
        var cardId = state.param;
        if (!cardId) {
            view.appendChild(errorCard({ code: 404 }, function () { go("album"); }));
            return;
        }
        view.appendChild(loadingCard());
        api("/api/web/cards/" + encodeURIComponent(cardId)).then(function (data) {
            if (token !== state.renderToken) return;
            clear(view);
            view.appendChild(backLink("#/collection/" + encodeURIComponent(data.collectionId), t("backToAlbum")));
            view.appendChild(title(data.name));
            var figure = el("figure", { className: "detail-art" }, [img(data.image, data.name)]);
            var facts = el("dl", { className: "facts" }, [
                el("dt", { text: t("collectionLabel") }),
                el("dd", {}, [el("a", { href: "#/collection/" + encodeURIComponent(data.collectionId), text: data.collectionName })]),
                el("dt", { text: t("rarity") }),
                el("dd", {}, [el("span", { className: "rarity rarity-" + rarityKey(data.rarity), text: data.rarityLabel + " " + (data.rarityEmoji || "") })]),
                el("dt", { text: t("ownedLabel") }),
                el("dd", { text: data.owned > 0 ? t("ownedTimes", { count: data.owned }) : t("notOwned") }),
                el("dt", { text: t("dropStatus") }),
                el("dd", { text: data.droppable ? t("dropYes") : t("dropNo") })
            ]);
            var body = el("div", { className: "detail-body" }, [
                facts,
                data.special ? notice(t("specialNote")) : null,
                data.limited ? notice(t("limitedNote")) : null,
                data.event ? el("p", { className: "muted", text: t("eventLabel") + ": " + data.event }) : null,
                el("h2", { text: t("cardActions") }),
                el("div", { className: "button-row" }, [
                    data.owned > 1
                        ? el("a", { className: "action", href: "#/craft", text: t("actionCraft") })
                        : disabledAction(t("actionCraft")),
                    data.owned > 1
                        ? el("a", { className: "action secondary", href: "#/trade", text: t("actionTrade") })
                        : disabledAction(t("actionTrade")),
                    disabledAction(t("actionShare"))
                ]),
                el("p", { className: "muted small", text: t("actionsSoon") })
            ]);
            view.appendChild(el("div", { className: "detail" }, [figure, body]));
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(backLink("#/album", t("backToAlbum")));
            view.appendChild(errorCard(error, renderView));
        });
    }

    function disabledAction(text) {
        return el("button", { type: "button", className: "action secondary", text: text, attrs: { disabled: "disabled" } });
    }

    /** Stable operation id per action, kept across reloads so a retry is never a new opening. */
    function pendingOperation(kind) {
        var key = "purrrfolio.op." + kind;
        var existing = null;
        try {
            existing = window.sessionStorage.getItem(key);
        } catch (_) {
            existing = null;
        }
        if (existing) return existing;
        var id = (window.crypto && window.crypto.randomUUID)
            ? window.crypto.randomUUID()
            : kind + "-" + Date.now() + "-" + Math.random().toString(16).slice(2);
        try {
            window.sessionStorage.setItem(key, id);
        } catch (_) {
            /* Storage can be refused; the id still holds for this attempt. */
        }
        return id;
    }

    function clearOperation(kind) {
        try {
            window.sessionStorage.removeItem("purrrfolio.op." + kind);
        } catch (_) {
            /* Nothing to clear. */
        }
    }

    function packCardTile(card, isNew) {
        return el("li", { className: "reveal-card" }, [
            img(card.image, "", "card-art"),
            el("span", { className: "card-name", text: card.name }),
            el("span", { className: "card-meta" }, [
                el("span", { className: "rarity rarity-" + rarityKey(card.rarity), text: card.rarityLabel }),
                isNew ? el("span", { className: "new-badge", text: t("newCard") }) : null
            ])
        ]);
    }

    function completedNotes(completions) {
        if (!completions || !completions.length) return [];
        return completions.map(function (collection) {
            return el("p", { className: "notice accent-text", text: t("collectionDone", { name: collection.name }) });
        });
    }

    function renderPack(view) {
        setStatus(t("pack"));
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        api("/api/web/home").then(function (data) {
            if (token !== state.renderToken) return;
            state.profile = data.profile;
            drawPackOpener(view, data.profile);
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    function drawPackOpener(view, profile) {
        clear(view);
        view.appendChild(title(t("pack")));
        if (!profile.packs || profile.packs <= 0) {
            view.appendChild(card([
                el("h2", { text: t("noPacks") }),
                el("p", { className: "muted", text: t("noPacksHint") }),
                el("div", { className: "button-row" }, [
                    el("a", { className: "action", href: "#/shop", text: t("shop") }),
                    el("a", { className: "action secondary", href: "#/craft", text: t("craft") })
                ])
            ]));
            return;
        }
        var status = el("p", { className: "error", attrs: { role: "status", "aria-live": "polite" } });
        var button = el("button", {
            type: "button",
            className: "action",
            text: t("openPack")
        });
        button.addEventListener("click", function () {
            openPack(view, button, status);
        });
        view.appendChild(card([
            el("div", { className: "pack-hero", attrs: { "aria-hidden": "true" }, text: "🎁" }),
            el("p", { className: "pack-count" }, [
                el("strong", { text: String(profile.packs) }),
                el("span", { className: "muted", text: " " + t("packLeft") })
            ]),
            el("p", { className: "muted small", text: t("packHint", { count: (state.launch && state.launch.cardsPerPack) || 3 }) }),
            el("div", { className: "button-row" }, [button]),
            status
        ]));
    }

    function openPack(view, button, status) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.textContent = t("opening");
        status.textContent = "";
        api("/api/web/pack", { method: "POST", body: { operationId: pendingOperation("pack") } })
            .then(function (result) {
                if (result.status === "no_packs") {
                    clearOperation("pack");
                    setStatus(t("noPacks"));
                    clear(view);
                    renderPack(view);
                    return;
                }
                clearOperation("pack");
                cache.catalog = null;
                cache.collection = null;
                cache.collectionId = null;
                state.profile = null;
                drawPackResult(view, result);
            })
            .catch(function (error) {
                button.disabled = false;
                button.removeAttribute("aria-busy");
                button.textContent = t("openPack");
                if (error.code === 401) return;
                status.textContent = errorText(error) + " " + t("packPending");
            });
    }

    function drawPackResult(view, result) {
        clear(view);
        setStatus(t("packOpened"));
        var newIds = result.newCardIds || [];
        view.appendChild(title(t("packOpened")));
        var summary = el("p", {
            className: "pack-summary",
            attrs: { role: "status", "aria-live": "polite" },
            text: t("packSummary", { count: result.cards.length, new: newIds.length })
        });
        var list = el("ul", { className: "reveal-grid" }, result.cards.map(function (item, index) {
            var tile = packCardTile(item, newIds.indexOf(item.id) !== -1);
            tile.setAttribute("style", "animation-delay:" + Math.min(index * 60, 600) + "ms");
            return tile;
        }));
        view.appendChild(card([summary, list]));
        completedNotes(result.completedCollections).forEach(function (node) {
            view.appendChild(node);
        });
        var actions = [];
        if (result.remainingPacks > 0) {
            var again = el("button", { type: "button", className: "action", text: t("openAnother") });
            again.addEventListener("click", function () {
                renderPack(view);
            });
            actions.push(again);
        }
        actions.push(el("a", { className: "action secondary", href: "#/album", text: t("toAlbum") }));
        view.appendChild(el("div", { className: "button-row" }, actions));
        view.appendChild(el("p", { className: "muted small", text: t("packLeft") + ": " + result.remainingPacks }));
    }

    function renderFreeCard(view) {
        setStatus(t("freecard"));
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        api("/api/web/home").then(function (data) {
            if (token !== state.renderToken) return;
            state.profile = data.profile;
            drawFreeCard(view, data.profile);
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    function drawFreeCard(view, profile) {
        clear(view);
        view.appendChild(title(t("freeCard")));
        var free = profile.freeCard || { available: false };
        var status = el("p", { className: "error", attrs: { role: "status", "aria-live": "polite" } });
        if (!free.available) {
            view.appendChild(card([
                el("p", { className: "muted", text: t("freeLater", { time: formatDate(free.nextAvailableAt) }) }),
                el("div", { className: "button-row" }, [
                    el("a", { className: "action secondary", href: "#/home", text: t("backHome") })
                ])
            ]));
            return;
        }
        var button = el("button", { type: "button", className: "action", text: t("claimCard") });
        button.addEventListener("click", function () {
            claimFreeCard(view, button, status);
        });
        view.appendChild(card([
            el("p", { className: "accent-text", text: t("freeNow") }),
            el("div", { className: "button-row" }, [button]),
            status
        ]));
    }

    function claimFreeCard(view, button, status) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.textContent = t("claiming");
        status.textContent = "";
        api("/api/web/freecard", { method: "POST", body: { operationId: pendingOperation("freecard") } })
            .then(function (result) {
                clearOperation("freecard");
                if (result.status !== "claimed" || !result.card) {
                    clear(view);
                    drawFreeCard(view, { freeCard: { available: false, nextAvailableAt: result.nextAvailableAt } });
                    return;
                }
                cache.catalog = null;
                cache.collection = null;
                cache.collectionId = null;
                state.profile = null;
                drawFreeCardResult(view, result);
            })
            .catch(function (error) {
                button.disabled = false;
                button.removeAttribute("aria-busy");
                button.textContent = t("claimCard");
                if (error.code === 401) return;
                status.textContent = errorText(error);
            });
    }

    function drawFreeCardResult(view, result) {
        clear(view);
        setStatus(t("freeCard"));
        var chosen = result.card;
        view.appendChild(title(t("freeCard")));
        view.appendChild(card([
            el("p", {
                className: "pack-summary",
                attrs: { role: "status", "aria-live": "polite" },
                text: t("cardClaimed", { name: chosen.name })
            }),
            el("ul", { className: "reveal-grid single" }, [
                packCardTile(chosen, result.isNew)
            ]),
            el("p", { className: "muted small", text: t("nextCard", { time: formatDate(result.nextAvailableAt) }) })
        ]));
        completedNotes(result.completedCollections).forEach(function (node) {
            view.appendChild(node);
        });
        view.appendChild(el("div", { className: "button-row" }, [
            el("a", { className: "action", href: "#/album", text: t("toAlbum") }),
            el("a", { className: "action secondary", href: "#/home", text: t("backHome") })
        ]));
    }

    function renderCraft(view, message) {
        setStatus(t("craft"));
        var token = ++state.renderToken;
        clear(view);
        view.appendChild(loadingCard());
        api("/api/web/craft").then(function (data) {
            if (token !== state.renderToken) return;
            drawCraft(view, data, message || "");
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    /**
     * The craft state comes from the shared service: points, the pack threshold and the
     * duplicates it considers spare. The client never decides what is meltable.
     */
    function drawCraft(view, craft, message) {
        clear(view);
        state.craftTarget = craft.pointsPerPack || state.craftTarget || 15;
        var target = state.craftTarget;
        var points = craft.craftPoints || 0;
        view.appendChild(title(t("craft")));
        view.appendChild(card([
            el("div", { className: "craft-points" }, [
                el("strong", { className: "craft-points-value", text: String(points) }),
                el("span", { className: "muted", text: " / " + target + " · " + t("craftPoints") })
            ]),
            progress(points % target, target),
            el("p", { className: "muted small", text: t("craftHint", { count: target }) }),
            el("p", { className: "muted small", text: t("craftXpNote") })
        ]));
        var status = el("p", {
            className: "notice",
            attrs: { role: "status", "aria-live": "polite" },
            text: message || ""
        });
        if (!message) status.hidden = true;
        view.appendChild(status);
        var duplicates = craft.duplicates || [];
        if (duplicates.length === 0) {
            view.appendChild(card([
                el("h2", { text: t("noDuplicates") }),
                el("p", { className: "muted", text: t("noDuplicatesHint") }),
                el("div", { className: "button-row" }, [
                    el("a", { className: "action", href: "#/pack", text: t("openPack") }),
                    el("a", { className: "action secondary", href: "#/album", text: t("openAlbum") })
                ])
            ]));
            return;
        }
        view.appendChild(el("h2", { text: t("craftTitle") }));
        var list = el("ul", { className: "craft-list" }, duplicates.map(function (item) {
            return craftRow(view, item);
        }));
        view.appendChild(list);
    }

    function craftRow(view, item) {
        var button = el("button", { type: "button", className: "action row-action", text: t("meltOne") });
        button.addEventListener("click", function () {
            confirmMelt(item, function () {
                meltDuplicate(view, item, button);
            });
        });
        return el("li", { className: "craft-row" }, [
            img(item.card.image, item.card.name, "craft-thumb"),
            el("div", { className: "craft-info" }, [
                el("span", { className: "craft-name", text: item.card.name }),
                el("span", { className: "craft-meta", text: t("craftMeta", { quantity: item.quantity, points: item.points }) })
            ]),
            button
        ]);
    }

    /** One copy is melted per call; the confirmation spells out what stays. */
    function confirmMelt(item, onConfirm) {
        confirmAction(
            t("meltTitle"),
            t("meltBody", { name: item.card.name, quantity: item.quantity, left: item.quantity - 1, points: item.points }),
            t("meltConfirm"),
            onConfirm
        );
    }

    /** Shared modal for actions that remove one copy from the album. */
    function confirmAction(headingText, bodyText, confirmLabel, onConfirm) {
        var heading = el("h2", { text: headingText, attrs: { id: "confirm-title" } });
        var cancel = el("button", { type: "button", className: "action secondary", text: t("meltCancel") });
        var confirm = el("button", { type: "button", className: "action", text: confirmLabel });
        var dialog = el("dialog", { className: "confirm-dialog", attrs: { "aria-labelledby": "confirm-title" } }, [
            heading,
            el("p", { className: "muted", text: bodyText }),
            el("div", { className: "button-row" }, [confirm, cancel])
        ]);
        dialog.addEventListener("close", function () {
            dialog.remove();
        });
        cancel.addEventListener("click", function () {
            dialog.close();
        });
        confirm.addEventListener("click", function () {
            dialog.close();
            onConfirm();
        });
        document.body.appendChild(dialog);
        if (typeof dialog.showModal === "function") {
            dialog.showModal();
        } else {
            dialog.setAttribute("open", "open");
        }
        cancel.focus();
    }

    function meltDuplicate(view, item, button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.textContent = t("melting");
        api("/api/web/craft", {
            method: "POST",
            body: { operationId: pendingOperation("craft:" + item.card.id), cardId: item.card.id }
        }).then(function (result) {
            clearOperation("craft:" + item.card.id);
            cache.catalog = null;
            cache.collection = null;
            cache.collectionId = null;
            state.profile = null;
            if (result.status !== "melted") {
                // The shared service reports no spare copy; the state is re-read so the
                // points and the duplicate list always come from the server.
                renderCraft(view, t("craftNoDuplicate"));
                return;
            }
            var message = result.packsBuilt > 0
                ? t("craftPacksBuilt", { points: result.gained, packs: result.packsBuilt, available: result.availablePacks })
                : t("craftGained", { points: result.gained, available: result.availablePacks });
            renderCraft(view, message);
        }).catch(function (error) {
            button.disabled = false;
            button.removeAttribute("aria-busy");
            button.textContent = t("meltOne");
            if (error.code === 401) return;
            setStatus(errorText(error));
        });
    }

    function renderTrade(view, message) {
        setStatus(t("trade"));
        var token = ++state.renderToken;
        clear(view);
        view.appendChild(loadingCard());
        api("/api/web/trade").then(function (data) {
            if (token !== state.renderToken) return;
            drawTrade(view, data, message || "");
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    function drawTrade(view, trade, message) {
        clear(view);
        view.appendChild(title(t("trade")));
        var status = el("p", {
            className: "notice",
            attrs: { role: "status", "aria-live": "polite" },
            text: message || ""
        });
        if (!message) status.hidden = true;
        view.appendChild(status);

        var waiting = trade.waiting || [];
        view.appendChild(el("h2", { text: t("tradeWaiting") }));
        if (waiting.length === 0) {
            view.appendChild(card([el("p", { className: "muted", text: t("tradeEmptyHint") })]));
        } else {
            view.appendChild(el("ul", { className: "craft-list" }, waiting.map(function (item) {
                var button = el("button", { type: "button", className: "action secondary row-action", text: t("tradeReturn") });
                button.addEventListener("click", function () {
                    returnTrade(view, item, button);
                });
                return el("li", { className: "craft-row" }, [
                    img(item.card.image, item.card.name, "craft-thumb"),
                    el("div", { className: "craft-info" }, [
                        el("span", { className: "craft-name", text: item.card.name }),
                        el("span", { className: "craft-meta", text: t("tradeWaitingSince", { time: formatDate(item.createdAt) }) })
                    ]),
                    button
                ]);
            })));
        }

        view.appendChild(el("h2", { text: t("tradeOffers") }));
        view.appendChild(el("p", { className: "muted small", text: t("tradeHint") }));
        var duplicates = trade.duplicates || [];
        if (duplicates.length === 0) {
            view.appendChild(card([
                el("h3", { text: t("tradeNoDuplicates") }),
                el("p", { className: "muted", text: t("tradeNoDuplicatesHint") }),
                el("div", { className: "button-row" }, [
                    el("a", { className: "action", href: "#/pack", text: t("openPack") }),
                    el("a", { className: "action secondary", href: "#/album", text: t("openAlbum") })
                ])
            ]));
            return;
        }
        view.appendChild(el("ul", { className: "craft-list" }, duplicates.map(function (item) {
            var button = el("button", { type: "button", className: "action row-action", text: t("tradeOfferOne") });
            button.addEventListener("click", function () {
                confirmAction(
                    t("tradeOfferTitle"),
                    t("tradeOfferBody", { name: item.card.name, quantity: item.quantity, left: item.quantity - 1 }),
                    t("tradeOfferConfirm"),
                    function () { offerTrade(view, item, button); }
                );
            });
            return el("li", { className: "craft-row" }, [
                img(item.card.image, item.card.name, "craft-thumb"),
                el("div", { className: "craft-info" }, [
                    el("span", { className: "craft-name", text: item.card.name }),
                    el("span", { className: "craft-meta", text: t("tradeMeta", { quantity: item.quantity }) })
                ]),
                button
            ]);
        })));
    }

    function offerTrade(view, item, button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.textContent = t("tradeOffering");
        api("/api/web/trade", {
            method: "POST",
            body: { operationId: pendingOperation("trade:" + item.card.id), cardId: item.card.id }
        }).then(function (result) {
            clearOperation("trade:" + item.card.id);
            cache.catalog = null;
            cache.collection = null;
            cache.collectionId = null;
            state.profile = null;
            if (result.status === "matched") {
                drawTradeResult(view, result);
                return;
            }
            if (result.status !== "waiting") {
                renderTrade(view, t("tradeNoDuplicate"));
                return;
            }
            renderTrade(view, t("tradeWaitingNotice"));
        }).catch(function (error) {
            button.disabled = false;
            button.removeAttribute("aria-busy");
            button.textContent = t("tradeOfferOne");
            if (error.code === 401) return;
            renderTrade(view, errorText(error));
        });
    }

    function drawTradeResult(view, result) {
        clear(view);
        view.appendChild(title(t("trade")));
        var cards = [];
        if (result.offeredCard) cards.push(result.offeredCard);
        if (result.receivedCard) cards.push(result.receivedCard);
        view.appendChild(card([
            el("h2", { text: t("tradeMatchedTitle") }),
            el("p", {
                className: "accent-text",
                attrs: { role: "status", "aria-live": "polite" },
                text: t("tradeMatchedText", { received: result.receivedCard ? result.receivedCard.name : "" })
            }),
            el("ul", { className: "reveal-grid" }, cards.map(function (card) {
                return packCardTile(card, false);
            }))
        ]));
        view.appendChild(el("div", { className: "button-row" }, [
            el("a", { className: "action", href: "#/trade", text: t("tradeAgain") }),
            el("a", { className: "action secondary", href: "#/album", text: t("openAlbum") })
        ]));
        setStatus(t("tradeMatchedTitle"));
    }

    function returnTrade(view, item, button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        api("/api/web/trade/" + encodeURIComponent(item.tradeId) + "/return", { method: "POST", body: {} })
            .then(function (result) {
                cache.catalog = null;
                cache.collection = null;
                cache.collectionId = null;
                state.profile = null;
                if (result.status !== "returned") {
                    renderTrade(view, t("tradeNotFound"));
                    return;
                }
                renderTrade(view, t("tradeReturned", { name: result.offeredCard ? result.offeredCard.name : item.card.name }));
            })
            .catch(function (error) {
                button.disabled = false;
                button.removeAttribute("aria-busy");
                if (error.code === 401) return;
                renderTrade(view, errorText(error));
            });
    }

    function renderSettings(view) {
        setStatus(t("settings"));
        var profile = state.profile;
        view.appendChild(title(t("settings")));
        if (profile) {
            view.appendChild(card([
                el("h2", { text: t("settingsAccount") }),
                el("dl", { className: "facts" }, [
                    el("dt", { text: t("settingsTelegram") }),
                    el("dd", { text: profile.firstName + (profile.username ? " @" + profile.username : "") }),
                    el("dt", { text: t("settingsSince") }),
                    el("dd", { text: formatDate(profile.createdAt) })
                ])
            ]));
        }
        view.appendChild(card([
            el("h2", { text: t("settingsLanguage") }),
            el("p", { className: "muted", text: t("settingsLanguageNote") }),
            el("div", { className: "button-row" }, [
                languageButton("en", "English"),
                languageButton("ru", "Русский")
            ])
        ]));
        view.appendChild(card([
            el("p", { className: "muted small", text: t("settingsSessions") }),
            el("button", { type: "button", className: "action danger", text: t("signOut"), children: [] , attrs: { id: "logout" } })
        ]));
        view.appendChild(el("p", { className: "muted small", text: t("logoutNote") }));
        document.getElementById("logout").addEventListener("click", logout);
    }

    function languageButton(code, label) {
        var button = el("button", {
            type: "button",
            className: "chip" + (state.lang === code ? " is-active" : ""),
            text: label,
            attrs: { "aria-pressed": state.lang === code ? "true" : "false" }
        });
        button.addEventListener("click", function () {
            setLanguage(code);
        });
        return button;
    }

    function renderGroups(view) {
        setStatus(t("groups"));
        view.appendChild(title(t("groups")));
        view.appendChild(card([
            el("h2", { text: t("groupsTitle") }),
            el("p", { className: "muted", text: t("groupsText") }),
            el("a", { className: "action", href: "#/home", text: t("backHome") })
        ]));
    }

    function renderHelp(view) {
        setStatus(t("help"));
        view.appendChild(title(t("help")));
        view.appendChild(card([
            el("h2", { text: t("helpTitle") }),
            el("p", { className: "muted", text: t("helpText") }),
            el("a", { className: "action", href: "#/home", text: t("backHome") })
        ]));
    }

    function renderPlaceholder(view) {
        setStatus(t(state.route));
        view.appendChild(title(t(state.route)));
        view.appendChild(card([
            el("p", { className: "muted", text: t("placeholder") }),
            el("a", { className: "action", href: "#/home", text: t("back") })
        ]));
    }

    function searchField(label, value, onInput) {
        var input = el("input", {
            className: "search",
            type: "search",
            attrs: { placeholder: label, "aria-label": label, autocomplete: "off" }
        });
        input.value = value || "";
        input.addEventListener("input", function () {
            onInput(input.value);
        });
        return input;
    }

    function filterChips(chips, active, onChange) {
        var group = el("div", { className: "chips", attrs: { role: "group", "aria-label": t("filterGroup") } });
        chips.forEach(function (chip) {
            var button = el("button", {
                type: "button",
                className: "chip" + (active === chip.id ? " is-active" : ""),
                text: chip.label,
                attrs: { "aria-pressed": active === chip.id ? "true" : "false" }
            });
            button.addEventListener("click", function () {
                onChange(chip.id);
                var buttons = group.querySelectorAll("button");
                Array.prototype.forEach.call(buttons, function (item) {
                    item.classList.remove("is-active");
                    item.setAttribute("aria-pressed", "false");
                });
                button.classList.add("is-active");
                button.setAttribute("aria-pressed", "true");
            });
            group.appendChild(button);
        });
        return group;
    }

    function formatDate(value) {
        if (!value) return "—";
        var date = new Date(value);
        if (isNaN(date.getTime())) return "—";
        try {
            return date.toLocaleString(state.lang === "ru" ? "ru-RU" : "en-GB", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit"
            });
        } catch (_) {
            return date.toISOString();
        }
    }

    function setLanguage(code) {
        if (state.lang === code) return;
        state.lang = code;
        persist("purrrfolio.lang", code);
        if (state.auth !== "ready") {
            renderChrome();
            renderView();
            return;
        }
        api("/api/web/me/language", { method: "PATCH", body: { language: code } }).then(function (profile) {
            state.profile = profile;
            cache.catalog = null;
            cache.collection = null;
            cache.collectionId = null;
            renderChrome();
            renderView();
        }).catch(function (error) {
            setStatus(errorText(error));
        });
    }

    function logout() {
        api("/api/web/session", { method: "DELETE" }).then(function () {
            signedOut();
            state.route = "home";
            window.location.hash = "#/home";
            renderChrome();
            renderView();
            setStatus(t("signedOut"));
        }).catch(function (error) {
            setStatus(errorText(error));
        });
    }

    function rememberRef() {
        var params = new URLSearchParams(window.location.search);
        state.loginError = params.get("login") === "error";
        var ref = params.get("ref");
        if (ref && /^ref_\d{1,20}$/.test(ref)) {
            var secure = window.location.protocol === "https:" ? "; Secure" : "";
            document.cookie = "purrrfolio_ref=" + encodeURIComponent(ref) +
                "; Path=/; Max-Age=600; SameSite=Lax" + secure;
        }
        if (ref || params.has("login")) {
            window.history.replaceState(null, "", window.location.pathname + window.location.hash);
        }
    }

    function boot() {
        state.auth = "loading";
        state.offline = false;
        renderChrome();
        renderView();
        fetch("/api/web/launch", { credentials: "same-origin", headers: { Accept: "application/json" } })
            .then(function (response) {
                if (!response.ok) return null;
                return response.json();
            })
            .then(function (launch) {
                state.launch = launch && launch.enabled ? launch : { enabled: false };
                if (!state.launch.enabled) {
                    state.auth = "anonymous";
                    renderChrome();
                    renderView();
                    return null;
                }
                return loadSession();
            })
            .catch(function () {
                state.offline = true;
                state.auth = "error";
                renderChrome();
                renderView();
            });
    }

    function loadSession() {
        return fetch("/api/web/session", { credentials: "same-origin", headers: { Accept: "application/json" } })
            .then(function (response) {
                if (response.status === 401) {
                    signedOut();
                    renderChrome();
                    renderView();
                    return null;
                }
                if (!response.ok) throw new Error("session failed");
                return response.json();
            })
            .then(function (data) {
                if (!data) return;
                state.auth = "ready";
                state.profile = data.profile;
                state.csrf = data.csrfToken;
                if (!stored("purrrfolio.lang") && data.profile.language) {
                    state.lang = data.profile.language === "ru" ? "ru" : "en";
                }
                renderChrome();
                renderView();
            });
    }

    function onRouteChange() {
        readRoute();
        if (state.route === "album") {
            state.albumQuery = state.query.q || "";
            state.albumFilter = state.query.filter || "all";
        }
        if (state.route === "collection") {
            state.collectionQuery = state.query.q || "";
            state.collectionRarity = state.query.rarity || "all";
        }
        renderChrome();
        renderView();
        if (state.booted) {
            var view = document.getElementById("view");
            if (view) view.focus({ preventScroll: true });
        }
        window.scrollTo(0, 0);
    }

    document.getElementById("lang").addEventListener("click", function () {
        setLanguage(state.lang === "ru" ? "en" : "ru");
    });

    document.getElementById("theme").addEventListener("click", function () {
        state.theme = state.theme === "dark" ? "light" : "dark";
        persist("purrrfolio.theme", state.theme);
        renderChrome();
    });

    window.addEventListener("hashchange", onRouteChange);

    rememberRef();
    readRoute();
    state.booted = true;
    boot();
})();
