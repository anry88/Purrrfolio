/*
 * Purrrfolio browser client shell.
 *
 * No build step and no game rules in the client: every value is rendered from the
 * server. The shell only provides routing, language/theme, accessibility and the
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

    var TEXT = {
        en: {
            skip: "Skip to content",
            language: "Language",
            theme: "Theme",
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
            status: "Client shell",
            shellNote: "This is the browser client shell. Sign-in and game screens connect to the shared backend next; nothing here changes game state yet.",
            bot: "Bot",
            pageSize: "List page size",
            openBot: "Open the bot in Telegram",
            groupsTitle: "Group play stays in Telegram",
            groupsText: "Chat ranking, Friends-only drops and group raffles need a verified Telegram chat member, so they are not available in the browser. Your personal album, packs, XP and trades are the same account.",
            helpTitle: "How Purrrfolio works",
            helpText: "The browser, the Mini App and the bot share one account, one collection and one pack balance. Rules, drop rates and prices are the same everywhere.",
            placeholder: "This screen is ready to connect to the shared backend. Until then it does not read or change any data.",
            back: "Back to home",
            failed: "Something went wrong. Please try again.",
            unavailable: "Not available in the browser."
        },
        ru: {
            skip: "Перейти к содержимому",
            language: "Язык",
            theme: "Тема",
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
            status: "Каркас клиента",
            shellNote: "Это каркас браузерного клиента. Вход и игровые экраны подключаются к общему backend следом; сейчас ничего не меняет игровое состояние.",
            bot: "Бот",
            pageSize: "Размер страницы",
            openBot: "Открыть бота в Telegram",
            groupsTitle: "Групповые сценарии остаются в Telegram",
            groupsText: "Рейтинг чата, дропы Friends и розыгрыши групп требуют подтверждённого участника Telegram-чата, поэтому в браузере их нет. Личный альбом, паки, XP и обмен — тот же аккаунт.",
            helpTitle: "Как устроен Purrrfolio",
            helpText: "Браузер, Mini App и бот используют один аккаунт, одну коллекцию и один баланс паков. Правила, шансы и цены везде одинаковые.",
            placeholder: "Экран готов к подключению общего backend. До этого он не читает и не меняет данные.",
            back: "На главную",
            failed: "Что-то пошло не так. Попробуйте ещё раз.",
            unavailable: "Недоступно в браузере."
        }
    };

    var state = {
        lang: localStorage.getItem("purrrfolio.lang") === "ru" ? "ru" : "en",
        theme: localStorage.getItem("purrrfolio.theme") === "dark" ? "dark" : "light",
        route: "home",
        param: null,
        launch: null,
        error: null,
        booted: false
    };

    function t(key) {
        return (TEXT[state.lang] && TEXT[state.lang][key]) || TEXT.en[key] || key;
    }

    function el(tag, options, children) {
        var node = document.createElement(tag);
        var opts = options || {};
        if (opts.className) node.className = opts.className;
        if (opts.text !== undefined) node.textContent = opts.text;
        if (opts.href) node.setAttribute("href", opts.href);
        if (opts.type) node.setAttribute("type", opts.type);
        if (opts.label) node.setAttribute("aria-label", opts.label);
        if (opts.current) node.setAttribute("aria-current", "page");
        (children || []).forEach(function (child) {
            if (child) node.appendChild(child);
        });
        return node;
    }

    function readRoute() {
        var hash = window.location.hash.replace(/^#\/?/, "");
        var parts = hash.split("/");
        var route = parts[0] || "home";
        if (ROUTES.indexOf(route) === -1) route = "home";
        state.route = route;
        state.param = parts[1] || null;
    }

    function go(route) {
        window.location.hash = "#/" + route;
    }

    function renderNav() {
        var rail = document.getElementById("rail");
        var bottom = document.getElementById("bottom");
        rail.textContent = "";
        bottom.textContent = "";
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

    function card(children) {
        return el("section", { className: "card" }, children);
    }

    function title(text) {
        return el("h1", { text: text });
    }

    function renderHome() {
        var nodes = [title(t("home"))];
        if (state.launch) {
            nodes.push(card([
                el("p", { className: "muted", text: t("shellNote") }),
                el("dl", { className: "facts" }, [
                    el("dt", { text: t("bot") }),
                    el("dd", {}, [el("a", {
                        href: "https://t.me/" + encodeURIComponent(state.launch.botUsername || ""),
                        text: state.launch.botUsername || "—"
                    })]),
                    el("dt", { text: t("pageSize") }),
                    el("dd", { text: String(state.launch.pageSize || "—") })
                ]),
                el("p", {}, [el("a", { href: "#/help", text: t("help") })])
            ]));
        }
        nodes.push(loadingOrError());
        return nodes;
    }

    function loadingOrError() {
        if (state.error) {
            return card([
                el("p", { className: "error", text: t("offline") }),
                el("button", { type: "button", className: "action", text: t("retry") })
            ]);
        }
        if (!state.launch) {
            return card([el("p", { className: "muted", text: t("loading") })]);
        }
        return el("span", { className: "sr-only", text: t("status") });
    }

    function renderPlaceholder() {
        return [
            title(t(state.route)),
            card([
                el("p", { className: "muted", text: t("placeholder") }),
                el("a", { className: "action", href: "#/home", text: t("back") })
            ])
        ];
    }

    function renderGroups() {
        return [
            title(t("groups")),
            card([
                el("h2", { text: t("groupsTitle") }),
                el("p", { className: "muted", text: t("groupsText") }),
                el("a", { className: "action", href: "#/home", text: t("back") })
            ])
        ];
    }

    function renderHelp() {
        return [
            title(t("help")),
            card([
                el("h2", { text: t("helpTitle") }),
                el("p", { className: "muted", text: t("helpText") }),
                el("a", { className: "action", href: "#/home", text: t("back") })
            ])
        ];
    }

    function renderView() {
        var view = document.getElementById("view");
        var nodes;
        if (state.route === "home") nodes = renderHome();
        else if (state.route === "groups") nodes = renderGroups();
        else if (state.route === "help") nodes = renderHelp();
        else nodes = renderPlaceholder();
        view.textContent = "";
        nodes.forEach(function (node) {
            if (node) view.appendChild(node);
        });
        var retry = view.querySelector(".error + .action");
        if (retry) {
            retry.addEventListener("click", function () {
                boot(true);
            });
        }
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

    function boot(force) {
        if (state.booted && !force) {
            renderChrome();
            renderView();
            return;
        }
        state.booted = true;
        state.error = null;
        state.launch = null;
        renderChrome();
        renderView();
        fetch("api/web/launch", { credentials: "same-origin", headers: { Accept: "application/json" } })
            .then(function (response) {
                if (!response.ok) throw new Error("launch failed");
                return response.json();
            })
            .then(function (payload) {
                state.launch = payload;
                renderView();
            })
            .catch(function () {
                state.error = true;
                renderView();
            });
    }

    function onRouteChange() {
        readRoute();
        renderChrome();
        renderView();
        var view = document.getElementById("view");
        if (view && state.booted) view.focus({ preventScroll: true });
        window.scrollTo(0, 0);
    }

    document.getElementById("lang").addEventListener("click", function () {
        state.lang = state.lang === "ru" ? "en" : "ru";
        localStorage.setItem("purrrfolio.lang", state.lang);
        renderChrome();
        renderView();
    });

    document.getElementById("theme").addEventListener("click", function () {
        state.theme = state.theme === "dark" ? "light" : "dark";
        localStorage.setItem("purrrfolio.theme", state.theme);
        renderChrome();
    });

    window.addEventListener("hashchange", onRouteChange);
    readRoute();
    boot(false);
})();
