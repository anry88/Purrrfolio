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
    var showcase = window.PurrrfolioShowcase;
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
            signInTitle: "Sign in",
            signInButton: "Continue with Telegram",
            authStoryTitle: "Build your cat collection",
            authStoryText: "Open packs, discover new cats, and trade duplicates.",
            authAlternative: "or",
            accountLogin: "Username",
            accountLoginHint: "3–32 characters. Use Latin letters, digits, dots, hyphens or underscores.",
            invalidAccountLogin: "Use 3–32 Latin letters, digits, dots, hyphens or underscores for the username.",
            password: "Password",
            passwordLength: "Use 8–128 characters.",
            passwordConfirmation: "Repeat password",
            passwordMismatch: "The passwords don’t match.",
            showPassword: "Show",
            hidePassword: "Hide",
            showPasswordAction: "Show password",
            hidePasswordAction: "Hide password",
            showConfirmationAction: "Show repeated password",
            hideConfirmationAction: "Hide repeated password",
            passwordSignIn: "Sign in",
            register: "Create an account",
            newPlayer: "New to Purrrfolio?",
            haveAccount: "Already have an account?",
            signingIn: "Signing in…",
            registering: "Creating account…",
            credentialsInvalid: "Check your username and password and try again.",
            loginTaken: "This username is taken. Choose another or sign in.",
            registrationFailed: "Could not create the account. Check the username and password requirements.",
            connectTelegram: "Connect Telegram",
            telegramForStars: "Connect Telegram in Settings to receive Stars invoices.",
            telegramAlreadyLinked: "This Telegram account is already linked to a Purrrfolio profile.",
            playerName: "Player name",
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
            lockedCard: "Hidden card",
            backToAlbum: "Back to the album",
            backHome: "Home",
            rarity: "Rarity",
            collectionLabel: "Collection",
            ownedLabel: "Owned",
            limitedNote: "This card belongs to a limited collection. Cards you already own stay in your album.",
            specialNote: "Special collection card. Its drop window is independent of the other collections.",
            eventLabel: "Event",
            cardActions: "Actions",
            actionCraft: "Craft duplicates",
            actionTrade: "Trade",
            actionShare: "Share",
            shareTelegram: "Share in Telegram",
            copyShareLink: "Copy card link",
            shareCopied: "Link copied.",
            shareLink: "Card link",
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
            tabBrowse: "Browse",
            tabMine: "My lots",
            tabOffers: "Offers",
            marketHint: "Lots from other players. A lot holds one copy, stays for 7 days and returns to its owner if nobody takes it.",
            marketMineHint: "Your lots. A held copy leaves the album until you return it or the lot is taken.",
            marketOffersHint: "Offers are paid with your own lot: both copies are held until the offer is answered.",
            noListings: "No lots yet",
            noOffers: "No offers yet",
            listCard: "List on the market",
            offer: "Offer a trade",
            offerPickerTitle: "Which lot do you offer?",
            offerPickerNote: "“{offered}” will be offered for “{target}”. Both copies are held until the answer or the lot expiry.",
            offerConfirm: "Send an offer",
            offerSent: "The offer is sent: the other player sees it on their lot.",
            offerAccepted: "Offer accepted: the copies changed hands.",
            offerRejected: "Offer rejected: both copies stay with their owners.",
            offerIncoming: "Wants your lot",
            offerOutgoing: "Waiting for an answer",
            acceptOffer: "Accept",
            rejectOffer: "Reject",
            listedNotice: "“{name}” is on the market for 7 days.",
            listingReturned: "“{name}” is back in the album.",
            listingNotFound: "That lot is no longer available.",
            listOneTitle: "List one copy?",
            listOneBody: "“{name}”: {quantity} copies. One copy is held on the market for 7 days, you keep {left}. If nobody takes it, it comes back.",
            listConfirm: "List it",
            duplicatesToList: "Duplicates to list",
            marketMeta: "×{quantity} · one copy is held by the lot",
            offerNeedsListing: "List a duplicate first: a market offer is paid with your own lot.",
            noDuplicateListing: "There is no spare copy left, or it is already on the market.",
            offerFailed: "The offer was not created: the lot or the copy is no longer available.",
            pageOf: "Page {page} of {total}",
            prevPage: "Previous page",
            nextPage: "Next page",
            shopHint: "Packs are bought with Telegram Stars. The bot sends the invoice to your Telegram chat; after payment the packs appear here and in the bot.",
            shopAvailable: "Packs in your balance: {count}",
            buyForStars: "Pay {stars} Stars",
            invoiceSent: "The invoice for {packs} packs is sent to your Telegram chat. Pay it in Telegram, then refresh this screen.",
            invoiceFailed: "Could not create the invoice. Try again or buy in the bot with /buy.",
            openTelegram: "Open Telegram",
            refresh: "Refresh",
            supportHint: "Your purchases and refund requests. Support answers in Telegram, and the final decision is made there.",
            noPayments: "No purchases yet",
            noPaymentsHint: "Packs bought with Stars appear here.",
            paymentPacks: "Packs: {packs} · {stars} Stars",
            requestRefund: "Request a refund",
            refundReason: "What went wrong?",
            refundPrompt: "Describe the problem. Support reviews the request in Telegram and makes the decision there.",
            refundSent: "The request is sent. Support will answer in Telegram.",
            refundExists: "A request for this purchase already exists.",
            refundNotRefundable: "This purchase can no longer be refunded.",
            supportQuestion: "Support asks",
            supportDecision: "Support's decision",
            answerSupport: "Answer",
            supportAnswerPrompt: "Your answer",
            supportAnswerSent: "Answer sent. Support will review it.",
            supportAnswerFailed: "This request is no longer waiting for an answer.",
            supportPending: "under review",
            supportInfo: "answer needed",
            supportProcessing: "refund in progress",
            supportRefunded: "refunded",
            supportRejected: "rejected",
            backToShop: "To the shop",
            settingsAccount: "Account",
            settingsTelegram: "Telegram",
            settingsSince: "In the game since",
            settingsLanguage: "Language",
            settingsLanguageNote: "Changes the game language for the bot, the Mini App and the browser.",
            reminders: "Telegram reminders",
            inAppReminders: "Ready to collect",
            remindersOn: "On",
            pause10: "Pause 10 hours",
            pause24: "Pause 24 hours",
            pause72: "Pause 72 hours",
            remindersOff: "Off",
            pausedUntil: "Paused until {time}",
            noHistory: "No cards acquired yet.",
            acquisitionDateUnknown: "Acquisition date unknown",
            sourcePack: "Pack",
            sourceFree: "Free card",
            sourceLegacyPack: "Previous pack",
            sourceLegacyBaseline: "Estimated starting history",
            sourceTrade: "Trade",
            sourceMarket: "Marketplace",
            sourceInventory: "Inventory credit",
            groupsTitle: "Group play stays in Telegram",
            groupsText: "Chat ranking, Friends-only drops and group raffles need a verified Telegram chat member, so they are not available in the browser. Your personal album, packs, XP and trades are the same account.",
            helpTitle: "How Purrrfolio works",
            helpText: "The browser, the Mini App and the bot share one account, one collection and one pack balance. Rules, drop rates and prices are the same everywhere.",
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
            pack: "Набор",
            freecard: "Бесплатная карточка",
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
            signInTitle: "Вход",
            signInButton: "Войти через Telegram",
            authStoryTitle: "Собери коллекцию котиков",
            authStoryText: "Открывай наборы, находи новых котиков и обменивайся дубликатами.",
            authAlternative: "или",
            accountLogin: "Логин",
            accountLoginHint: "3–32 символа. Латинские буквы, цифры, точки, дефисы или подчёркивания.",
            invalidAccountLogin: "В логине должно быть 3–32 символа. Используйте латиницу, цифры, точки, дефисы или подчёркивания.",
            password: "Пароль",
            passwordLength: "От 8 до 128 символов.",
            passwordConfirmation: "Повторите пароль",
            passwordMismatch: "Пароли не совпадают.",
            showPassword: "Показать",
            hidePassword: "Скрыть",
            showPasswordAction: "Показать пароль",
            hidePasswordAction: "Скрыть пароль",
            showConfirmationAction: "Показать повтор пароля",
            hideConfirmationAction: "Скрыть повтор пароля",
            passwordSignIn: "Войти",
            register: "Создать аккаунт",
            newPlayer: "Впервые в Purrrfolio?",
            haveAccount: "Уже есть аккаунт?",
            signingIn: "Входим…",
            registering: "Создаём аккаунт…",
            credentialsInvalid: "Проверьте логин и пароль и попробуйте ещё раз.",
            loginTaken: "Этот логин занят. Выберите другой или войдите.",
            registrationFailed: "Не удалось создать аккаунт. Проверьте требования к логину и паролю.",
            connectTelegram: "Привязать Telegram",
            telegramForStars: "Привяжите Telegram в настройках, чтобы получать счета Stars.",
            telegramAlreadyLinked: "Этот Telegram уже привязан к профилю Purrrfolio.",
            playerName: "Имя игрока",
            signInError: "Telegram не подтвердил вход. Попробуйте ещё раз.",
            signInUnavailable: "Вход через Telegram не настроен на этом сервере.",
            widgetMissing: "Кнопка Telegram не загрузилась. Проверьте соединение и обновите страницу.",
            hello: "Привет, {name}",
            statXp: "XP",
            statPacks: "Наборы",
            statCraft: "Очки крафта",
            statAlbum: "Альбом",
            freeCard: "Бесплатная карточка",
            freeNow: "Можно забрать",
            freeLater: "Следующая карточка {time}",
            openAlbum: "Открыть альбом",
            openPack: "Открыть набор",
            openMarket: "Перейти на биржу",
            signOut: "Выйти",
            signedOut: "Вы вышли из аккаунта.",
            searchCollections: "Поиск коллекций",
            searchCards: "Поиск карточек",
            filterAll: "Все",
            filterGroup: "Фильтры",
            inProgress: "В процессе",
            completed: "Собраны",
            special: "Special",
            rewardClaimed: "Награда получена",
            rewardPending: "Награда доступна",
            progressOf: "{owned} из {total}",
            ownedTimes: "Есть ×{count}",
            lockedCard: "Закрытая карточка",
            backToAlbum: "Назад в альбом",
            backHome: "Дом",
            rarity: "Редкость",
            collectionLabel: "Коллекция",
            ownedLabel: "В коллекции",
            limitedNote: "Это карточка лимитированной коллекции. Уже полученные карточки остаются в альбоме.",
            specialNote: "Карточка Special-коллекции. Её окно выпадения не зависит от остальных коллекций.",
            eventLabel: "Событие",
            cardActions: "Действия",
            actionCraft: "Крафт дубликатов",
            actionTrade: "Обмен",
            actionShare: "Поделиться",
            shareTelegram: "Поделиться в Telegram",
            copyShareLink: "Скопировать ссылку на карточку",
            shareCopied: "Ссылка скопирована.",
            shareLink: "Ссылка на карточку",
            craftTitle: "Дубликаты для крафта",
            craftPoints: "Очки крафта",
            craftHint: "Каждые {count} очков дают набор. Последняя копия не разбирается.",
            craftXpNote: "Разбор не меняет XP и альбом: уходят только лишние копии.",
            noDuplicates: "Дубликатов пока нет",
            noDuplicatesHint: "Дубликат появляется, когда у вас две или больше копий одной карточки. Одна копия всегда остаётся в альбоме.",
            meltOne: "Разобрать копию",
            craftMeta: "×{quantity} · +{points} очков за копию",
            meltTitle: "Разобрать одну копию?",
            meltBody: "«{name}»: {quantity} копий. Одна копия уйдёт, останется {left}, и вы получите +{points} очков крафта.",
            meltCancel: "Отмена",
            meltConfirm: "Разобрать",
            melting: "Разбираем…",
            craftGained: "+{points} очков крафта. Доступно наборов: {available}.",
            craftPacksBuilt: "+{points} очков крафта. Собрано наборов: {packs}. Доступно наборов: {available}.",
            craftNoDuplicate: "Лишней копии для разбора нет. Последняя копия остаётся в альбоме.",
            tradeHint: "Отдайте лишнюю копию в случайный пул и получите карточку другого игрока. Передачи не дают XP.",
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
            tradeWaitingNotice: "Копия в случайном пуле. Совпадение находится автоматически; вернуть карточку можно здесь.",
            tradeMatchedTitle: "Случайное совпадение",
            tradeMatchedText: "Ваша копия ушла другому игроку, а вы получили «{received}».",
            tradeReturned: "«{name}» снова в альбоме.",
            tradeNotFound: "Этого предложения больше нет в пуле.",
            tradeNoDuplicate: "Лишней копии для обмена нет. Последняя копия всегда остаётся в альбоме.",
            tradeNoDuplicates: "Нет дубликатов для обмена",
            tradeNoDuplicatesHint: "Дубликат появляется, когда у вас две и более копий. Бот и Mini App видят тот же инвентарь.",
            tradeEmptyHint: "Здесь пока пусто. Отданные копии видны тут до совпадения или возврата.",
            tradeAgain: "К обмену",
            tabBrowse: "Лоты",
            tabMine: "Мои лоты",
            tabOffers: "Предложения",
            marketHint: "Лоты других игроков. В лоте одна копия, лот живёт 7 дней и возвращается владельцу, если его никто не забрал.",
            marketMineHint: "Ваши лоты. Отданная копия уходит из альбома, пока вы её не вернёте или лот не заберут.",
            marketOffersHint: "Предложение оплачивается своим лотом: обе копии удерживаются до ответа.",
            noListings: "Лотов пока нет",
            noOffers: "Предложений пока нет",
            listCard: "Выставить на биржу",
            offer: "Предложить обмен",
            offerPickerTitle: "Какой лот предложить?",
            offerPickerNote: "«{offered}» будет предложен за «{target}». Обе копии удерживаются до ответа или истечения лота.",
            offerConfirm: "Отправить предложение",
            offerSent: "Предложение отправлено: владелец увидит его на своём лоте.",
            offerAccepted: "Предложение принято: карточки перешли новым владельцам.",
            offerRejected: "Предложение отклонено: копии остались у владельцев.",
            offerIncoming: "Хочет ваш лот",
            offerOutgoing: "Ждёт ответа",
            acceptOffer: "Принять",
            rejectOffer: "Отклонить",
            listedNotice: "«{name}» на бирже 7 дней.",
            listingReturned: "«{name}» снова в альбоме.",
            listingNotFound: "Этого лота больше нет.",
            listOneTitle: "Выставить одну копию?",
            listOneBody: "«{name}»: {quantity} копий. Одна копия будет на бирже 7 дней, у вас останется {left}. Если её не заберут, она вернётся.",
            listConfirm: "Выставить",
            duplicatesToList: "Дубликаты для биржи",
            marketMeta: "×{quantity} · одна копия уйдёт в лот",
            offerNeedsListing: "Сначала выставьте дубликат: предложение на бирже оплачивается своим лотом.",
            noDuplicateListing: "Свободной копии нет или она уже на бирже.",
            offerFailed: "Предложение не создано: лота или копии больше нет.",
            pageOf: "Страница {page} из {total}",
            prevPage: "Предыдущая страница",
            nextPage: "Следующая страница",
            shopHint: "Наборы покупаются за Telegram Stars. Бот присылает счёт в ваш Telegram-чат; после оплаты наборы появятся здесь и в боте.",
            shopAvailable: "Наборов на балансе: {count}",
            buyForStars: "Оплатить {stars} Stars",
            invoiceSent: "Счёт отправлен в ваш Telegram-чат. Количество наборов: {packs}. Оплатите счёт в Telegram и обновите этот экран.",
            invoiceFailed: "Не удалось создать счёт. Попробуйте ещё раз или купите в боте командой /buy.",
            openTelegram: "Открыть Telegram",
            refresh: "Обновить",
            supportHint: "Ваши покупки и запросы возврата. Поддержка отвечает в Telegram, там же принимается решение.",
            noPayments: "Покупок пока нет",
            noPaymentsHint: "Купленные за Stars наборы появятся здесь.",
            paymentPacks: "Наборов: {packs} · {stars} Stars",
            requestRefund: "Запросить возврат",
            refundReason: "Что пошло не так?",
            refundPrompt: "Опишите проблему. Поддержка рассмотрит запрос в Telegram и примет решение там.",
            refundSent: "Запрос отправлен. Поддержка ответит в Telegram.",
            refundExists: "Запрос по этой покупке уже есть.",
            refundNotRefundable: "Эту покупку уже нельзя вернуть.",
            supportQuestion: "Поддержка спрашивает",
            supportDecision: "Решение поддержки",
            answerSupport: "Ответить",
            supportAnswerPrompt: "Ваш ответ",
            supportAnswerSent: "Ответ отправлен. Поддержка его рассмотрит.",
            supportAnswerFailed: "Этот запрос больше не ждёт ответа.",
            supportPending: "на рассмотрении",
            supportInfo: "нужен ответ",
            supportProcessing: "возврат в работе",
            supportRefunded: "возвращено",
            supportRejected: "отклонено",
            backToShop: "В магазин",
            settingsAccount: "Аккаунт",
            settingsTelegram: "Telegram",
            settingsSince: "В игре с",
            settingsLanguage: "Язык",
            settingsLanguageNote: "Меняет язык игры для бота, Mini App и браузера.",
            reminders: "Напоминания в Telegram",
            inAppReminders: "Можно забрать",
            remindersOn: "Включить",
            pause10: "Пауза 10 часов",
            pause24: "Пауза 24 часа",
            pause72: "Пауза 72 часа",
            remindersOff: "Выключить",
            pausedUntil: "На паузе до {time}",
            noHistory: "Пока нет полученных карточек.",
            acquisitionDateUnknown: "Дата получения неизвестна",
            sourcePack: "Набор",
            sourceFree: "Бесплатная карточка",
            sourceLegacyPack: "Набор из прежнего журнала",
            sourceLegacyBaseline: "Оценка начальной истории",
            sourceTrade: "Обмен",
            sourceMarket: "Биржа",
            sourceInventory: "Зачисление в альбом",
            groupsTitle: "Групповые сценарии остаются в Telegram",
            groupsText: "Рейтинг чата, дропы Friends и розыгрыши групп требуют подтверждённого участника Telegram-чата, поэтому в браузере их нет. Личный альбом, наборы, XP и обмен — тот же аккаунт.",
            helpTitle: "Как устроен Purrrfolio",
            helpText: "Браузер, Mini App и бот используют один аккаунт, одну коллекцию и один баланс наборов. Правила, шансы и цены везде одинаковые.",
            placeholder: "Этот экран ещё не подключён. Он не читает и не меняет данные.",
            back: "На главную",
            failed: "Что-то пошло не так. Попробуйте ещё раз.",
            forbidden: "Это действие недоступно для аккаунта.",
            tooMany: "Слишком много попыток. Подождите минуту и повторите.",
            sessionExpired: "Сессия истекла. Войдите снова.",
            notFound: "Такой страницы нет.",
            resultsCount: "Показано: {count}",
            emptySearch: "По этому поиску ничего нет.",
            emptyCollection: "В этой коллекции нет карточек.",
            noCollections: "Нет коллекций для показа.",
            rarityCommon: "Обычная",
            rarityUncommon: "Необычная",
            rarityRare: "Редкая",
            rarityEpic: "Эпическая",
            rarityMythic: "Мифическая",
            rarityLegendary: "Легендарная",
            packReady: "Можно открывать",
            packLeft: "Осталось наборов",
            packHint: "Карточек в наборе — {count}. При повторе после сбоя сети вы получите те же карточки.",
            noPacks: "Наборов нет",
            noPacksHint: "Наборы дают магазин, крафт дубликатов и рефералы. Бот видит тот же баланс.",
            opening: "Открываем набор…",
            packOpened: "Набор открыт",
            packSummary: "Всего карточек — {count}, новых — {new}",
            newCard: "Новая",
            openAnother: "Открыть ещё набор",
            toAlbum: "Перейти в альбом",
            claimCard: "Забрать карточку",
            claiming: "Забираем…",
            cardClaimed: "Вам выпала {name}",
            cardOwned: "Таких карточек: {count}",
            nextCard: "Следующая карточка {time}",
            packPending: "Набор ещё не открыт. Повторите — вернётся то же открытие, а не новое.",
            collectionDone: "Коллекция собрана: {name}",
            screenshotNote: "Изображения карточек загружаются из того же каталога, что у бота."
        }
    };

    var state = {
        lang: initialLanguage(),
        theme: stored("purrrfolio.theme") || "dark",
        route: "home",
        param: null,
        query: {},
        launch: null,
        auth: "loading",
        signUp: false,
        profile: null,
        packResult: null,
        packBusy: false,
        sessionEpoch: 0,
        albumFocus: null,
        csrf: null,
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

    function initialLanguage() {
        var hint = new URLSearchParams(window.location.search).get("lang");
        if (hint === "en" || hint === "ru") return hint;
        return stored("purrrfolio.lang") === "ru" ? "ru" : "en";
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
        var parts = hash.split(/\?(.*)/s);
        var segments = parts[0].split("/");
        var route = segments[0] || "home";
        if (ROUTES.indexOf(route) === -1) route = "home";
        state.route = route;
        try {
            state.param = segments[1] ? decodeURIComponent(segments[1]) : null;
        } catch (_) {
            state.param = null;
        }
        state.query = Object.fromEntries(new URLSearchParams(parts[1] || ""));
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
        state.sessionEpoch++;
        state.renderToken++;
        document.querySelector(".sc-menu").open = false;
        state.auth = "anonymous";
        state.profile = null;
        state.packResult = null;
        state.albumFocus = null;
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

        var exit = document.getElementById("logout");
        exit.textContent = t("signOut");
        exit.hidden = state.auth !== "ready";

        renderNav();
    }

    function renderNav() {
        var rail = document.getElementById("rail");
        var bottom = document.getElementById("bottom");
        var menu = document.getElementById("more-nav");
        var words = showcase.words(state.lang);
        var signedIn = state.auth === "ready";
        [rail, bottom, menu].forEach(clear);
        [rail, bottom].forEach(function (nav) {
            nav.hidden = !signedIn;
            nav.setAttribute("aria-label", t("mainNav"));
        });
        document.querySelector(".sc-menu summary").setAttribute("aria-label", words.menu);
        if (!signedIn) return;
        ["home", "album"].forEach(function (route) {
            [rail, bottom].forEach(function (nav) {
                var label = route === "home" ? words.home : words.album;
                var link = showcase.action(label, "#/" + route, true);
                if (state.route === route || (route === "album" && ["collection", "card"].includes(state.route))) {
                    link.classList.add("sc-current");
                    link.setAttribute("aria-current", "page");
                }
                nav.appendChild(link);
            });
        });
        NAV.slice(2).forEach(function (route) {
            menu.appendChild(showcase.action(t(route), "#/" + route, true));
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
        view.classList.toggle("auth-view", Boolean(state.launch && state.launch.enabled && state.auth === "anonymous"));
        state.renderToken++;
        view.dataset.screen = state.auth === "ready" ? state.route : "";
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
        if (state.route === "market") return renderMarket(view);
        if (state.route === "shop") return renderShop(view);
        if (state.route === "support") return renderSupport(view);
        if (state.route === "xp") return renderXp(view);
        if (state.route === "settings") return renderSettings(view);
        if (state.route === "groups") return renderGroups(view);
        if (state.route === "help") return renderHelp(view);
    }

    function loginScreen() {
        var register = state.signUp;
        var form = passwordForm(register);
        var toggle = el("button", { type: "button", className: "auth-switch", text: t(register ? "passwordSignIn" : "register") });
        toggle.addEventListener("click", function () {
            var enteredLogin = form.elements.login.value;
            state.signUp = !register;
            renderView();
            var login = document.getElementById("login-name");
            login.value = enteredLogin;
            login.focus();
        });
        var panel = el("section", { className: "auth-panel", attrs: { "aria-labelledby": "auth-heading" } }, [
            el("h1", { text: t(register ? "register" : "signInTitle"), attrs: { id: "auth-heading" } }),
            form,
            state.launch.botId ? el("div", { className: "auth-alternative", text: t("authAlternative") }) : null,
            state.launch.botId ? telegramButton(false) : null,
            el("p", { className: "auth-footer" }, [
                el("span", { text: t(register ? "haveAccount" : "newPlayer") }), toggle
            ])
        ]);
        var story = el("div", { className: "auth-story" }, [
            el("div", { className: "auth-art" }, [img("/assets/cards/sleepy.png", "")]),
            el("div", { className: "auth-story-copy" }, [
                el("p", { className: "auth-story-title", text: t("authStoryTitle") }),
                el("p", { text: t("authStoryText") })
            ])
        ]);
        return el("div", { className: "auth" }, [panel, story]);
    }

    function passwordForm(register) {
        var login = el("input", { type: "text", className: "search", attrs: {
            id: "login-name", name: "login", autocomplete: "username", autocapitalize: "none", spellcheck: "false",
            maxlength: "32", required: "required",
            "aria-describedby": register ? "login-hint" : null
        } });
        var password = el("input", { type: "password", className: "search", attrs: {
            id: "login-password", name: "password", autocomplete: register ? "new-password" : "current-password",
            minlength: "8", maxlength: "128", required: "required", "aria-describedby": register ? "password-hint" : null
        } });
        var confirmation = register ? el("input", { type: "password", className: "search", attrs: {
            id: "login-password-confirmation", name: "passwordConfirmation", autocomplete: "new-password",
            maxlength: "128", required: "required"
        } }) : null;
        var message = el("p", { className: "auth-message error", attrs: { role: "status" } });
        var submit = el("button", { type: "submit", className: "action", text: t(register ? "register" : "passwordSignIn") });
        var form = el("form", { className: "password-form" }, [
            el("div", { className: "auth-field" }, [
                el("label", { text: t("accountLogin"), attrs: { for: "login-name" } }), login,
                register ? el("p", { className: "auth-hint", text: t("accountLoginHint"), attrs: { id: "login-hint" } }) : null
            ]),
            el("div", { className: "auth-field" }, [
                el("label", { text: t("password"), attrs: { for: "login-password" } }),
                passwordControl(password, "showPasswordAction", "hidePasswordAction"),
                register ? el("p", { className: "auth-hint", text: t("passwordLength"), attrs: { id: "password-hint" } }) : null
            ]),
            confirmation ? el("div", { className: "auth-field" }, [
                el("label", { text: t("passwordConfirmation"), attrs: { for: confirmation.id } }),
                passwordControl(confirmation, "showConfirmationAction", "hideConfirmationAction")
            ]) : null,
            message, submit
        ]);
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (submit.disabled) return;
            var normalizedLogin = login.value.trim().toLowerCase();
            if (!/^[a-z0-9._-]{3,32}$/.test(normalizedLogin)) {
                message.textContent = t("invalidAccountLogin");
                login.focus();
                return;
            }
            if (confirmation && confirmation.value !== password.value) {
                message.textContent = t("passwordMismatch");
                confirmation.focus();
                return;
            }
            submit.disabled = true;
            submit.textContent = t(register ? "registering" : "signingIn");
            message.textContent = "";
            fetch(register ? "/api/web/account" : "/api/web/session/password", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ login: normalizedLogin, password: password.value, language: state.lang })
            }).then(function (response) {
                if (!response.ok) {
                    var messageKey = register ? "registrationFailed" : "credentialsInvalid";
                    if (response.status === 429) messageKey = "tooMany";
                    if (register && response.status === 409) messageKey = "loginTaken";
                    message.textContent = t(messageKey);
                    return;
                }
                password.value = "";
                if (confirmation) confirmation.value = "";
                state.signUp = false;
                return loadSession();
            }).catch(function () {
                message.textContent = t("failed");
            }).finally(function () {
                submit.disabled = false;
                submit.textContent = t(register ? "register" : "passwordSignIn");
            });
        });
        return form;
    }

    function passwordControl(input, showLabel, hideLabel) {
        var visibility = el("button", { type: "button", className: "password-visibility", text: t("showPassword"), attrs: {
            "aria-controls": input.id, "aria-label": t(showLabel)
        } });
        visibility.addEventListener("click", function () {
            var visible = input.type === "password";
            input.type = visible ? "text" : "password";
            visibility.textContent = t(visible ? "hidePassword" : "showPassword");
            visibility.setAttribute("aria-label", t(visible ? hideLabel : showLabel));
        });
        return el("div", { className: "password-control" }, [input, visibility]);
    }

    function telegramButton(connecting) {
        var wrapper = el("div", { className: "tg-login" });
        var button = el("button", { type: "button", className: "action secondary", text: t(connecting ? "connectTelegram" : "signInButton") });
        var message = el("p", { className: "auth-message error", attrs: { role: "status" } });
        wrapper.append(button, message);
        if (!window.Telegram || !window.Telegram.Login) {
            button.disabled = true;
            var script = document.createElement("script");
            script.async = true;
            script.src = "https://telegram.org/js/telegram-widget.js?22";
            script.addEventListener("load", function () { button.disabled = false; });
            script.addEventListener("error", function () { message.textContent = t("widgetMissing"); });
            wrapper.appendChild(script);
        }
        button.addEventListener("click", function () {
            message.textContent = "";
            window.Telegram.Login.auth({ bot_id: state.launch.botId, request_access: "write", lang: state.lang }, function (user) {
                if (!button.isConnected) return;
                if (!user || !user.hash) {
                    message.textContent = t("signInError");
                    return;
                }
                button.disabled = true;
                fetch(connecting ? "/api/web/me/telegram" : "/api/web/session", {
                    method: "POST",
                    credentials: "same-origin",
                    headers: connecting ? { "X-CSRF-Token": state.csrf } : {},
                    body: new URLSearchParams(user)
                }).then(function (response) {
                    if (connecting && response.status === 409) {
                        message.textContent = t("telegramAlreadyLinked");
                        button.disabled = false;
                        return;
                    }
                    if (!response.ok) throw new Error("login failed");
                    return loadSession();
                }).catch(function () {
                    message.textContent = t("signInError");
                    button.disabled = false;
                });
            });
        });
        return wrapper;
    }

    function loadCatalog() {
        if (cache.catalog) return Promise.resolve(cache.catalog);
        return api("/api/web/album").then(function (data) {
            cache.catalog = data;
            return data;
        });
    }

    function loadCollection(id) {
        if (cache.collection && cache.collectionId === id) return Promise.resolve(cache.collection);
        return api("/api/web/album/" + encodeURIComponent(id)).then(function (data) {
            cache.collection = data;
            cache.collectionId = id;
            return data;
        });
    }

    function fillShelf(shelf, profile) {
        if (!profile.ownedUnique) return;
        loadCatalog().then(function (catalog) {
            var featured = catalog.collections.find(function (item) { return item.id === state.albumFocus && item.owned > 0; })
                || catalog.collections.find(function (item) { return item.owned > 0; });
            return featured && shelf.isConnected ? loadCollection(featured.id) : null;
        }).then(function (collection) {
            if (!collection || !shelf.isConnected) return;
            collection.cards.filter(function (item) { return item.owned > 0; }).slice(-2).forEach(function (item) {
                shelf.appendChild(showcase.art(item, true));
            });
        }).catch(function () { /* The album remains available if its preview cannot load. */ });
    }

    function renderHome(view) {
        setStatus(t("home"));
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        api("/api/web/home").then(function (data) {
            if (token !== state.renderToken) return;
            state.profile = data.profile;
            var words = showcase.words(state.lang);
            clear(view);
            view.appendChild(packOpener(view, data.profile));
            var overview = showcase.collectionPreview(state.lang, data.profile,
                showcase.action(words.openAlbum, "#/album", true));
            var free = showcase.freeCardPanel(state.lang, data.freeCard);
            free.button.addEventListener("click", function () {
                claimFreeCard(view, free.button, free.status);
            });
            view.append(free.section, overview.section);
            fillShelf(overview.shelf, data.profile);
        }).catch(function (error) {
            if (token !== state.renderToken || error.code === 401) return;
            clear(view);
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
        if (state.param === "all" || state.query.q || state.query.filter) return renderAlbumIndex(view);
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        loadCatalog().then(function (catalog) {
            if (token !== state.renderToken) return;
            var collection = catalog.collections.find(function (item) { return item.id === state.albumFocus; }) || catalog.collections[0];
            clear(view);
            if (collection) renderCollection(view, collection.id, catalog);
            else view.appendChild(el("p", { className: "muted", text: t("noCollections") }));
        }).catch(function (error) {
            if (token !== state.renderToken || error.code === 401) return;
            clear(view);
            view.appendChild(errorCard(error, renderView));
        });
    }

    function renderAlbumIndex(view) {
        setStatus(t("album"));
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        loadCatalog().then(function (data) {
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

    function renderCollection(view, id, overview) {
        setStatus(t("collectionLabel"));
        var token = ++state.renderToken;
        var collectionId = id || state.param;
        if (!collectionId) {
            view.appendChild(errorCard({ code: 404 }, function () { go("album"); }));
            return;
        }
        view.appendChild(loadingCard());
        Promise.all([loadCollection(collectionId), overview || loadCatalog()]).then(function (responses) {
            if (token !== state.renderToken) return;
            var data = responses[0];
            state.albumFocus = data.id;
            clear(view);
            var rarities = RARITIES.filter(function (rarity) {
                return data.cards.some(function (c) { return rarityKey(c.rarity) === rarity; });
            });
            var chips = [{ id: "all", label: t("filterAll") }].concat(rarities.map(function (rarity) {
                return { id: rarity, label: t("rarity" + rarity.charAt(0).toUpperCase() + rarity.slice(1)) };
            }));
            var results = el("div", { className: "collection-results" });
            var tools = el("details", { className: "sc-album-extra" }, [
                el("summary", { text: t("filterGroup") }),
                el("div", { className: "toolbar" }, [
                    searchField(t("searchCards"), state.collectionQuery, function (value) {
                        state.collectionQuery = value;
                        updateCollectionResults();
                    }),
                    filterChips(chips, state.collectionRarity, function (id) {
                        state.collectionRarity = id;
                        updateCollectionResults();
                    })
                ])
            ]);
            tools.open = Boolean(state.collectionQuery || state.collectionRarity !== "all");
            var count = el("p", { className: "muted small", attrs: { role: "status", "aria-live": "polite" } });
            tools.appendChild(count);
            var words = showcase.words(state.lang);
            view.appendChild(showcase.album(state.lang, responses[1], data,
                showcase.action(words.collections, "#/album/all", true), results, tools));
            if (data.completed) view.appendChild(notice(t("completed")));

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
                    results.appendChild(el("div", { className: "sc-album-grid" }, showcase.ownedFirst(shown).map(cardTile)));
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

    function cardTile(card) {
        return showcase.collectionCard(state.lang, card,
            el("a", { href: "#/card/" + encodeURIComponent(card.id) }));
    }

    function cardBack() {
        return showcase.back(false);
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
            if (data.owned <= 0) {
                view.appendChild(title(t("lockedCard")));
                view.appendChild(el("div", { className: "locked-detail" }, [cardBack()]));
                return;
            }
            view.appendChild(title(data.name));
            var figure = el("figure", { className: "detail-art" }, [img(data.image, data.name)]);
            var facts = el("dl", { className: "facts" }, [
                el("dt", { text: t("collectionLabel") }),
                el("dd", {}, [el("a", { href: "#/collection/" + encodeURIComponent(data.collectionId), text: data.collectionName })]),
                el("dt", { text: t("rarity") }),
                el("dd", {}, [el("span", { className: "rarity rarity-" + rarityKey(data.rarity), text: data.rarityLabel + " " + (data.rarityEmoji || "") })]),
                el("dt", { text: t("ownedLabel") }),
                el("dd", { text: t("ownedTimes", { count: data.owned }) })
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
                    shareCardButton(data)
                ])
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

    function shareCardButton(cardData) {
        var button = el("button", { type: "button", className: "action secondary", text: t("actionShare") });
        var actions = el("div", { className: "share-actions" });
        button.addEventListener("click", function () {
            button.disabled = true;
            api("/api/web/cards/" + encodeURIComponent(cardData.id) + "/share").then(function (data) {
                if (!actions.isConnected) return;
                var copy = el("input", { type: "url", attrs: { readonly: "readonly", "aria-label": t("shareLink") } });
                copy.value = data.url;
                copy.addEventListener("focus", function () { copy.select(); });
                clear(actions);
                actions.appendChild(el("div", { className: "button-row" }, [
                    el("a", {
                        className: "action secondary",
                        href: "https://t.me/share/url?url=" + encodeURIComponent(data.url),
                        text: t("shareTelegram")
                    }),
                    el("a", { className: "action secondary", href: data.url, text: t("shareLink"), attrs: { target: "_blank", rel: "noopener" } })
                ]));
                if (navigator.clipboard) {
                    var copyButton = el("button", { type: "button", className: "action secondary", text: t("copyShareLink") });
                    copyButton.addEventListener("click", function () {
                        navigator.clipboard.writeText(data.url).then(function () {
                            setStatus(t("shareCopied"));
                        }).catch(function () { copy.focus(); });
                    });
                    actions.appendChild(copyButton);
                }
                actions.appendChild(copy);
                actions.querySelector("a").focus();
            }).catch(function (error) {
                if (!actions.isConnected) return;
                setStatus(errorText(error));
                button.disabled = false;
            });
        });
        actions.appendChild(button);
        return actions;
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
        if (state.packResult) {
            drawPackResult(view, state.packResult);
            return;
        }
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        api("/api/web/home").then(function (data) {
            if (token !== state.renderToken) return;
            state.profile = data.profile;
            clear(view);
            view.appendChild(packOpener(view, data.profile));
        }).catch(function (error) {
            if (token !== state.renderToken || error.code === 401) return;
            clear(view);
            view.appendChild(errorCard(error, renderView));
        });
    }

    function packOpener(view, profile) {
        var words = showcase.words(state.lang);
        var status = el("p", { className: "sc-pack-status", attrs: { role: "status" } });
        var action = showcase.action(profile.packs > 0 ? t("openPack") : words.shop,
            profile.packs > 0 ? null : "#/shop");
        if (profile.packs > 0) action.addEventListener("click", function () { openPack(view, action, status); });
        return showcase.opener({ locale: state.lang, packs: profile.packs, action: action, status: status });
    }

    function openPack(view, button, status) {
        if (state.packBusy) return;
        var session = state.sessionEpoch;
        var token = state.renderToken;
        state.packBusy = true;
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.textContent = t("opening");
        status.textContent = "";
        api("/api/web/pack", { method: "POST", body: { operationId: pendingOperation("pack") } })
            .then(function (result) {
                clearOperation("pack");
                if (state.auth !== "ready" || state.sessionEpoch !== session) return;
                var current = state.renderToken === token;
                if (result.status === "no_packs") {
                    state.packResult = null;
                    if (current) renderView();
                    return;
                }
                invalidateCollection();
                state.packResult = result;
                if (result.progress && result.progress.length) state.albumFocus = result.progress[0].collectionId;
                if (current && state.route === "pack") drawPackResult(view, result);
                else if (current) go("pack");
            })
            .catch(function (error) {
                if (error.code !== 401) status.textContent = errorText(error) + " " + t("packPending");
            })
            .finally(function () {
                state.packBusy = false;
                button.disabled = false;
                button.removeAttribute("aria-busy");
                button.textContent = t("openPack");
            });
    }

    function drawPackResult(view, result) {
        clear(view);
        setStatus(t("packOpened"));
        var words = showcase.words(state.lang);
        var again = null;
        if (result.remainingPacks > 0) {
            again = el("button", { type: "button", className: "sc-inline", text: t("openAnother") });
            again.addEventListener("click", function () {
                state.packResult = null;
                renderView();
            });
        }
        var completed = el("div", {}, completedNotes(result.completedCollections));
        view.appendChild(showcase.reveal(state.lang, result, showcase.action(words.inAlbum, "#/album"), again, completed));
        view.focus({ preventScroll: true });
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
        var token = state.renderToken;
        var label = button.textContent;
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.textContent = t("claiming");
        status.textContent = "";
        api("/api/web/freecard", { method: "POST", body: { operationId: pendingOperation("freecard") } })
            .then(function (result) {
                clearOperation("freecard");
                if (token !== state.renderToken) return;
                if (result.status !== "claimed" || !result.card) {
                    if (state.route === "home") return renderView();
                    drawFreeCard(view, { freeCard: { available: false, nextAvailableAt: result.nextAvailableAt } });
                    return;
                }
                cache.catalog = null;
                cache.collection = null;
                cache.collectionId = null;
                state.profile = null;
                if (state.route === "home") {
                    window.history.pushState(null, "", "#/freecard");
                    readRoute();
                    renderNav();
                    view.dataset.screen = state.route;
                    window.scrollTo(0, 0);
                }
                drawFreeCardResult(view, result);
            })
            .catch(function (error) {
                button.disabled = false;
                button.removeAttribute("aria-busy");
                button.textContent = label;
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

    /** Free-text dialog for a refund reason or an answer to support. */
    function promptAction(headingText, bodyText, placeholder, confirmLabel, onSubmit) {
        var heading = el("h2", { text: headingText, attrs: { id: "prompt-title" } });
        var area = el("textarea", {
            className: "textarea",
            attrs: { rows: "3", placeholder: placeholder, "aria-label": placeholder }
        });
        var cancel = el("button", { type: "button", className: "action secondary", text: t("meltCancel") });
        var confirm = el("button", { type: "button", className: "action", text: confirmLabel });
        confirm.disabled = true;
        var dialog = el("dialog", { className: "confirm-dialog", attrs: { "aria-labelledby": "prompt-title" } }, [
            heading,
            el("p", { className: "muted", text: bodyText }),
            area,
            el("div", { className: "button-row" }, [confirm, cancel])
        ]);
        area.addEventListener("input", function () {
            confirm.disabled = area.value.trim().length === 0;
        });
        dialog.addEventListener("close", function () {
            dialog.remove();
        });
        cancel.addEventListener("click", function () {
            dialog.close();
        });
        confirm.addEventListener("click", function () {
            var value = area.value.trim();
            dialog.close();
            if (value) onSubmit(value);
        });
        document.body.appendChild(dialog);
        if (typeof dialog.showModal === "function") {
            dialog.showModal();
        } else {
            dialog.setAttribute("open", "open");
        }
        area.focus();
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
            invalidateCollection();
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
            invalidateCollection();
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
                invalidateCollection();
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

    function marketHash(tab, page) {
        return "#/market?tab=" + encodeURIComponent(tab) + "&page=" + page;
    }

    function renderMarket(view, message) {
        setStatus(t("market"));
        var tab = ["browse", "mine", "offers"].indexOf(state.query.tab) === -1 ? "browse" : state.query.tab;
        var page = parseInt(state.query.page || "0", 10);
        if (isNaN(page) || page < 0) page = 0;
        var token = ++state.renderToken;
        clear(view);
        view.appendChild(loadingCard());
        api("/api/web/market?page=" + page).then(function (data) {
            if (token !== state.renderToken) return;
            drawMarket(view, data, tab, message || "");
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    function drawMarket(view, market, tab, message) {
        clear(view);
        view.appendChild(title(t("market")));
        var status = el("p", {
            className: "notice",
            attrs: { role: "status", "aria-live": "polite" },
            text: message || ""
        });
        if (!message) status.hidden = true;
        view.appendChild(status);
        view.appendChild(el("div", { className: "chips", attrs: { role: "tablist" } }, [
            marketTab("browse", t("tabBrowse"), tab),
            marketTab("mine", t("tabMine"), tab),
            marketTab("offers", t("tabOffers"), tab)
        ]));
        if (tab === "browse") drawMarketBrowse(view, market);
        else if (tab === "mine") drawMarketMine(view, market);
        else drawMarketOffers(view, market);
    }

    function marketTab(id, label, active) {
        var button = el("button", {
            type: "button",
            className: "chip" + (id === active ? " is-active" : ""),
            text: label,
            attrs: {
                role: "tab",
                "aria-selected": id === active ? "true" : "false",
                "data-market-tab": id
            }
        });
        button.addEventListener("click", function () {
            window.location.hash = marketHash(id, 0);
        });
        return button;
    }

    function listingRow(item, actions) {
        return el("li", { className: "craft-row" }, [
            img(item.card.image, item.card.name, "craft-thumb"),
            el("div", { className: "craft-info" }, [
                el("span", { className: "craft-name", text: item.card.name }),
                el("span", { className: "craft-meta" }, [
                    el("span", { className: "rarity rarity-" + rarityKey(item.card.rarity), text: item.card.rarityLabel }),
                    document.createTextNode(" · " + formatDate(item.createdAt))
                ])
            ]),
            el("div", { className: "row-actions" }, actions)
        ]);
    }

    function drawMarketBrowse(view, market) {
        view.appendChild(el("p", { className: "muted small", text: t("marketHint") }));
        if (market.browse.items.length === 0) {
            view.appendChild(card([
                el("h2", { text: t("noListings") }),
                el("a", { className: "action", href: "#/album", text: t("openAlbum") })
            ]));
        } else {
            view.appendChild(el("ul", { className: "craft-list" }, market.browse.items.map(function (item) {
                var actions = [];
                if (market.myListings.length > 0) {
                    var button = el("button", { type: "button", className: "action row-action", text: t("offer") });
                    button.addEventListener("click", function () {
                        offerPicker(item, market.myListings, view);
                    });
                    actions.push(button);
                }
                return listingRow(item, actions);
            })));
            if (market.myListings.length === 0) {
                view.appendChild(el("p", { className: "muted small", text: t("offerNeedsListing") }));
            }
            view.appendChild(pager(market.browse.page, market.browse.totalPages, "browse"));
        }
    }

    function drawMarketMine(view, market) {
        view.appendChild(el("p", { className: "muted small", text: t("marketMineHint") }));
        if (market.myListings.length === 0) {
            view.appendChild(card([el("h2", { text: t("noListings") })]));
        } else {
            view.appendChild(el("ul", { className: "craft-list" }, market.myListings.map(function (item) {
                var button = el("button", { type: "button", className: "action secondary row-action", text: t("tradeReturn") });
                button.addEventListener("click", function () {
                    returnListing(view, item, button);
                });
                return listingRow(item, [button]);
            })));
        }
        var duplicates = market.duplicates || [];
        if (duplicates.length === 0) return;
        view.appendChild(el("h2", { text: t("duplicatesToList") }));
        view.appendChild(el("ul", { className: "craft-list" }, duplicates.map(function (item) {
            var button = el("button", { type: "button", className: "action row-action", text: t("listCard") });
            button.addEventListener("click", function () {
                confirmAction(
                    t("listOneTitle"),
                    t("listOneBody", { name: item.card.name, quantity: item.quantity, left: item.quantity - 1 }),
                    t("listConfirm"),
                    function () { listCard(view, item, button); }
                );
            });
            return el("li", { className: "craft-row" }, [
                img(item.card.image, item.card.name, "craft-thumb"),
                el("div", { className: "craft-info" }, [
                    el("span", { className: "craft-name", text: item.card.name }),
                    el("span", { className: "craft-meta", text: t("marketMeta", { quantity: item.quantity }) })
                ]),
                button
            ]);
        })));
    }

    function drawMarketOffers(view, market) {
        view.appendChild(el("p", { className: "muted small", text: t("marketOffersHint") }));
        var offers = (market.incomingOffers || []).concat(market.outgoingOffers || []);
        if (offers.length === 0) {
            view.appendChild(card([el("h2", { text: t("noOffers") })]));
            return;
        }
        view.appendChild(el("ul", { className: "craft-list" }, offers.map(function (offer) {
            var meta = el("span", { className: "craft-meta", text: offer.status.toLowerCase() + " · " + formatDate(offer.createdAt) });
            var label = el("span", { className: "craft-name", text: offer.offeredCard.name + " ⇄ " + offer.targetCard.name });
            var actions = [];
            if (offer.canRespond) {
                var accept = el("button", { type: "button", className: "action row-action", text: t("acceptOffer") });
                accept.addEventListener("click", function () {
                    respondOffer(view, offer, "accept", accept);
                });
                var reject = el("button", { type: "button", className: "action secondary row-action", text: t("rejectOffer") });
                reject.addEventListener("click", function () {
                    respondOffer(view, offer, "reject", reject);
                });
                actions.push(accept, reject);
            } else {
                actions.push(el("span", { className: "muted small", text: t("offerOutgoing") }));
            }
            return el("li", { className: "craft-row" }, [
                img(offer.offeredCard.image, offer.offeredCard.name, "craft-thumb"),
                el("div", { className: "craft-info" }, [label, meta]),
                el("div", { className: "row-actions" }, actions)
            ]);
        })));
    }

    function pager(page, totalPages, tab) {
        var wrap = el("div", { className: "button-row pager" });
        var prev = el("button", { type: "button", className: "action secondary", text: t("prevPage") });
        var next = el("button", { type: "button", className: "action secondary", text: t("nextPage") });
        if (page <= 0) prev.disabled = true;
        if (page >= totalPages - 1) next.disabled = true;
        prev.addEventListener("click", function () {
            window.location.hash = marketHash(tab, Math.max(0, page - 1));
        });
        next.addEventListener("click", function () {
            window.location.hash = marketHash(tab, Math.min(totalPages - 1, page + 1));
        });
        wrap.appendChild(prev);
        wrap.appendChild(next);
        wrap.appendChild(el("span", { className: "muted small", text: t("pageOf", { page: page + 1, total: totalPages }) }));
        return wrap;
    }

    function listCard(view, item, button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        api("/api/web/market/listings", {
            method: "POST",
            body: { operationId: pendingOperation("market-list:" + item.card.id), cardId: item.card.id }
        }).then(function (result) {
            if (result.status !== "listed") {
                renderMarket(view, result.status === "no_duplicate" ? t("noDuplicateListing") : t("listingNotFound"));
                return;
            }
            clearOperation("market-list:" + item.card.id);
            invalidateCollection();
            renderMarket(view, t("listedNotice", { name: item.card.name }));
        }).catch(function (error) {
            button.disabled = false;
            button.removeAttribute("aria-busy");
            if (error.code === 401) return;
            renderMarket(view, errorText(error));
        });
    }

    function returnListing(view, item, button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        api("/api/web/market/listings/" + encodeURIComponent(item.id) + "/return", { method: "POST", body: {} })
            .then(function (result) {
                if (result.status !== "returned") {
                    renderMarket(view, t("listingNotFound"));
                    return;
                }
                invalidateCollection();
                renderMarket(view, t("listingReturned", { name: item.card.name }));
            })
            .catch(function (error) {
                button.disabled = false;
                button.removeAttribute("aria-busy");
                if (error.code === 401) return;
                renderMarket(view, errorText(error));
            });
    }

    function offerPicker(target, myListings, view) {
        var select = el("select", { className: "select" }, myListings.map(function (listing) {
            var option = el("option", { text: listing.card.name, attrs: { value: listing.id } });
            return option;
        }));
        var heading = el("h2", { text: t("offerPickerTitle"), attrs: { id: "offer-title" } });
        var note = el("p", { className: "muted", text: t("offerPickerNote", {
            offered: myListings[0] ? myListings[0].card.name : "",
            target: target.card.name
        }) });
        var cancel = el("button", { type: "button", className: "action secondary", text: t("meltCancel") });
        var confirm = el("button", { type: "button", className: "action", text: t("offerConfirm") });
        var dialog = el("dialog", { className: "confirm-dialog", attrs: { "aria-labelledby": "offer-title" } }, [
            heading,
            note,
            el("label", { className: "field" }, [
                el("span", { className: "muted small", text: t("offerPickerTitle") }),
                select
            ]),
            el("div", { className: "button-row" }, [confirm, cancel])
        ]);
        select.addEventListener("change", function () {
            var chosen = myListings.find(function (listing) { return listing.id === select.value; });
            note.textContent = t("offerPickerNote", {
                offered: chosen ? chosen.card.name : "",
                target: target.card.name
            });
        });
        dialog.addEventListener("close", function () { dialog.remove(); });
        cancel.addEventListener("click", function () { dialog.close(); });
        confirm.addEventListener("click", function () {
            var offeredId = select.value;
            dialog.close();
            sendOffer(view, target, offeredId);
        });
        document.body.appendChild(dialog);
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "open");
        select.focus();
    }

    function sendOffer(view, target, offeredListingId) {
        api("/api/web/market/offers", {
            method: "POST",
            body: {
                operationId: pendingOperation("market-offer:" + target.id + ":" + offeredListingId),
                targetListingId: target.id,
                offeredListingId: offeredListingId
            }
        }).then(function (result) {
            clearOperation("market-offer:" + target.id + ":" + offeredListingId);
            if (result.status !== "pending") {
                renderMarket(view, t("offerFailed"));
                return;
            }
            invalidateCollection();
            renderMarket(view, t("offerSent"));
        }).catch(function (error) {
            if (error.code === 401) return;
            renderMarket(view, errorText(error));
        });
    }

    function respondOffer(view, offer, action, button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        api("/api/web/market/offers/" + encodeURIComponent(offer.id) + "/" + action, { method: "POST", body: {} })
            .then(function (result) {
                invalidateCollection();
                if (result.status !== "accepted" && result.status !== "rejected") {
                    renderMarket(view, t("listingNotFound"));
                    return;
                }
                renderMarket(view, action === "accept" ? t("offerAccepted") : t("offerRejected"));
            })
            .catch(function (error) {
                button.disabled = false;
                button.removeAttribute("aria-busy");
                if (error.code === 401) return;
                renderMarket(view, errorText(error));
            });
    }

    /** Album, craft and trade read models change with every inventory transfer. */
    function invalidateCollection() {
        cache.catalog = null;
        cache.collection = null;
        cache.collectionId = null;
        state.profile = null;
    }

    function shopBotLink() {
        var username = state.launch && state.launch.botUsername;
        if (!username) return null;
        return el("a", {
            className: "action secondary",
            href: "https://t.me/" + encodeURIComponent(username),
            text: t("openTelegram"),
            attrs: { target: "_blank", rel: "noopener" }
        });
    }

    function renderShop(view, message) {
        setStatus(t("shop"));
        var token = ++state.renderToken;
        clear(view);
        view.appendChild(loadingCard());
        api("/api/web/shop").then(function (data) {
            if (token !== state.renderToken) return;
            drawShop(view, data, message || "");
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    function drawShop(view, shop, message) {
        clear(view);
        view.appendChild(title(t("shop")));
        var status = el("p", {
            className: "notice",
            attrs: { role: "status", "aria-live": "polite" },
            text: message
        });
        if (!message) status.hidden = true;
        view.appendChild(status);
        view.appendChild(el("p", { className: "muted small", text: t("shopHint") }));
        view.appendChild(card([
            el("h2", { text: t("shopAvailable", { count: shop.availablePacks }) }),
            el("p", { className: "muted small", text: "Telegram Stars · XTR" })
        ]));
        if (shop.telegramConnected === false) {
            view.appendChild(notice(t("telegramForStars")));
            view.appendChild(el("a", { className: "action secondary", href: "#/settings", text: t("settings") }));
            return;
        }
        view.appendChild(el("ul", { className: "craft-list" }, (shop.bundles || []).map(function (bundle) {
            var button = el("button", {
                type: "button",
                className: "action row-action",
                text: t("buyForStars", { stars: bundle.stars })
            });
            button.addEventListener("click", function () {
                sendInvoice(view, bundle, button);
            });
            return el("li", { className: "craft-row" }, [
                el("span", { className: "shop-icon", text: "🎁", attrs: { "aria-hidden": "true" } }),
                el("div", { className: "craft-info" }, [
                    el("span", { className: "craft-name", text: t("paymentPacks", { packs: bundle.packs, stars: bundle.stars }) }),
                    el("span", { className: "craft-meta", text: shop.currency })
                ]),
                button
            ]);
        })));
        var actions = [el("button", {
            type: "button",
            className: "action secondary",
            text: t("refresh")
        })];
        actions[0].addEventListener("click", function () {
            renderShop(view);
        });
        var link = shopBotLink();
        if (link) actions.push(link);
        view.appendChild(el("div", { className: "button-row" }, actions));
    }

    function sendInvoice(view, bundle, button) {
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        api("/api/web/shop/invoice", { method: "POST", body: { packs: bundle.packs } })
            .then(function (result) {
                state.profile = null;
                renderShop(view, t("invoiceSent", { packs: result.packs, stars: result.stars }));
            })
            .catch(function (error) {
                button.disabled = false;
                button.removeAttribute("aria-busy");
                if (error.code === 401) return;
                renderShop(view, error.code === 400 || error.code === 502 ? t("invoiceFailed") : errorText(error));
            });
    }

    function supportStatus(status) {
        var map = {
            pending: t("supportPending"),
            info: t("supportInfo"),
            processing: t("supportProcessing"),
            refunded: t("supportRefunded"),
            rejected: t("supportRejected")
        };
        return map[status] || status;
    }

    function renderSupport(view, message) {
        setStatus(t("support"));
        var token = ++state.renderToken;
        clear(view);
        view.appendChild(loadingCard());
        api("/api/web/support").then(function (data) {
            if (token !== state.renderToken) return;
            drawSupport(view, data, message || "");
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            if (error.code === 401) return;
            view.appendChild(errorCard(error, renderView));
        });
    }

    function drawSupport(view, support, message) {
        clear(view);
        view.appendChild(title(t("support")));
        var status = el("p", {
            className: "notice",
            attrs: { role: "status", "aria-live": "polite" },
            text: message
        });
        if (!message) status.hidden = true;
        view.appendChild(status);
        view.appendChild(el("p", { className: "muted small", text: t("supportHint") }));
        var payments = support.payments || [];
        if (payments.length === 0) {
            view.appendChild(card([
                el("h2", { text: t("noPayments") }),
                el("p", { className: "muted", text: t("noPaymentsHint") }),
                el("a", { className: "action", href: "#/shop", text: t("backToShop") })
            ]));
            return;
        }
        view.appendChild(el("ul", { className: "craft-list" }, payments.map(function (payment) {
            var meta = formatDate(payment.createdAt) + " · " + supportStatus(payment.status);
            if (payment.requestStatus) meta += " · " + supportStatus(payment.requestStatus);
            var info = [
                el("span", { className: "craft-name", text: t("paymentPacks", { packs: payment.packs, stars: payment.stars }) }),
                el("span", { className: "craft-meta", text: meta })
            ];
            if (payment.adminMessage && (payment.requestStatus === "info" || payment.requestStatus === "rejected")) {
                var label = payment.requestStatus === "info"
                    ? t("supportQuestion") + ": "
                    : t("supportDecision") + ": ";
                info.push(el("span", { className: "support-question", text: label + payment.adminMessage }));
            }
            var actions = [];
            if (payment.requestStatus === "info" && payment.requestId) {
                var answer = el("button", { type: "button", className: "action row-action", text: t("answerSupport") });
                answer.addEventListener("click", function () {
                    promptAction(
                        t("answerSupport"),
                        payment.adminMessage || t("supportQuestion"),
                        t("supportAnswerPrompt"),
                        t("answerSupport"),
                        function (text) { answerSupport(view, payment, text); }
                    );
                });
                actions.push(answer);
            } else if (payment.status === "completed" && !payment.requestStatus) {
                var refund = el("button", { type: "button", className: "action secondary row-action", text: t("requestRefund") });
                refund.addEventListener("click", function () {
                    promptAction(
                        t("requestRefund"),
                        t("refundPrompt"),
                        t("refundReason"),
                        t("requestRefund"),
                        function (text) { requestRefund(view, payment, text); }
                    );
                });
                actions.push(refund);
            }
            return el("li", { className: "craft-row" }, [
                el("span", { className: "shop-icon", text: "⭐", attrs: { "aria-hidden": "true" } }),
                el("div", { className: "craft-info" }, info),
                actions.length ? el("div", { className: "row-actions" }, actions) : null
            ]);
        })));
    }

    function requestRefund(view, payment, reason) {
        api("/api/web/support", {
            method: "POST",
            body: { paymentId: payment.paymentId, reason: reason }
        }).then(function (result) {
            if (result.status === "submitted") {
                renderSupport(view, t("refundSent"));
            } else if (result.status === "already_submitted") {
                renderSupport(view, t("refundExists"));
            } else {
                renderSupport(view, t("refundNotRefundable"));
            }
        }).catch(function (error) {
            if (error.code === 401) return;
            renderSupport(view, errorText(error));
        });
    }

    function answerSupport(view, payment, answer) {
        api("/api/web/support/" + encodeURIComponent(payment.requestId) + "/answer", {
            method: "POST",
            body: { answer: answer }
        }).then(function (result) {
            renderSupport(view, result.status === "answered" ? t("supportAnswerSent") : t("supportAnswerFailed"));
        }).catch(function (error) {
            if (error.code === 401) return;
            renderSupport(view, errorText(error));
        });
    }

    function renderXp(view) {
        setStatus(t("xp"));
        var token = ++state.renderToken;
        var page = Math.max(0, Number.parseInt(state.query.page, 10) || 0);
        view.appendChild(loadingCard());
        api("/api/web/xp?page=" + Math.min(page, 2147483647)).then(function (history) {
            if (token !== state.renderToken) return;
            clear(view);
            view.appendChild(title(t("xp")));
            view.appendChild(card([stat(String(history.xp), t("statXp"))]));
            if (!history.items.length) {
                view.appendChild(notice(t("noHistory")));
                return;
            }
            var list = el("ul", { className: "xp-history" });
            history.items.forEach(function (item) {
                var source = {
                    pack: "sourcePack", free_card: "sourceFree", legacy_pack: "sourceLegacyPack",
                    legacy_baseline: "sourceLegacyBaseline", random_trade: "sourceTrade",
                    random_trade_return: "sourceTrade", market_trade: "sourceMarket",
                    market_return: "sourceMarket", market_expiry_return: "sourceMarket"
                }[item.source] || "sourceInventory";
                list.appendChild(el("li", { className: "panel" }, [
                    el("a", { href: "#/card/" + encodeURIComponent(item.card.id), text: item.card.name }),
                    el("p", { className: "muted small", text: t(source) + " · " +
                        (item.receivedAt ? formatDate(item.receivedAt) : t("acquisitionDateUnknown")) }),
                    el("p", { text: "×" + item.quantity + " · " + (item.quantity * item.xpEach) + " XP" })
                ]));
            });
            view.appendChild(list);
            view.appendChild(el("div", { className: "button-row" }, [
                history.page > 0 ? el("a", { className: "action secondary", href: "#/xp?page=" + (history.page - 1), text: t("prevPage") }) : null,
                history.page + 1 < history.totalPages ? el("a", { className: "action secondary", href: "#/xp?page=" + (history.page + 1), text: t("nextPage") }) : null
            ]));
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            view.appendChild(errorCard(error, renderView));
        });
    }

    function renderSettings(view) {
        var token = ++state.renderToken;
        view.appendChild(loadingCard());
        api("/api/web/session").then(function (data) {
            if (token !== state.renderToken) return;
            state.profile = data.profile;
            state.csrf = data.csrfToken;
            clear(view);
            showSettings(view, data.profile);
        }).catch(function (error) {
            if (token !== state.renderToken) return;
            clear(view);
            view.appendChild(errorCard(error, renderView));
        });
    }

    function showSettings(view, profile) {
        setStatus(t("settings"));
        view.appendChild(title(t("settings")));
        if (profile) {
            view.appendChild(card([
                el("h2", { text: t("settingsAccount") }),
                el("dl", { className: "facts" }, [
                    el("dt", { text: t(profile.telegramConnected ? "settingsTelegram" : "playerName") }),
                    el("dd", { text: profile.firstName + (profile.username ? " @" + profile.username : "") }),
                    el("dt", { text: t("settingsSince") }),
                    el("dd", { text: formatDate(profile.createdAt) })
                ]),
                !profile.telegramConnected && state.launch.botId ? telegramButton(true) : null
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
            el("h2", { text: t("reminders") }),
            profile.notifications.mode === "paused" ? notice(t("pausedUntil", { time: formatDate(profile.notifications.snoozedUntil) })) : null,
            filterChips([
                { id: "on", label: t("remindersOn") },
                { id: "10h", label: t("pause10") },
                { id: "1d", label: t("pause24") },
                { id: "3d", label: t("pause72") },
                { id: "off", label: t("remindersOff") }
            ], profile.notifications.mode, updateReminders, false)
        ]));
    }

    function updateReminders(mode, group) {
        var buttons = Array.from(group.querySelectorAll("button"));
        buttons.forEach(function (button) { button.disabled = true; });
        api("/api/web/me/notifications", { method: "PATCH", body: { mode: mode } }).then(function () {
            if (group.isConnected) renderView();
        }).catch(function (error) {
            if (!group.isConnected) return;
            setStatus(errorText(error));
            buttons.forEach(function (button) { button.disabled = false; });
        });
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

    function filterChips(chips, active, onChange, optimistic) {
        var group = el("div", { className: "chips", attrs: { role: "group", "aria-label": t("filterGroup") } });
        chips.forEach(function (chip) {
            var button = el("button", {
                type: "button",
                className: "chip" + (active === chip.id ? " is-active" : ""),
                text: chip.label,
                attrs: { "aria-pressed": active === chip.id ? "true" : "false" }
            });
            button.addEventListener("click", function () {
                onChange(chip.id, group);
                if (optimistic === false) return;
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
        var button = document.getElementById("logout");
        button.disabled = true;
        api("/api/web/session", { method: "DELETE" }).then(function () {
            signedOut();
            state.route = "home";
            window.location.hash = "#/home";
            renderChrome();
            renderView();
            setStatus(t("signedOut"));
        }).catch(function (error) {
            setStatus(errorText(error));
        }).finally(function () {
            button.disabled = false;
        });
    }

    function rememberRef() {
        var params = new URLSearchParams(window.location.search);
        var ref = (params.get("ref") || "").trim().toLowerCase();
        if (/^[a-z0-9_-]{1,64}$/.test(ref)) {
            var secure = window.location.protocol === "https:" ? "; Secure" : "";
            document.cookie = "purrrfolio_ref=" + encodeURIComponent(ref) +
                "; Path=/; Max-Age=600; SameSite=Lax" + secure;
        }
        if (params.has("ref")) {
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
                if (data.profile.language) {
                    state.lang = data.profile.language === "ru" ? "ru" : "en";
                }
                renderChrome();
                renderView();
            });
    }

    function onRouteChange() {
        document.querySelector(".sc-menu").open = false;
        readRoute();
        if (state.route === "album") {
            state.albumQuery = state.query.q || "";
            state.albumFilter = state.query.filter || "all";
        }
        if (state.route === "collection" || state.route === "album") {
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

    document.getElementById("logout").addEventListener("click", logout);
    window.addEventListener("hashchange", onRouteChange);

    rememberRef();
    readRoute();
    state.booted = true;
    boot();
})();
