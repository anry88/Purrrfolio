/*
 * Purrrfolio Mini App.
 *
 * Vanilla JS, no build step. Every mutation goes through /api/miniapp with the
 * Telegram initData header; the server re-validates it and resolves the player.
 * The client never sends a player id. Each mutation carries a stable operation id
 * that is reused when a request is retried after a network failure.
 */
(function () {
    'use strict';

    var TG = window.Telegram && window.Telegram.WebApp;
    var showcase = window.PurrrfolioShowcase;
    var appEl = document.getElementById('app');
    var toastEl = document.getElementById('toast');
    var modalEl = document.getElementById('modal');

    var state = {
        profile: null,
        config: null,
        locale: 'en',
        chatId: null,
        marketTab: 'browse',
        marketPage: 0,
        xpPage: 0,
        rankPage: 0,
        reveal: null,
        freeReveal: null,
        packBusy: false,
        albumFocus: null,
        operations: {}
    };

    // ---- copy ----

    var STR = {
        loading: ['Загрузка…', 'Loading…'],
        back: ['Назад', 'Back'],
        refresh: ['Обновить', 'Refresh'],
        retry: ['Повторить', 'Retry'],
        close: ['Закрыть', 'Close'],
        cancel: ['Отмена', 'Cancel'],
        confirm: ['Подтвердить', 'Confirm'],
        home: ['Дом', 'Home'],
        album: ['Альбом', 'Album'],
        packs: ['Наборы', 'Packs'],
        points: ['Очки', 'Points'],
        openPack: ['Открыть набор', 'Open pack'],
        openAnother: ['Открыть ещё набор', 'Open another pack'],
        freeCard: ['Бесплатная карточка', 'Free card'],
        craft: ['Крафт', 'Craft'],
        trade: ['Обмен', 'Trade'],
        market: ['Биржа', 'Market'],
        shop: ['Магазин', 'Shop'],
        settings: ['Ещё', 'More'],
        rank: ['Рейтинг', 'Ranking'],
        raffle: ['Розыгрыш', 'Raffle'],
        help: ['Справка', 'Help'],
        support: ['Поддержка', 'Support'],
        admin: ['Админ', 'Admin'],
        xp: ['XP и история', 'XP & history'],
        noPacks: ['Нет наборов', 'No packs'],
        noPacksHint: ['Купите набор или соберите набор из дубликатов.', 'Buy a bundle or craft a pack from duplicates.'],
        open: ['Открыть', 'Open'],
        next: ['Дальше', 'Next'],
        done: ['Готово', 'Done'],
        newCard: ['Новая', 'New'],
        collectionComplete: ['Коллекция собрана', 'Collection completed'],
        collection: ['Коллекция', 'Collection'],
        collections: ['Коллекции', 'Collections'],
        copies: ['копий', 'copies'],
        xpEach: ['XP за копию', 'XP per copy'],
        share: ['Поделиться', 'Share'],
        toCraft: ['Разобрать', 'Melt'],
        toTrade: ['В обмен', 'To trade'],
        toMarket: ['На биржу', 'To market'],
        emptyAlbum: ['Альбом пуст', 'Your album is empty'],
        emptyAlbumHint: ['Откройте первый набор, чтобы начать коллекцию.', 'Open your first pack to start collecting.'],
        missing: ['Не найдена', 'Not found'],
        available: ['Доступна', 'Available'],
        in: ['через', 'in'],
        claimed: ['Получена', 'Claimed'],
        claim: ['Получить', 'Claim'],
        craftTitle: ['Дубликаты для крафта', 'Duplicates to craft'],
        craftHint: ['Каждые {0} очков дают набор. Последняя копия не разбирается.', 'Every {0} points build a pack. The last copy is never melted.'],
        noDuplicates: ['Нет дубликатов', 'No duplicates'],
        melted: ['Разобрано', 'Melted'],
        packsBuilt: ['Собрано наборов', 'Packs built'],
        tradePool: ['В общем пуле', 'In the shared pool'],
        tradeHint: ['Дубликат уходит в общий пул и меняется на карточку другого игрока.', 'A duplicate enters the shared pool and swaps with another player.'],
        returnCard: ['Вернуть', 'Return'],
        waiting: ['Ожидает', 'Waiting'],
        matched: ['Обмен состоялся', 'Trade matched'],
        received: ['Получено', 'Received'],
        browse: ['Чужие лоты', 'Browse'],
        mine: ['Мои лоты', 'My listings'],
        offers: ['Предложения', 'Offers'],
        listCard: ['Выставить', 'List'],
        offer: ['Предложить', 'Offer'],
        accept: ['Принять', 'Accept'],
        reject: ['Отклонить', 'Reject'],
        noListings: ['Лотов нет', 'No listings'],
        noOffers: ['Предложений нет', 'No offers'],
        page: ['Стр.', 'Page'],
        bundles: ['Наборы карточек', 'Pack bundles'],
        buy: ['Купить', 'Buy'],
        stars: ['Stars', 'Stars'],
        paid: ['Оплачено', 'Paid'],
        paymentCancelled: ['Оплата отменена', 'Payment cancelled'],
        paymentFailed: ['Оплата не прошла', 'Payment failed'],
        paymentPending: ['Платёж обрабатывается', 'Payment pending'],
        payments: ['Покупки', 'Purchases'],
        requestRefund: ['Запросить возврат', 'Request refund'],
        refundReason: ['Причина возврата', 'Refund reason'],
        noPayments: ['Покупок пока нет', 'No purchases yet'],
        requestStatus: ['Статус заявки', 'Request status'],
        supportAsks: ['Поддержка спрашивает', 'Support asks'],
        supportDecision: ['Решение поддержки', 'Support decision'],
        answer: ['Ответить', 'Answer'],
        answerPrompt: ['Ответ администратору', 'Answer the administrator'],
        adminOnly: ['Раздел доступен только администратору.', 'This section is for the administrator.'],
        adminQueue: ['Заявки на возврат', 'Refund requests'],
        ask: ['Уточнить', 'Ask'],
        language: ['Язык', 'Language'],
        notifications: ['Напоминания', 'Reminders'],
        on: ['Включены', 'On'],
        off: ['Выключены', 'Off'],
        pause10: ['Пауза 10 ч', 'Pause 10h'],
        pause1d: ['Пауза 1 день', 'Pause 1 day'],
        pause3d: ['Пауза 3 дня', 'Pause 3 days'],
        history: ['История получений', 'Acquisition history'],
        noHistory: ['История пуста', 'No history yet'],
        groupOnly: ['Рейтинг доступен при запуске из группы.', 'Ranking is available when opened from a group.'],
        raffleNone: ['Розыгрышей ещё не было.', 'No raffles yet.'],
        winners: ['Победители', 'Winners'],
        members: ['Участников', 'Members'],
        you: ['вы', 'you'],
        networkError: ['Нет связи. Проверьте соединение.', 'No connection. Check your network.'],
        expiredTitle: ['Сессия истекла', 'Session expired'],
        signInFailed: ['Не удалось войти', 'Couldn’t sign in'],
        relaunchText: ['Закройте это окно и снова запустите игру из чата с ботом.', 'Close this window and start the game again from the bot chat.'],
        outsideTitle: ['Откройте в Telegram', 'Open in Telegram'],
        outsideText: ['Purrrfolio работает внутри Telegram: откройте бота и нажмите кнопку приложения.', 'Purrrfolio runs inside Telegram: open the bot and tap the app button.'],
        openBot: ['Открыть бота', 'Open the bot'],
        saved: ['Сохранено', 'Saved'],
        shareReady: ['Ссылка готова', 'Link ready'],
        notOwned: ['Карточка не в альбоме', 'Card is not in your album'],
        lockedCard: ['Закрытая карточка', 'Hidden card'],
        helpText: [
            'Открывайте наборы, собирайте коллекции и обменивайте дубликаты. XP растёт за каждую полученную карточку: обычная 1, необычная 2, редкая 3, эпическая 5, мифическая 8, легендарная 12. Передачи и возвраты XP не дают.',
            'Open packs, complete collections and trade duplicates. XP grows with every card you draw: Common 1, Uncommon 2, Rare 3, Epic 5, Mythic 8, Legendary 12. Transfers and returns award no XP.'
        ],
        helpRules: [
            'Дубликат можно разобрать (каждые 15 очков — набор), отдать в случайный обмен или выставить на биржу. Последняя копия остаётся в альбоме. Карточки из Special-коллекций остаются в альбоме после конца сезона.',
            'A duplicate can be melted (15 points build a pack), offered to a random trade or listed on the market. Your last copy always stays in the album. Special cards stay after their season ends.'
        ]
    };

    function t(key) {
        var row = STR[key];
        if (!row) return key;
        return state.locale === 'ru' ? row[0] : row[1];
    }

    // ---- helpers ----

    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function pct(part, total) {
        if (!total) return 0;
        return Math.max(0, Math.min(100, Math.round((part / total) * 100)));
    }

    function fmtDate(iso) {
        if (!iso) return '';
        try {
            return new Date(iso).toLocaleString(state.locale === 'ru' ? 'ru-RU' : 'en-GB', {
                day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
            });
        } catch (e) {
            return '';
        }
    }

    // One operation id per action and target. The id survives a network error so a
    // retry returns the stored result; a different card or listing gets a new id.
    function opId(kind, target) {
        var key = kind + ':' + (target == null ? '' : target);
        if (!state.operations[key]) {
            state.operations[key] = (window.crypto && crypto.randomUUID)
                ? crypto.randomUUID()
                : kind + '-' + Date.now() + '-' + Math.random().toString(16).slice(2);
        }
        return state.operations[key];
    }

    // The group chat id is only a launch hint; the server re-checks membership before
    // allowing Friends-only cards into the draw.
    function groupBody(operationId) {
        var body = { operationId: operationId };
        if (state.chatId) body.chatId = Number(state.chatId);
        return body;
    }

    function clearOp(kind, target) {
        delete state.operations[kind + ':' + (target == null ? '' : target)];
    }

    var toastTimer = null;
    function toast(message) {
        if (!message) return;
        toastEl.textContent = message;
        toastEl.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.hidden = true; }, 3200);
    }

    function ApiError(status, message) {
        this.status = status;
        this.message = message || '';
    }

    function api(path, options) {
        options = options || {};
        var headers = { 'Content-Type': 'application/json' };
        if (TG && TG.initData) headers['X-Telegram-Init-Data'] = TG.initData;
        return fetch('/api/miniapp' + path, {
            method: options.method || 'GET',
            headers: headers,
            body: options.body === undefined ? undefined : JSON.stringify(options.body)
        }).then(function (res) {
            if (!res.ok) {
                return res.text().then(function (text) {
                    var message = '';
                    try { message = (JSON.parse(text) || {}).message || ''; } catch (e) { message = ''; }
                    if (res.status === 401) renderAuthError(message === 'init data expired');
                    throw new ApiError(res.status, message);
                });
            }
            if (res.status === 204) return null;
            return res.json();
        }, function () {
            throw new ApiError(0, 'network');
        });
    }

    function fail(error) {
        if (!error || error.status === 401) return;
        if (error.status === 0) toast(t('networkError'));
        else toast(error.message || t('networkError'));
    }

    function busy(button, work) {
        if (!button) return work();
        button.disabled = true;
        var result;
        try {
            result = work();
        } catch (e) {
            button.disabled = false;
            throw e;
        }
        if (result && typeof result.then === 'function') {
            return result.then(function (value) {
                button.disabled = false;
                return value;
            }, function (error) {
                button.disabled = false;
                throw error;
            });
        }
        button.disabled = false;
        return result;
    }

    // ---- modal ----

    var modalResolve = null;

    function openModal(title, text, options) {
        options = options || {};
        return new Promise(function (resolve) {
            modalResolve = resolve;
            document.getElementById('modal-title').textContent = title;
            var textEl = document.getElementById('modal-text');
            if (options.select) {
                textEl.innerHTML = '<select id="modal-input" style="width:100%;border-radius:12px;border:1px solid var(--line);' +
                    'background:var(--bg-2);color:var(--ink);padding:12px;font:inherit">' +
                    options.select.map(function (item) {
                        return '<option value="' + esc(item.value) + '">' + esc(item.label) + '</option>';
                    }).join('') + '</select>';
            } else if (options.input) {
                textEl.innerHTML = '<textarea id="modal-input" rows="3" style="width:100%;border-radius:12px;border:1px solid var(--line);' +
                    'background:var(--bg-2);color:var(--ink);padding:10px;font:inherit" placeholder="' +
                    esc(options.placeholder || '') + '"></textarea>';
            } else {
                textEl.textContent = text || '';
            }
            document.getElementById('modal-cancel').textContent = t('cancel');
            document.getElementById('modal-ok').textContent = options.okText || t('confirm');
            document.getElementById('modal-cancel').hidden = !!options.alertOnly;
            modalEl.hidden = false;
            var input = document.getElementById('modal-input');
            if (input) input.focus();
        });
    }

    function closeModal(value) {
        modalEl.hidden = true;
        if (modalResolve) {
            var resolve = modalResolve;
            modalResolve = null;
            resolve(value);
        }
    }

    document.getElementById('modal-cancel').addEventListener('click', function () { closeModal(null); });
    document.getElementById('modal-ok').addEventListener('click', function () {
        var input = document.getElementById('modal-input');
        closeModal(input ? input.value : true);
    });
    modalEl.addEventListener('click', function (event) {
        if (event.target === modalEl) closeModal(null);
    });

    // ---- routing ----

    function currentScreen() {
        var params = new URLSearchParams(window.location.search);
        return { name: params.get('s') || 'home', id: params.get('id') };
    }

    function nav(screen, id) {
        var params = new URLSearchParams(window.location.search);
        params.set('s', screen);
        if (id) params.set('id', id); else params.delete('id');
        var url = window.location.pathname + '?' + params.toString();
        window.history.pushState({ screen: screen }, '', url);
        route();
        window.scrollTo(0, 0);
    }

    function goBack() {
        if (window.history.length > 1) window.history.back();
        else nav('home');
    }

    function syncBackButton(screen) {
        if (!TG || !TG.BackButton) return;
        if (screen === 'home') TG.BackButton.hide();
        else TG.BackButton.show();
    }

    // A wrapped card title and the mobile dock both change the space left for the artwork.
    function sizeCard() {
        var view = document.getElementById('view');
        if (!view) return;
        var top = view.getBoundingClientRect().top + window.scrollY;
        var dock = appEl.querySelector('.sc-dock');
        view.style.setProperty('--card-insets', Math.ceil(top + (dock ? dock.offsetHeight : 0) + 12) + 'px');
    }

    var cardObserver = window.ResizeObserver && new ResizeObserver(sizeCard);

    function renderShell(title, subtitle, options) {
        options = options || {};
        var screen = currentScreen().name;
        if (cardObserver) cardObserver.disconnect();
        var core = ["home", "pack", "album", "collection"].includes(screen);
        appEl.innerHTML =
            '<header class="sc-header">' +
            '<button type="button" class="sc-brand" data-nav="home">Purrrfolio</button>' +
            navHtml('sc-nav') + menuHtml() + '</header>' +
            '<main class="sc-main" data-screen="' + esc(screen) + '">' +
            (core ? '' : '<div class="header sc-section-header">' +
                (options.back === false ? '' :
                    '<button class="icon-btn" type="button" data-action="back" aria-label="' + esc(t('back')) + '">←</button>') +
                '<h1>' + esc(title) + (subtitle ? '<span class="sub">' + esc(subtitle) + '</span>' : '') + '</h1>' +
                '<button class="icon-btn" type="button" data-action="refresh" aria-label="' + esc(t('refresh')) + '">⟳</button></div>') +
            '<div class="main" id="view" tabindex="-1"><div class="empty">' + esc(t('loading')) + '</div></div></main>' +
            navHtml('sc-nav sc-dock');
        if (screen === 'card' || screen === 'freecard') {
            sizeCard();
            if (cardObserver) {
                appEl.querySelectorAll('.sc-header, .sc-section-header, .sc-dock').forEach(function (el) {
                    cardObserver.observe(el);
                });
            }
        }
        return document.getElementById('view');
    }

    function navHtml(classes) {
        var screen = currentScreen().name;
        var words = showcase.words(state.locale);
        return '<nav class="' + classes + '" aria-label="' + esc(words.home + ' · ' + words.album) + '">' +
            [['home', words.home], ['album', words.album]].map(function (item) {
                var active = screen === item[0] || (item[0] === 'album' && ['collection', 'card'].includes(screen));
                return '<button type="button" data-nav="' + item[0] + '" class="sc-action sc-action-secondary' +
                    (active ? ' sc-current" aria-current="page' : '') + '">' + esc(item[1]) + '</button>';
            }).join('') + '</nav>';
    }

    function menuHtml() {
        var words = showcase.words(state.locale);
        var items = [
            ['pack', t('packs')], ['freecard', t('freeCard')], ['craft', t('craft')], ['trade', t('trade')],
            ['market', t('market')], ['shop', t('shop')], ['support', t('support')], ['xp', 'XP'],
            ['settings', t('settings')], ['help', t('help')]
        ];
        if (state.chatId) items.push(['rank', t('rank')], ['raffle', t('raffle')]);
        return '<details class="sc-menu"><summary aria-label="' + esc(words.menu) + '">⋯</summary>' +
            '<div class="sc-menu-panel sc-menu-links">' + items.map(function (item) {
                return '<button type="button" data-nav="' + item[0] + '" class="sc-action sc-action-secondary">' +
                    esc(item[1]) + '</button>';
            }).join('') +
            '<button type="button" data-action="refresh" class="sc-action sc-action-secondary">' +
            esc(t('refresh')) + '</button></div></details>';
    }

    function route() {
        var screen = currentScreen();
        document.documentElement.lang = state.locale;
        syncBackButton(screen.name);
        var handler = SCREENS[screen.name] || SCREENS.home;
        Promise.resolve()
            .then(function () { return handler(screen.id); })
            .catch(function (error) {
                if (!error || error.status === 401) return;
                fail(error);
                var view = document.getElementById('view');
                if (view) {
                    view.innerHTML = emptyState(t('networkError'), '', '<button class="btn primary" type="button" data-action="refresh">' + esc(t('retry')) + '</button>');
                }
            });
    }

    // ---- shared render pieces ----

    function screenAction(text, screen, secondary, id) {
        var button = showcase.action(text, null, secondary);
        button.dataset.nav = screen;
        if (id) button.dataset.id = id;
        return button;
    }

    function cardTile(card) {
        var button = showcase.element('button');
        button.type = 'button';
        button.dataset.action = 'card';
        button.dataset.id = card.id;
        return showcase.collectionCard(state.locale, card, button);
    }

    function emptyState(title, hint, action) {
        return '<div class="empty"><b>' + esc(title) + '</b>' + esc(hint || '') +
            (action ? '<div style="margin-top:12px">' + action + '</div>' : '') + '</div>';
    }

    function progressRow(label, owned, total) {
        return '<div class="collection-item" style="cursor:default">' +
            '<div class="grow"><div class="row between"><span class="name">' + esc(label) + '</span>' +
            '<span class="small muted">' + owned + '/' + total + '</span></div>' +
            '<div class="progress"><i style="width:' + pct(owned, total) + '%"></i></div></div></div>';
    }

    function pager(page, totalPages, action) {
        if (totalPages <= 1) return '';
        return '<div class="pager">' +
            '<button class="btn small" type="button" data-action="' + action + '" data-page="' + (page - 1) + '"' +
            (page <= 0 ? ' disabled' : '') + '>◀</button>' +
            '<span>' + (page + 1) + ' / ' + totalPages + '</span>' +
            '<button class="btn small" type="button" data-action="' + action + '" data-page="' + (page + 1) + '"' +
            (page + 1 >= totalPages ? ' disabled' : '') + '>▶</button></div>';
    }

    // ---- screens ----

    var SCREENS = {};

    function fillShelf(shelf, profile) {
        if (!profile.ownedUnique) return;
        api('/catalog').then(function (catalog) {
            var featured = catalog.collections.find(function (item) { return item.id === state.albumFocus && item.owned > 0; })
                || catalog.collections.find(function (item) { return item.owned > 0; });
            return featured && shelf.isConnected ? api('/collections/' + encodeURIComponent(featured.id)) : null;
        }).then(function (collection) {
            if (!collection || !shelf.isConnected) return;
            collection.cards.filter(function (item) { return item.owned > 0; }).slice(-2).forEach(function (item) {
                shelf.appendChild(showcase.art(item, true));
            });
        }).catch(function () { /* The album remains available if its preview cannot load. */ });
    }

    SCREENS.home = function () {
        var view = renderShell('Purrrfolio', null, { back: false });
        return api('/me').then(function (profile) {
            if (!view.isConnected) return;
            state.profile = profile;
            var words = showcase.words(state.locale);
            var overview = showcase.collectionPreview(state.locale, profile, screenAction(words.openAlbum, 'album', true));
            var free = showcase.freeCardPanel(state.locale, profile.freeCard);
            free.button.dataset.action = 'claim-free';
            view.replaceChildren(packOpener(profile), free.section, overview.section);
            fillShelf(overview.shelf, profile);
        });
    };

    function drawAlbum(view, catalog, collection) {
        if (!view.isConnected) return;
        if (!collection) {
            view.innerHTML = emptyState(t('emptyAlbum'), t('emptyAlbumHint'));
            return;
        }
        state.albumFocus = collection.id;
        var words = showcase.words(state.locale);
        var grid = showcase.element('div', 'sc-album-grid', showcase.ownedFirst(collection.cards).map(cardTile));
        view.replaceChildren(showcase.album(state.locale, catalog, collection,
            screenAction(words.collections, 'album', true, 'all'), grid));
    }

    SCREENS.album = function (id) {
        var view = renderShell(t('album'));
        return api('/catalog').then(function (catalog) {
            if (!view.isConnected) return;
            if (id !== 'all') {
                var featured = catalog.collections.find(function (item) { return item.id === state.albumFocus; }) || catalog.collections[0];
                return featured ? api('/collections/' + encodeURIComponent(featured.id)).then(function (collection) {
                    drawAlbum(view, catalog, collection);
                }) : drawAlbum(view, catalog, null);
            }
            var words = showcase.words(state.locale);
            view.innerHTML = '<h1 class="sc-title">' + esc(words.collections) + '</h1>' +
                '<div class="collections">' + catalog.collections.map(function (item) {
                    return '<button type="button" class="collection-item" data-nav="collection" data-id="' + esc(item.id) + '">' +
                        '<div class="grow"><div class="row between"><span class="name">' + esc(item.name) + '</span>' +
                        '<span class="small muted">' + item.owned + '/' + item.total + '</span></div>' +
                        '<div class="progress" aria-hidden="true"><i style="width:' + pct(item.owned, item.total) + '%"></i></div>' +
                        '<div class="row wrap">' + (item.special ? '<span class="badge special">Special</span>' : '') +
                        (item.completed ? '<span class="badge done">100%</span>' : '') + '</div></div></button>';
                }).join('') + '</div>';
        });
    };

    SCREENS.collection = function (id) {
        var view = renderShell(t('collection'));
        if (!id) return nav('album');
        return Promise.all([api('/catalog'), api('/collections/' + encodeURIComponent(id))]).then(function (responses) {
            drawAlbum(view, responses[0], responses[1]);
        });
    };

    SCREENS.card = function (id) {
        var view = renderShell(t('album'));
        return api('/cards/' + encodeURIComponent(id)).then(function (card) {
            var header = document.querySelector('.header h1');
            var owned = (card.owned || 0) > 0;
            if (!owned) {
                if (header) header.textContent = t('lockedCard');
                view.replaceChildren(showcase.element('div', 'card-hero', [showcase.back(false)]));
                return;
            }
            if (header) header.textContent = card.name;
            var xpMap = { COMMON: 1, UNCOMMON: 2, RARE: 3, EPIC: 5, MYTHIC: 8, LEGENDARY: 12 };
            view.innerHTML =
                '<div class="card-hero">' +
                '<img src="' + esc(card.image) + '" alt="' + esc(card.name) + '" width="1024" height="1536">' +
                '<div class="center"><div class="strong" style="font-size:1.15rem">' + esc(card.name) + '</div>' +
                '<div class="small muted">' + esc(card.collectionName) + '</div>' +
                '<div class="rarity r-' + esc(String(card.rarity).toLowerCase()) + '">' +
                esc(card.rarityEmoji || '') + ' ' + esc(card.rarityLabel) + '</div>' +
                (card.special ? '<span class="badge special">Special</span> ' : '') +
                (card.limited ? '<span class="badge">Limited</span>' : '') +
                '</div></div>' +
                '<section class="panel"><div class="row between"><span>' + esc(t('copies')) + '</span>' +
                '<span class="strong">' + (card.owned || 0) + '</span></div>' +
                '<div class="row between"><span>' + esc(t('xpEach')) + '</span>' +
                '<span class="strong">' + (xpMap[card.rarity] || 0) + '</span></div>' +
                '</section>' +
                '<div class="actions">' +
                '<button class="btn" type="button" data-action="share" data-id="' + esc(card.id) + '">📤 ' + esc(t('share')) + '</button>' +
                (card.owned > 1 ? '<button class="btn" type="button" data-action="quick-craft" data-id="' + esc(card.id) + '">✨ ' + esc(t('toCraft')) + '</button>' : '') +
                (card.owned > 1 ? '<button class="btn" type="button" data-action="quick-trade" data-id="' + esc(card.id) + '">🔁 ' + esc(t('toTrade')) + '</button>' : '') +
                (card.owned > 1 ? '<button class="btn" type="button" data-action="quick-market" data-id="' + esc(card.id) + '">🛒 ' + esc(t('toMarket')) + '</button>' : '') +
                '</div>';
        });
    };

    function packOpener(profile) {
        var words = showcase.words(state.locale);
        var trigger = profile.packs > 0 ? showcase.action(t('openPack')) : screenAction(words.shop, 'shop');
        if (profile.packs > 0) trigger.dataset.action = 'open-pack';
        return showcase.opener({ locale: state.locale, packs: profile.packs, action: trigger });
    }

    SCREENS.pack = function () {
        var view = renderShell(t('packs'));
        if (state.reveal) {
            renderReveal(view);
            return;
        }
        return api('/me').then(function (profile) {
            if (!view.isConnected) return;
            state.profile = profile;
            view.replaceChildren(packOpener(profile));
        });
    };

    function renderReveal(view) {
        var result = state.reveal;
        var words = showcase.words(state.locale);
        var again = null;
        if (result.remainingPacks > 0) {
            again = showcase.element('button', 'sc-inline', t('openAnother'));
            again.type = 'button';
            again.dataset.action = 'pack-again';
        }
        var completed = (result.completedCollections || []).map(function (collection) {
            return showcase.element('p', 'panel', t('collectionComplete') + ' · ' + collection.name);
        });
        view.replaceChildren(showcase.reveal(state.locale, result, screenAction(words.inAlbum, 'album'), again,
            showcase.element('div', '', completed)));
        view.focus({ preventScroll: true });
    }

    SCREENS.freecard = function () {
        var view = renderShell(t('freeCard'));
        if (state.freeReveal) {
            var acquired = state.freeReveal;
            state.freeReveal = null;
            var words = showcase.words(state.locale);
            view.replaceChildren(showcase.element('div', 'card-hero', [
                showcase.art(acquired.card, true),
                showcase.element('p', 'strong', acquired.card.name),
                showcase.element('p', 'muted', acquired.isNew ? words.fresh : words.duplicate),
                screenAction(words.inAlbum, 'album')
            ]));
            return;
        }
        return api('/me').then(function (profile) {
            state.profile = profile;
            var free = profile.freeCard || { available: false };
            if (free.available) {
                view.innerHTML =
                    '<section class="panel center"><div style="font-size:3rem" aria-hidden="true">🎴</div>' +
                    '<div class="strong" style="font-size:1.2rem">' + esc(t('available')) + '</div>' +
                    '<p class="small muted">' + esc(t('freeCard')) + '</p>' +
                    '<button class="btn primary block" type="button" data-action="claim-free">' +
                    esc(t('claim')) + '</button></section>';
                return;
            }
            var next = free.nextAvailableAt ? fmtDate(free.nextAvailableAt) : '';
            view.innerHTML = emptyState(t('claimed'), next ? t('in') + ' ' + next : '',
                '<button class="btn" type="button" data-nav="home">' + esc(t('home')) + '</button>');
        });
    };

    SCREENS.craft = function () {
        var view = renderShell(t('craft'));
        return api('/craft').then(function (craft) {
            var header = document.querySelector('.header h1');
            if (header) header.textContent = t('craft');
            view.innerHTML =
                '<section class="panel"><div class="row between"><span>' + esc(t('points')) + '</span>' +
                '<span class="strong">' + craft.craftPoints + ' / ' + craft.pointsPerPack + '</span></div>' +
                '<div class="progress" style="margin-top:8px"><i style="width:' +
                pct(craft.craftPoints % craft.pointsPerPack, craft.pointsPerPack) + '%"></i></div>' +
                '<div class="small muted" style="margin-top:8px">' + esc(t('craftHint').replace('{0}', craft.pointsPerPack)) + '</div>' +
                '</section>' +
                (craft.duplicates.length === 0
                    ? emptyState(t('noDuplicates'), '', '')
                    : '<div class="list">' + craft.duplicates.map(function (item) {
                        return '<div class="list-item">' +
                            '<img src="' + esc(item.card.image) + '" alt="" loading="lazy">' +
                            '<div class="grow"><span class="title">' + esc(item.card.name) + '</span>' +
                            '<span class="small muted">×' + item.quantity + ' · +' + item.points + ' ' + esc(t('points')) + '</span></div>' +
                            '<button class="btn small primary" type="button" data-action="craft" data-id="' +
                            esc(item.card.id) + '">' + esc(t('toCraft')) + '</button></div>';
                    }).join('') + '</div>');
        });
    };

    SCREENS.trade = function () {
        var view = renderShell(t('trade'));
        return api('/trade').then(function (trade) {
            view.innerHTML =
                '<section class="panel"><div class="small muted">' + esc(t('tradeHint')) + '</div></section>' +
                '<div class="section"><h2>' + esc(t('craftTitle')) + '</h2>' +
                (trade.duplicates.length === 0
                    ? emptyState(t('noDuplicates'), '', '')
                    : '<div class="list">' + trade.duplicates.map(function (item) {
                        return '<div class="list-item">' +
                            '<img src="' + esc(item.card.image) + '" alt="" loading="lazy">' +
                            '<div class="grow"><span class="title">' + esc(item.card.name) + '</span>' +
                            '<span class="small muted">×' + item.quantity + '</span></div>' +
                            '<button class="btn small primary" type="button" data-action="trade-offer" data-id="' +
                            esc(item.card.id) + '">' + esc(t('toTrade')) + '</button></div>';
                    }).join('') + '</div>') + '</div>' +
                '<div class="section"><h2>' + esc(t('tradePool')) + '</h2>' +
                (trade.waiting.length === 0
                    ? emptyState(t('noOffers'), '', '')
                    : '<div class="list">' + trade.waiting.map(function (item) {
                        return '<div class="list-item">' +
                            '<img src="' + esc(item.card.image) + '" alt="" loading="lazy">' +
                            '<div class="grow"><span class="title">' + esc(item.card.name) + '</span>' +
                            '<span class="small muted">' + esc(t('waiting')) + ' · ' + fmtDate(item.createdAt) + '</span></div>' +
                            '<button class="btn small" type="button" data-action="trade-return" data-id="' +
                            item.tradeId + '">' + esc(t('returnCard')) + '</button></div>';
                    }).join('') + '</div>') + '</div>';
        });
    };

    SCREENS.market = function () {
        var view = renderShell(t('market'));
        return api('/market?page=' + state.marketPage).then(function (market) {
            var tab = state.marketTab;
            var body = '';

            if (tab === 'browse') {
                body = market.browse.items.length === 0
                    ? emptyState(t('noListings'), '', '')
                    : '<div class="list">' + market.browse.items.map(function (item) {
                        return '<div class="list-item">' +
                            '<img src="' + esc(item.card.image) + '" alt="" loading="lazy">' +
                            '<div class="grow"><span class="title">' + esc(item.card.name) + '</span>' +
                            '<span class="small muted">' + esc(item.card.rarityLabel) + ' · ' + fmtDate(item.createdAt) + '</span></div>' +
                            (market.myListings.length > 0
                                ? '<button class="btn small" type="button" data-action="market-offer" data-id="' +
                                esc(item.id) + '">' + esc(t('offer')) + '</button>'
                                : '') +
                            '</div>';
                    }).join('') + '</div>' + pager(market.browse.page, market.browse.totalPages, 'market-page');
            } else if (tab === 'mine') {
                body = market.myListings.length === 0
                    ? emptyState(t('noListings'), '', '')
                    : '<div class="list">' + market.myListings.map(function (item) {
                        return '<div class="list-item">' +
                            '<img src="' + esc(item.card.image) + '" alt="" loading="lazy">' +
                            '<div class="grow"><span class="title">' + esc(item.card.name) + '</span>' +
                            '<span class="small muted">' + fmtDate(item.createdAt) + '</span></div>' +
                            '<button class="btn small" type="button" data-action="market-return" data-id="' +
                            esc(item.id) + '">' + esc(t('returnCard')) + '</button></div>';
                    }).join('') + '</div>';
            } else {
                var offers = market.incomingOffers.concat(market.outgoingOffers);
                body = offers.length === 0
                    ? emptyState(t('noOffers'), '', '')
                    : '<div class="list">' + offers.map(function (offer) {
                        return '<div class="list-item">' +
                            '<img src="' + esc(offer.offeredCard.image) + '" alt="" loading="lazy">' +
                            '<div class="grow"><span class="title">' + esc(offer.offeredCard.name) + ' ⇄ ' +
                            esc(offer.targetCard.name) + '</span>' +
                            '<span class="small muted">' + esc(offer.status) + ' · ' + fmtDate(offer.createdAt) + '</span></div>' +
                            (offer.canRespond
                                ? '<div class="row"><button class="btn small primary" type="button" data-action="offer-accept" data-id="' +
                                esc(offer.id) + '">✔</button><button class="btn small danger" type="button" data-action="offer-reject" data-id="' +
                                esc(offer.id) + '">✖</button></div>'
                                : '') +
                            '</div>';
                    }).join('') + '</div>';
            }

            var tabs = [['browse', t('browse')], ['mine', t('mine')], ['offers', t('offers')]];
            view.innerHTML =
                '<div class="tabs">' + tabs.map(function (item) {
                    return '<button type="button" class="tab' + (tab === item[0] ? ' active' : '') +
                        '" data-action="market-tab" data-id="' + item[0] + '">' + esc(item[1]) + '</button>';
                }).join('') + '</div>' + body +
                (market.duplicates.length > 0 && tab === 'mine'
                    ? '<div class="section"><h2>' + esc(t('craftTitle')) + '</h2><div class="list">' +
                    market.duplicates.map(function (item) {
                        return '<div class="list-item">' +
                            '<img src="' + esc(item.card.image) + '" alt="" loading="lazy">' +
                            '<div class="grow"><span class="title">' + esc(item.card.name) + '</span>' +
                            '<span class="small muted">×' + item.quantity + '</span></div>' +
                            '<button class="btn small primary" type="button" data-action="market-list" data-id="' +
                            esc(item.card.id) + '">' + esc(t('listCard')) + '</button></div>';
                    }).join('') + '</div></div>'
                    : '');
        });
    };

    SCREENS.shop = function () {
        var view = renderShell(t('shop'));
        return api('/shop').then(function (shop) {
            view.innerHTML =
                '<section class="panel"><div class="row between"><span class="strong">' + esc(t('bundles')) + '</span>' +
                '<span class="small muted">' + shop.availablePacks + ' ' + esc(t('packs')) + '</span></div></section>' +
                '<div class="list">' + shop.bundles.map(function (bundle) {
                    return '<div class="list-item">' +
                        '<div style="font-size:1.8rem;width:44px;text-align:center" aria-hidden="true">🎁</div>' +
                        '<div class="grow"><span class="title">' + bundle.packs + ' ' + esc(t('packs')) + '</span>' +
                        '<span class="small muted">' + bundle.stars + ' ' + esc(t('stars')) + '</span></div>' +
                        '<button class="btn small primary" type="button" data-action="buy" data-id="' +
                        bundle.packs + '">' + esc(t('buy')) + '</button></div>';
                }).join('') + '</div>' +
                '<p class="small muted center">Telegram Stars · XTR</p>';
        });
    };

    SCREENS.support = function () {
        var view = renderShell(t('support'));
        return api('/support').then(function (support) {
            if (!support.payments.length) {
                view.innerHTML = emptyState(t('noPayments'), '', '');
                return;
            }
            view.innerHTML = '<div class="list">' + support.payments.map(function (payment) {
                return '<div class="list-item">' +
                    '<div style="font-size:1.6rem;width:44px;text-align:center" aria-hidden="true">⭐</div>' +
                    '<div class="grow"><span class="title">' + payment.packs + ' ' + esc(t('packs')) + ' · ' +
                    payment.stars + ' ' + esc(t('stars')) + '</span>' +
                    '<span class="small muted">' + fmtDate(payment.createdAt) + ' · ' + esc(payment.status) +
                    (payment.requestStatus ? ' · ' + esc(payment.requestStatus) : '') +
                    (payment.adminMessage && payment.requestStatus === 'info'
                        ? ' · ' + esc(t('supportAsks')) + ': ' + esc(payment.adminMessage)
                        : (payment.adminMessage && payment.requestStatus === 'rejected'
                            ? ' · ' + esc(t('supportDecision')) + ': ' + esc(payment.adminMessage)
                            : '')) +
                    '</span></div>' +
                    (payment.requestStatus === 'info' && payment.requestId
                        ? '<button class="btn small primary" type="button" data-action="support-answer" data-id="' +
                        payment.requestId + '">' + esc(t('answer')) + '</button>'
                        : (payment.status === 'completed' && !payment.requestStatus
                            ? '<button class="btn small" type="button" data-action="support-request" data-id="' +
                            payment.paymentId + '">' + esc(t('requestRefund')) + '</button>'
                            : '')) +
                    '</div>';
            }).join('') + '</div>';
        });
    };

    SCREENS.admin = function () {
        var view = renderShell(t('admin'));
        return api('/admin').then(function (data) {
            if (!data.admin) {
                view.innerHTML = emptyState(t('adminOnly'), '', '');
                return;
            }
            if (!data.requests.length) {
                view.innerHTML = emptyState(t('adminQueue'), t('noOffers'), '');
                return;
            }
            view.innerHTML = '<div class="list">' + data.requests.map(function (request) {
                return '<div class="panel">' +
                    '<div class="row between"><span class="strong">#' + request.requestId + '</span>' +
                    '<span class="badge">' + esc(request.status) + '</span></div>' +
                    '<div class="small muted">' + esc(request.telegramUserId) + ' · ' + request.packs + ' ' +
                    esc(t('packs')) + ' · ' + request.stars + ' ' + esc(t('stars')) + '</div>' +
                    '<div class="small" style="margin:8px 0">' + esc(request.reason) + '</div>' +
                    (request.adminMessage ? '<div class="small muted">' + esc(request.adminMessage) + '</div>' : '') +
                    '<div class="actions" style="margin-top:8px">' +
                    '<button class="btn small primary" type="button" data-action="admin-refund" data-id="' +
                    request.requestId + '">' + esc(t('accept')) + '</button>' +
                    '<button class="btn small danger" type="button" data-action="admin-reject" data-id="' +
                    request.requestId + '">' + esc(t('reject')) + '</button>' +
                    '<button class="btn small" type="button" data-action="admin-ask" data-id="' +
                    request.requestId + '">' + esc(t('ask')) + '</button>' +
                    '</div></div>';
            }).join('') + '</div>';
        });
    };

    SCREENS.xp = function () {
        var view = renderShell(t('xp'));
        return api('/xp?page=' + state.xpPage).then(function (page) {
            view.innerHTML =
                '<section class="panel center"><div class="strong" style="font-size:1.6rem">' + page.xp + ' XP</div></section>' +
                (page.items.length === 0
                    ? emptyState(t('noHistory'), '', '')
                    : '<div class="list">' + page.items.map(function (item) {
                        return '<div class="list-item">' +
                            '<img src="' + esc(item.card.image) + '" alt="" loading="lazy">' +
                            '<div class="grow"><span class="title">' + esc(item.card.name) + '</span>' +
                            '<span class="small muted">×' + item.quantity + ' · +' + item.xpEach + ' XP · ' +
                            esc(item.source) + ' · ' + fmtDate(item.receivedAt) + '</span></div></div>';
                    }).join('') + '</div>' + pager(page.page, page.totalPages, 'xp-page'));
        });
    };

    SCREENS.settings = function () {
        var view = renderShell(t('settings'));
        return api('/me').then(function (profile) {
            state.profile = profile;
            state.locale = profile.language === 'ru' ? 'ru' : 'en';
            var mode = profile.notifications.mode;
            var modes = [['on', t('on')], ['10h', t('pause10')], ['1d', t('pause1d')], ['3d', t('pause3d')], ['off', t('off')]];
            view.innerHTML =
                '<section class="panel"><h2 class="small muted" style="margin:0 0 8px">' + esc(t('language')) + '</h2>' +
                '<div class="actions">' +
                '<button class="btn' + (profile.language === 'en' ? ' primary' : '') +
                '" type="button" data-action="language" data-id="en">English</button>' +
                '<button class="btn' + (profile.language === 'ru' ? ' primary' : '') +
                '" type="button" data-action="language" data-id="ru">Русский</button>' +
                '</div></section>' +
                '<section class="panel"><h2 class="small muted" style="margin:0 0 8px">' + esc(t('notifications')) + '</h2>' +
                '<div class="actions">' + modes.map(function (item) {
                    return '<button class="btn' + (mode === item[0] ? ' primary' : '') +
                        '" type="button" data-action="notifications" data-id="' + item[0] + '">' +
                        esc(item[1]) + '</button>';
                }).join('') + '</div></section>' +
                '<div class="actions">' +
                '<button class="btn" type="button" data-nav="xp">📈 ' + esc(t('xp')) + '</button>' +
                '<button class="btn" type="button" data-nav="support">🎧 ' + esc(t('support')) + '</button>' +
                '<button class="btn" type="button" data-nav="admin">🛡 ' + esc(t('admin')) + '</button>' +
                '<button class="btn" type="button" data-nav="help">❓ ' + esc(t('help')) + '</button>' +
                '</div>' +
                (state.chatId
                    ? '<div class="actions"><button class="btn" type="button" data-nav="rank">🏆 ' + esc(t('rank')) +
                    '</button><button class="btn" type="button" data-nav="raffle">🎉 ' + esc(t('raffle')) + '</button></div>'
                    : '');
        });
    };

    SCREENS.rank = function () {
        var view = renderShell(t('rank'));
        if (!state.chatId) {
            view.innerHTML = emptyState(t('rank'), t('groupOnly'), '');
            return Promise.resolve();
        }
        return api('/rank?chatId=' + state.chatId + '&page=' + state.rankPage).then(function (rank) {
            if (!rank.entries.length) {
                view.innerHTML = emptyState(t('rank'), t('groupOnly'), '');
                return;
            }
            view.innerHTML = '<div class="list">' + rank.entries.map(function (entry) {
                return '<div class="list-item"' + (entry.mine ? ' style="border-color:var(--accent)"' : '') + '>' +
                    '<div class="strong" style="width:32px;text-align:center">' + entry.rank + '</div>' +
                    '<div class="grow"><span class="title">' + esc(entry.name) + '</span></div>' +
                    '<span class="small muted">' + entry.xp + ' XP</span></div>';
            }).join('') + '</div>' + pager(rank.page, rank.totalPages, 'rank-page');
        }, function (error) {
            if (error.status === 403) {
                view.innerHTML = emptyState(t('rank'), t('groupOnly'), '');
                return;
            }
            throw error;
        });
    };

    SCREENS.raffle = function () {
        var view = renderShell(t('raffle'));
        if (!state.chatId) {
            view.innerHTML = emptyState(t('raffle'), t('groupOnly'), '');
            return Promise.resolve();
        }
        return api('/raffle?chatId=' + state.chatId).then(function (raffle) {
            if (!raffle.raffledAt) {
                view.innerHTML = emptyState(t('raffle'), t('raffleNone'), '');
                return;
            }
            view.innerHTML =
                '<section class="panel"><div class="row between"><span class="strong">' + esc(t('raffle')) + '</span>' +
                '<span class="small muted">' + fmtDate(raffle.raffledAt) + '</span></div>' +
                '<div class="row between small" style="margin-top:6px"><span>' + esc(t('members')) + '</span>' +
                '<span>' + raffle.memberCount + '</span></div>' +
                '<div class="row between small"><span>' + esc(t('packs')) + '</span><span>' +
                raffle.packsGranted + '</span></div></section>' +
                '<div class="list">' + raffle.winners.map(function (winner) {
                    return '<div class="list-item"><div class="grow"><span class="title">' +
                        esc(winner.name || t('you')) + '</span></div><span class="small muted">+' +
                        winner.packs + ' ' + esc(t('packs')) + '</span></div>';
                }).join('') + '</div>';
        }, function (error) {
            if (error.status === 403) {
                view.innerHTML = emptyState(t('raffle'), t('groupOnly'), '');
                return;
            }
            throw error;
        });
    };

    SCREENS.help = function () {
        var view = renderShell(t('help'));
        view.innerHTML = '<section class="panel"><p style="margin:0 0 10px">' + esc(t('helpText')) + '</p>' +
            '<p style="margin:0">' + esc(t('helpRules')) + '</p></section>' +
            '<p class="small muted center">Purrrfolio · Telegram</p>';
        return Promise.resolve();
    };

    // ---- actions ----

    function handleAction(action, id, element) {
        switch (action) {
            case 'close-app':
                TG.close();
                return;
            case 'back':
                goBack();
                return;
            case 'refresh':
                if (state.profile) route(); else init();
                return;
            case 'card':
                nav('card', id);
                return;
            case 'share':
                busy(element, function () {
                    return api('/share/' + encodeURIComponent(id)).then(function (share) {
                        if (TG && TG.switchInlineQuery && share.inlineQuery) {
                            // Native recipient picker: the bot answers with the photo card and link.
                            TG.switchInlineQuery(share.inlineQuery, ['users', 'groups', 'channels']);
                        } else if (TG && TG.openTelegramLink) {
                            TG.openTelegramLink(share.shareUrl);
                        } else {
                            window.open(share.referralUrl, '_blank');
                        }
                        toast(t('shareReady'));
                    });
                }).catch(fail);
                return;
            case 'open-pack': {
                if (state.packBusy) return;
                var activeView = document.getElementById('view');
                state.packBusy = true;
                busy(element, function () {
                    return api('/packs/open', { method: 'POST', body: groupBody(opId('pack')) }).then(function (result) {
                        clearOp('pack');
                        if (result.status !== 'opened' || !result.cards.length) {
                            state.reveal = null;
                            toast(t('noPacks'));
                            if (activeView && activeView.isConnected) route();
                            return;
                        }
                        state.reveal = result;
                        if (result.progress && result.progress.length) state.albumFocus = result.progress[0].collectionId;
                        if (!activeView || !activeView.isConnected) return;
                        if (currentScreen().name === 'pack') route(); else nav('pack');
                    });
                }).catch(fail).finally(function () { state.packBusy = false; });
                return;
            }
            case 'pack-again':
                state.reveal = null;
                route();
                return;
            case 'claim-free':
                busy(element, function () {
                    var op = opId('free');
                    return api('/free-card', { method: 'POST', body: groupBody(op) }).then(function (result) {
                        clearOp('free');
                        if (!element.isConnected) return;
                        if (result.status === 'claimed' && result.card) {
                            state.freeReveal = result;
                            if (currentScreen().name === 'freecard') route(); else nav('freecard');
                        } else {
                            toast(t('claimed'));
                            route();
                        }
                    });
                }).catch(fail);
                return;
            case 'craft':
                confirmCraft(id, element);
                return;
            case 'quick-craft':
                confirmCraft(id, element);
                return;
            case 'trade-offer':
                busy(element, function () {
                    var op = opId('trade', id);
                    return api('/trade', { method: 'POST', body: { operationId: op, cardId: id } }).then(function (result) {
                        clearOp('trade', id);
                        if (result.status === 'matched') {
                            toast(t('matched') + ': ' + (result.receivedCard ? result.receivedCard.name : ''));
                        } else if (result.status === 'waiting') {
                            toast(t('waiting'));
                        } else {
                            toast(t('noDuplicates'));
                        }
                        route();
                    });
                }).catch(fail);
                return;
            case 'quick-trade':
                nav('trade');
                return;
            case 'trade-return':
                busy(element, function () {
                    return api('/trade/' + encodeURIComponent(id) + '/return', { method: 'POST' }).then(function () {
                        toast(t('saved'));
                        route();
                    });
                }).catch(fail);
                return;
            case 'market-tab':
                state.marketTab = id;
                route();
                return;
            case 'market-page':
                state.marketPage = Number(element.getAttribute('data-page')) || 0;
                route();
                return;
            case 'market-list':
                busy(element, function () {
                    var op = opId('market-list', id);
                    return api('/market/listings', { method: 'POST', body: { operationId: op, cardId: id } }).then(function (result) {
                        clearOp('market-list', id);
                        toast(result.status === 'listed' ? t('saved') : t('noDuplicates'));
                        route();
                    });
                }).catch(fail);
                return;
            case 'quick-market':
                nav('market');
                return;
            case 'market-return':
                busy(element, function () {
                    return api('/market/listings/' + encodeURIComponent(id) + '/return', { method: 'POST' }).then(function () {
                        toast(t('saved'));
                        route();
                    });
                }).catch(fail);
                return;
            case 'market-offer':
                openOfferPicker(id, element);
                return;
            case 'offer-accept':
                busy(element, function () {
                    return api('/market/offers/' + encodeURIComponent(id) + '/accept', { method: 'POST' }).then(function (result) {
                        toast(result.status === 'accepted' ? t('saved') : t('noListings'));
                        route();
                    });
                }).catch(fail);
                return;
            case 'offer-reject':
                busy(element, function () {
                    return api('/market/offers/' + encodeURIComponent(id) + '/reject', { method: 'POST' }).then(function () {
                        toast(t('saved'));
                        route();
                    });
                }).catch(fail);
                return;
            case 'buy':
                busy(element, function () {
                    return api('/shop/invoice', { method: 'POST', body: { packs: Number(id) } }).then(function (invoice) {
                        if (!TG || !TG.openInvoice) {
                            toast(t('networkError'));
                            return;
                        }
                        TG.openInvoice(invoice.invoiceLink, function (status) {
                            if (status === 'paid') toast(t('paid'));
                            else if (status === 'cancelled') toast(t('paymentCancelled'));
                            else if (status === 'failed') toast(t('paymentFailed'));
                            else toast(t('paymentPending'));
                            if (status === 'paid') setTimeout(function () { nav('pack'); }, 900);
                        });
                    });
                }).catch(fail);
                return;
            case 'support-request':
                openModal(t('requestRefund'), '', { input: true, placeholder: t('refundReason') }).then(function (reason) {
                    if (reason === null) return;
                    api('/support', { method: 'POST', body: { paymentId: Number(id), reason: reason } })
                        .then(function (result) {
                            toast(result.status === 'submitted' ? t('saved') : t('paymentPending'));
                            route();
                        }).catch(fail);
                });
                return;
            case 'support-answer':
                openModal(t('answer'), '', { input: true, placeholder: t('answerPrompt') }).then(function (answer) {
                    if (answer === null || !String(answer).trim()) return;
                    api('/support/' + encodeURIComponent(id) + '/answer', { method: 'POST', body: { answer: answer } })
                        .then(function () { toast(t('saved')); route(); }).catch(fail);
                });
                return;
            case 'admin-refund':
                confirmAction(t('accept'), '#' + id, function () {
                    return api('/admin/support/' + encodeURIComponent(id) + '/refund', { method: 'POST' });
                });
                return;
            case 'admin-reject':
                openModal(t('reject'), '', { input: true }).then(function (reason) {
                    if (reason === null) return;
                    api('/admin/support/' + encodeURIComponent(id) + '/reject', { method: 'POST', body: { reason: reason } })
                        .then(function () { toast(t('saved')); route(); }).catch(fail);
                });
                return;
            case 'admin-ask':
                openModal(t('ask'), '', { input: true }).then(function (question) {
                    if (question === null) return;
                    api('/admin/support/' + encodeURIComponent(id) + '/ask', { method: 'POST', body: { reason: question } })
                        .then(function () { toast(t('saved')); route(); }).catch(fail);
                });
                return;
            case 'language':
                busy(element, function () {
                    return api('/me/language', { method: 'PATCH', body: { language: id } }).then(function () {
                        state.locale = id === 'ru' ? 'ru' : 'en';
                        toast(t('saved'));
                        route();
                    });
                }).catch(fail);
                return;
            case 'notifications':
                busy(element, function () {
                    return api('/me/notifications', { method: 'PATCH', body: { mode: id } }).then(function () {
                        toast(t('saved'));
                        route();
                    });
                }).catch(fail);
                return;
            case 'xp-page':
                state.xpPage = Number(element.getAttribute('data-page')) || 0;
                route();
                return;
            case 'rank-page':
                state.rankPage = Number(element.getAttribute('data-page')) || 0;
                route();
                return;
            default:
                return;
        }
    }

    function confirmAction(title, text, work) {
        openModal(title, text).then(function (ok) {
            if (!ok) return;
            work().then(function (result) {
                toast(result && result.status ? result.status : t('saved'));
                route();
            }).catch(fail);
        });
    }

    function confirmCraft(cardId, element) {
        openModal(t('toCraft'), t('craftHint').replace('{0}', state.config ? state.config.craftPointsPerPack : 15))
            .then(function (ok) {
                if (!ok) return;
                busy(element, function () {
                    var op = opId('craft', cardId);
                    return api('/craft', { method: 'POST', body: { operationId: op, cardId: cardId } }).then(function (result) {
                        clearOp('craft', cardId);
                        if (result.status === 'melted') {
                            toast(t('melted') + ' +' + result.gained);
                        } else {
                            toast(t('noDuplicates'));
                        }
                        route();
                    });
                }).catch(fail);
            });
    }

    function openOfferPicker(targetListingId, element) {
        api('/market?page=' + state.marketPage).then(function (market) {
            if (!market.myListings.length) {
                toast(t('noListings'));
                return;
            }
            openModal(t('offer'), '', {
                select: market.myListings.map(function (item) {
                    return { value: item.id, label: item.card.name };
                })
            }).then(function (offeredListingId) {
                if (!offeredListingId) return;
                busy(element, function () {
                    var op = opId('market-offer', targetListingId + ':' + offeredListingId);
                    return api('/market/offers', {
                        method: 'POST',
                        body: {
                            operationId: op,
                            targetListingId: targetListingId,
                            offeredListingId: offeredListingId
                        }
                    }).then(function (result) {
                        clearOp('market-offer', targetListingId + ':' + offeredListingId);
                        toast(result.status === 'pending' ? t('saved') : t('noListings'));
                        route();
                    });
                }).catch(fail);
            });
        }).catch(fail);
    }

    // ---- global events ----

    document.addEventListener('click', function (event) {
        var navTarget = event.target.closest('[data-nav]');
        if (navTarget) {
            nav(navTarget.getAttribute('data-nav'), navTarget.getAttribute('data-id'));
            return;
        }
        var actionTarget = event.target.closest('[data-action]');
        if (actionTarget) {
            handleAction(
                actionTarget.getAttribute('data-action'),
                actionTarget.getAttribute('data-id'),
                actionTarget
            );
        }
    });

    window.addEventListener('popstate', route);

    // ---- boot ----

    function applyTheme() {
        if (!TG) return;
        try {
            if (TG.setHeaderColor) TG.setHeaderColor('#171421');
            if (TG.setBackgroundColor) TG.setBackgroundColor('#171421');
        } catch (e) { /* older clients */ }
    }

    function renderOutside() {
        var bot = 'https://t.me/PurrrfolioBot';
        appEl.innerHTML = '<div class="screen-message"><div style="font-size:3rem" aria-hidden="true">🐾</div>' +
            '<h1>' + esc(t('outsideTitle')) + '</h1><p>' + esc(t('outsideText')) + '</p>' +
            '<a class="btn primary" id="bot-link" href="' + bot + '">' + esc(t('openBot')) + '</a></div>';
        fetch('/api/miniapp/launch').then(function (res) { return res.json(); }).then(function (launch) {
            if (!launch || !launch.botUsername) return;
            var link = document.getElementById('bot-link');
            if (link) link.href = 'https://t.me/' + launch.botUsername;
        }).catch(function () { /* keep the default link */ });
    }

    function renderAuthError(expired) {
        modalEl.hidden = true;
        appEl.innerHTML = '<div class="screen-message"><div style="font-size:3rem" aria-hidden="true">' +
            (expired ? '⏳' : '🐾') + '</div><h1>' + esc(t(expired ? 'expiredTitle' : 'signInFailed')) +
            '</h1><p>' + esc(t('relaunchText')) + '</p>' +
            (TG && TG.close ? '<button class="btn primary" type="button" data-action="close-app">' +
                esc(t('close')) + '</button>' : '') + '</div>';
        if (TG && TG.BackButton) TG.BackButton.hide();
        if (TG && TG.disableClosingConfirmation) TG.disableClosingConfirmation();
    }

    function parseChatId() {
        try {
            var params = new URLSearchParams(window.location.search);
            var direct = params.get('chat');
            if (direct && /^-?\d+$/.test(direct)) {
                state.chatId = direct;
                return;
            }
            var startParam = TG && TG.initDataUnsafe && TG.initDataUnsafe.start_param;
            var match = startParam && /^chat_(-?\d+)$/.exec(startParam);
            if (match) state.chatId = match[1];
        } catch (e) { /* ignore */ }
    }

    function init() {
        if (!TG || !TG.initData) {
            renderOutside();
            return;
        }
        // Only choose the boot screen language until the server returns the player profile.
        var user = TG.initDataUnsafe && TG.initDataUnsafe.user;
        state.locale = /^ru/i.test((user && user.language_code) || navigator.language) ? 'ru' : 'en';
        applyTheme();
        try {
            TG.ready();
            TG.expand();
            if (TG.BackButton) TG.BackButton.onClick(goBack);
            if (TG.enableClosingConfirmation) TG.enableClosingConfirmation();
        } catch (e) { /* older clients */ }

        api('/session', { method: 'POST' })
            .then(function (profile) {
                state.profile = profile;
                state.locale = profile.language === 'ru' ? 'ru' : 'en';
                return api('/config');
            })
            .then(function (config) {
                state.config = config;
                parseChatId();
                route();
            })
            .catch(function (error) {
                if (error.status === 401) return;
                appEl.innerHTML = '<div class="screen-message"><div style="font-size:3rem" aria-hidden="true">📡</div>' +
                    '<h1>' + esc(t('networkError')) + '</h1>' +
                    '<button class="btn primary" type="button" data-action="refresh">' + esc(t('retry')) + '</button></div>';
            });
    }

    init();
})();
