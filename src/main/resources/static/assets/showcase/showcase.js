/* The browser and Telegram render the same game screens with their own session and API handlers. */
(function () {
    "use strict";

    var TEXT = {
        en: {
            home: "Home", menu: "More", packTitle: "Open a pack", myCollection: "My collection",
            openAlbum: "View album", album: "Album", collections: "All collections",
            opened: "Pack opened", fresh: "New", duplicate: "Duplicate", inAlbum: "View in album",
            noPacks: "No packs left", shop: "Get packs", free: "Free card", claim: "Claim", ready: "Ready to claim", next: "Next card in",
            hidden: "Hidden card"
        },
        ru: {
            home: "Домой", menu: "Ещё", packTitle: "Откройте набор", myCollection: "Моя коллекция",
            openAlbum: "Посмотреть альбом", album: "Альбом", collections: "Все коллекции",
            opened: "Набор открыт", fresh: "Новая", duplicate: "Дубликат", inAlbum: "Смотреть в альбоме",
            noPacks: "Наборов пока нет", shop: "Получить наборы", free: "Бесплатная карточка", claim: "Забрать", ready: "Можно забрать", next: "До получения",
            hidden: "Закрытая карточка"
        }
    };

    // The Mini App replaces its header on navigation.
    document.addEventListener("click", function (event) {
        var menu = document.querySelector(".sc-menu[open]");
        if (menu && !menu.contains(event.target)) menu.open = false;
    }, true);

    function element(tag, className, content) {
        var item = document.createElement(tag);
        if (className) item.className = className;
        if (Array.isArray(content)) {
            content.forEach(function (child) { if (child) item.append(child); });
        } else if (content !== undefined) {
            item.textContent = content;
        }
        return item;
    }

    function action(text, href, secondary) {
        var item = element(href ? "a" : "button", "sc-action" + (secondary ? " sc-action-secondary" : ""), text);
        if (href) item.href = href;
        else item.type = "button";
        return item;
    }

    function count(locale, value, singular, few, plural) {
        var category = new Intl.PluralRules(locale).select(value);
        return value + " " + (category === "one" ? singular : category === "few" ? few : plural);
    }

    function packCount(locale, value, remaining) {
        if (locale === "ru") {
            var packs = count(locale, value, "набор", "набора", "наборов");
            if (!remaining) return packs + " в запасе";
            return (new Intl.PluralRules(locale).select(value) === "one" ? "Остался " : "Осталось ") + packs;
        }
        return count(locale, value, "pack", "packs", "packs") + (remaining ? " left" : " in reserve");
    }

    function cardCount(locale, owned, total) {
        return locale === "ru" ? owned + " из " + total + " карточек" : owned + " of " + total + " cards";
    }

    function meter(owned, total, label) {
        var progress = element("progress", "sc-progress");
        progress.max = total || 1;
        progress.value = owned;
        progress.setAttribute("aria-label", label);
        return progress;
    }

    function art(card, eager) {
        var image = element("img", "sc-card-art");
        image.src = card.image;
        image.alt = "";
        image.width = 1024;
        image.height = 1536;
        image.decoding = "async";
        if (!eager) image.loading = "lazy";
        return image;
    }

    function back(packed) {
        var face = element("span", "sc-back" + (packed ? " sc-back-packed" : ""), [
            element("span", "sc-back-seal", packed ? "P" : "?")
        ]);
        face.setAttribute("aria-hidden", "true");
        return face;
    }

    function opener(options) {
        var locale = options.locale;
        var words = TEXT[locale];
        var fan = element("div", "sc-pack-fan", [back(true), back(true), back(true)]);
        return element("section", "sc-scene sc-opener", [
            element("div", "sc-opener-copy", [
                element("h1", "sc-title", options.packs ? words.packTitle : words.noPacks),
                element("p", "sc-subtitle", packCount(locale, options.packs, false))
            ]),
            fan,
            options.action,
            options.status
        ]);
    }

    function collectionPreview(locale, profile, albumAction) {
        var words = TEXT[locale];
        var label = cardCount(locale, profile.ownedUnique, profile.totalCards);
        var shelf = element("div", "sc-home-shelf");
        var section = element("section", "sc-home-collection", [
            element("div", "sc-home-copy", [
                element("h2", "sc-display", words.myCollection),
                element("p", "sc-subtitle", label),
                meter(profile.ownedUnique, profile.totalCards, label),
                albumAction
            ]),
            shelf
        ]);
        return { section: section, shelf: shelf };
    }

    function freeCardPanel(locale, free) {
        var words = TEXT[locale];
        var button = action(words.claim);
        var timer = element("span", "sc-free-time");
        timer.setAttribute("role", "timer");
        timer.setAttribute("aria-live", "off");
        var label = element("p", "sc-subtitle");
        var status = element("p", "sc-pack-status");
        status.setAttribute("role", "status");
        var section = element("section", "sc-free-entry", [
            back(false),
            element("div", "sc-free-copy", [element("h2", "sc-display", words.free), label, status]),
            timer
        ]);
        var due = Date.parse(free.nextAvailableAt);
        function tick() {
            var seconds = Math.ceil((due - Date.now()) / 1000);
            if (free.available || seconds <= 0) {
                label.textContent = words.ready;
                timer.replaceWith(button);
                return;
            }
            if (!Number.isFinite(seconds)) return;
            label.textContent = words.next;
            timer.textContent = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
                .map(function (part) { return String(part).padStart(2, "0"); }).join(":");
            window.setTimeout(function () {
                if (section.isConnected) tick();
            }, 1000);
        }
        tick();
        return { section: section, button: button, status: status };
    }

    function collectionCard(locale, card, control) {
        var words = TEXT[locale];
        var owned = card.owned > 0;
        control.classList.add("sc-album-card");
        control.setAttribute("aria-label", owned ? card.name : words.hidden);
        if (!owned) {
            control.append(back(false));
            return control;
        }
        var tile = element("span", "sc-album-art", [art(card)]);
        if (card.owned > 1) tile.append(element("span", "sc-copies", "×" + card.owned));
        control.append(tile, element("span", "sc-album-name", card.name));
        return control;
    }

    function ownedFirst(cards) {
        return cards.filter(function (item) { return item.owned > 0; })
            .concat(cards.filter(function (item) { return item.owned <= 0; }));
    }

    function album(locale, overview, collection, allCollections, grid, extra) {
        var words = TEXT[locale];
        var label = collection.owned + " " + (locale === "ru" ? "из" : "of") + " " + collection.total;
        return element("section", "sc-album", [
            element("div", "sc-album-head", [
                element("div", "", [
                    element("h1", "sc-title", words.album),
                    element("p", "sc-subtitle", cardCount(locale, overview.ownedUnique, overview.totalCards))
                ]),
                allCollections
            ]),
            element("div", "sc-collection-head", [
                element("h2", "sc-display", collection.name),
                element("span", "sc-collection-count", label),
                meter(collection.owned, collection.total, collection.name + " · " + label)
            ]),
            grid,
            extra
        ]);
    }

    function reveal(locale, result, albumAction, againAction, completed) {
        var words = TEXT[locale];
        var newIds = new Set(result.newCardIds || []);
        var newCount = 0;
        var cards = result.cards.map(function (card) {
            var fresh = newIds.delete(card.id);
            if (fresh) newCount++;
            return element("li", "sc-reveal-card", [
                art(card, true),
                element("span", "sc-reveal-name", card.name),
                element("span", fresh ? "sc-reveal-new" : "sc-subtitle", fresh ? words.fresh : words.duplicate)
            ]);
        });
        var duplicates = cards.length - newCount;
        var summary = locale === "ru"
            ? count(locale, newCount, "новая карточка", "новые карточки", "новых карточек") + " · " +
                count(locale, duplicates, "дубликат", "дубликата", "дубликатов")
            : count(locale, newCount, "new card", "new cards", "new cards") + " · " +
                count(locale, duplicates, "duplicate", "duplicates", "duplicates");
        var progress = (result.progress || []).map(function (item) {
            var card = result.cards.find(function (opened) { return opened.collectionId === item.collectionId; });
            if (!card) return null;
            var label = card.collectionName + " · " + item.owned + " " + (locale === "ru" ? "из" : "of") + " " + item.total;
            return element("div", "sc-reveal-progress", [
                element("p", "", label), meter(item.owned, item.total, label)
            ]);
        }).filter(Boolean);
        var list = element("ul", "sc-reveal-cards" + (cards.length === 3 ? " sc-reveal-three" : ""), cards);
        var remaining = element("p", "sc-reveal-balance sc-subtitle", packCount(locale, result.remainingPacks, true));
        if (againAction) remaining.append(" · ", againAction);
        return element("section", "sc-reveal", [
            element("h1", "sc-title", words.opened),
            element("p", "sc-subtitle sc-reveal-summary", summary),
            element("div", "sc-scene sc-reveal-stage", [list]),
            element("div", "sc-reveal-details", [
                element("div", "sc-reveal-progress-list", progress),
                albumAction,
                remaining
            ]),
            completed
        ]);
    }

    window.PurrrfolioShowcase = {
        words: function (locale) { return TEXT[locale]; },
        element: element, action: action, art: art, back: back,
        opener: opener, collectionPreview: collectionPreview, freeCardPanel: freeCardPanel,
        collectionCard: collectionCard, ownedFirst: ownedFirst, album: album, reveal: reveal
    };
})();
