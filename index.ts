import { Bot } from "grammy";

// 🔐 توکن و آیدی
const BOT_TOKEN = "8480367445:AAH8TqtK73c9x7UUq5GmLQRguJLT7n5QI9U";
const ADMIN_IDS = [8144260222];

console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━");
console.log("🔧 شروع راه‌اندازی ربات...");
console.log(`📝 توکن: ${BOT_TOKEN.substring(0, 20)}...`);
console.log(`👥 ادمین: ${ADMIN_IDS[0]}`);
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

let bot: Bot;

try {
    console.log("1️⃣ در حال ساخت Bot instance...");
    bot = new Bot(BOT_TOKEN);
    console.log("✅ Bot instance ساخته شد\n");
} catch (error) {
    console.error("❌ خطا در ساخت Bot:", error);
    process.exit(1);
}

// ذخیره وضعیت
const userStates = new Map<number, string>();

// منوها
const mainMenu = {
    reply_markup: {
        inline_keyboard: [
            [
                { text: "🗣️ نظرات و پیشنهادات", callback_data: "feedback" },
                { text: "🐛 گزارش مشکلات", callback_data: "report_problem" }
            ],
            [{ text: "📺 سفارش انیمه", callback_data: "order_anime" }],
            [{ text: "ℹ️ راهنما", callback_data: "help" }]
        ]
    }
};

const problemSubMenu = {
    reply_markup: {
        inline_keyboard: [
            [
                { text: "📥 مشکل دانلود", callback_data: "problem_download" },
                { text: "💳 مشکل اشتراک", callback_data: "problem_subscription" }
            ],
            [{ text: "🔙 بازگشت", callback_data: "back_main" }]
        ]
    }
};

const welcomeMessage = `🌟 *سلام به ربات پشتیبانی انیمه لند خوش آمدید* 🌟

لطفاً از دکمه‌های زیر استفاده کنید:`;

// ثبت handler برای /start
console.log("2️⃣ در حال ثبت handler برای /start...");
bot.command("start", async (ctx) => {
    const userId = ctx.from?.id;
    console.log(`\n🎯 دستور /start از کاربر ${userId} دریافت شد`);

    if (userId) {
        userStates.delete(userId);
    }

    try {
        await ctx.reply(welcomeMessage, {
            parse_mode: "Markdown",
            ...mainMenu
        });
        console.log(`✅ منو به کاربر ${userId} ارسال شد\n`);
    } catch (error) {
        console.error("❌ خطا در ارسال منو:", error);
    }
});
console.log("✅ Handler برای /start ثبت شد\n");

// ثبت handler برای callback
console.log("3️⃣ در حال ثبت handler برای callback queries...");
bot.on("callback_query:data", async (ctx) => {
    const data = ctx.callbackQuery.data;
    const userId = ctx.from.id;

    console.log(`\n🔘 Callback "${data}" از ${userId}`);

    if (ADMIN_IDS.includes(userId)) {
        await ctx.answerCallbackQuery("شما ادمین هستید");
        return;
    }

    try {
        await ctx.answerCallbackQuery();

        switch (data) {
            case "feedback":
                userStates.set(userId, "feedback");
                await ctx.editMessageText(
                    "💬 *نظر، انتقاد یا پیشنهاد خود را بنویسید:*",
                    { parse_mode: "Markdown" }
                );
                break;

            case "report_problem":
                await ctx.editMessageText(
                    "🐛 *نوع مشکل را انتخاب کنید:*",
                    { parse_mode: "Markdown", ...problemSubMenu }
                );
                break;

            case "problem_download":
                userStates.set(userId, "problem_download");
                await ctx.editMessageText(
                    "📥 *مشکل دانلود*\n\nجزئیات مشکل را بنویسید:\n• نام انیمه\n• قسمت\n• خطا\n• مرورگر",
                    { parse_mode: "Markdown" }
                );
                break;

            case "problem_subscription":
                userStates.set(userId, "problem_subscription");
                await ctx.editMessageText(
                    "💳 *مشکل اشتراک*\n\nاطلاعات را بنویسید:\n• ایمیل\n• کد تراکنش\n• تاریخ",
                    { parse_mode: "Markdown" }
                );
                break;

            case "order_anime":
                userStates.set(userId, "order_anime");
                await ctx.editMessageText(
                    "📺 *سفارش انیمه*\n\nنام و قسمت انیمه را بنویسید.",
                    { parse_mode: "Markdown" }
                );
                break;

            case "help":
                await ctx.editMessageText(
                    `ℹ️ *راهنما:*\n\n1️⃣ دکمه مناسب را انتخاب کنید\n2️⃣ جزئیات را بنویسید\n3️⃣ منتظر پاسخ باشید\n\n⏰ پاسخگویی 24 ساعته`,
                    { parse_mode: "Markdown", ...mainMenu }
                );
                break;

            case "back_main":
                userStates.delete(userId);
                await ctx.editMessageText(welcomeMessage, {
                    parse_mode: "Markdown",
                    ...mainMenu
                });
                break;
        }

        console.log(`✅ Callback پردازش شد\n`);
    } catch (error) {
        console.error(`❌ خطا در callback:`, error);
    }
});
console.log("✅ Handler برای callbacks ثبت شد\n");

// ثبت handler برای پیام‌ها
console.log("4️⃣ در حال ثبت handler برای پیام‌های متنی...");
bot.on("message:text", async (ctx) => {
    const userId = ctx.from.id;
    const text = ctx.message.text;

    console.log(`\n📨 پیام از ${userId}: "${text}"`);

    if (text.startsWith("/") || ADMIN_IDS.includes(userId)) {
        console.log("⏭️ پیام نادیده گرفته شد\n");
        return;
    }

    const username = ctx.from.username || "بدون_یوزرنیم";
    const firstName = ctx.from.first_name || "کاربر";
    const userState = userStates.get(userId) || "عمومی";

    let requestType = "💬 پیام عمومی";
    if (userState === "feedback") requestType = "🗣️ نظرات";
    else if (userState === "problem_download") requestType = "📥 مشکل دانلود";
    else if (userState === "problem_subscription") requestType = "💳 مشکل اشتراک";
    else if (userState === "order_anime") requestType = "📺 سفارش انیمه";

    const adminMessage = `
━━━━━━━━━━━━━━━━━━━━
${requestType}

👤 ${firstName}
🆔 @${username}
🔢 \`${userId}\`
📅 ${new Date().toLocaleString('fa-IR')}

💬 ${text}
━━━━━━━━━━━━━━━━━━━━`;

    for (const adminId of ADMIN_IDS) {
        try {
            await bot.api.sendMessage(adminId, adminMessage, {
                parse_mode: "Markdown"
            });
            console.log(`✅ ارسال به ادمین ${adminId}`);
        } catch (error: any) {
            console.error(`❌ خطا در ارسال به ${adminId}:`, error.message);
        }
    }

    userStates.delete(userId);

    await ctx.reply(
        "✅ *پیام شما ثبت شد!*\n\nبه زودی پاسخ می‌دهیم 😊",
        { parse_mode: "Markdown", ...mainMenu }
    );

    console.log(`✅ تایید ارسال شد\n`);
});
console.log("✅ Handler برای پیام‌ها ثبت شد\n");

// مدیریت خطا
bot.catch((err) => {
    console.error("\n❌❌❌ خطای ربات:");
    console.error(err.error);
    console.error(err.error.stack);
    console.log("");
});

// شروع ربات
console.log("5️⃣ در حال اتصال به Telegram API...");
console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

bot.api.getMe()
    .then((botInfo) => {
        console.log("✅ اتصال به API موفق!");
        console.log(`🤖 نام ربات: ${botInfo.first_name}`);
        console.log(`📝 یوزرنیم: @${botInfo.username}`);
        console.log(`🆔 آیدی ربات: ${botInfo.id}`);
        console.log("");

        return bot.start();
    })
    .then(() => {
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.log("🚀 ربات با موفقیت راه‌اندازی شد!");
        console.log("✅ در حال گوش دادن به پیام‌ها...");
        console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
        console.log("💡 حالا در تلگرام به ربات /start بزنید");
        console.log("");
    })
    .catch((error) => {
        console.error("\n━━━━━━━━━━━━━━━━━━━━━━━━━━");
        console.error("❌ خطا در اتصال به تلگرام:");
        console.error(error);
        console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

        if (error.message?.includes("Unauthorized")) {
            console.error("🔴 توکن ربات نامعتبر است!");
            console.error("💡 توکن جدید از @BotFather بگیرید\n");
        } else if (error.message?.includes("ENOTFOUND") || error.message?.includes("ECONNREFUSED")) {
            console.error("🔴 مشکل در اتصال به اینترنت!");
            console.error("💡 VPN فعال کنید یا اتصال را چک کنید\n");
        } else {
            console.error("💡 لطفاً خطای بالا را بررسی کنید\n");
        }

        process.exit(1);
    });