import os
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup, WebAppInfo
from telegram.ext import Application, CommandHandler, ContextTypes

BOT_TOKEN = os.environ.get("BOT_TOKEN")
WEBAPP_URL = os.environ.get("WEBAPP_URL", "https://yourname.github.io/monopoly-myanmar/webapp/")

logging.basicConfig(level=logging.INFO)

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    keyboard = [[
        InlineKeyboardButton(
            "🎲 ဂိမ်းစတင်ရန် / Start Game",
            web_app=WebAppInfo(url=WEBAPP_URL)
        )
    ]]
    await update.message.reply_text(
        "မြန်မာမိုနိုပိုလီဂိမ်းမှ ကြိုဆိုပါသည်!\n"
        "Welcome to Myanmar Monopoly!\n\n"
        "အောက်ပါခလုတ်ကို နှိပ်၍ ဂိမ်းစတင်ပါ။\n"
        "Tap the button below to start.",
        reply_markup=InlineKeyboardMarkup(keyboard)
    )

async def help_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text(
        "/start ကိုပို့၍ ဂိမ်းဖွင့်ပါ။\n"
        "Send /start to open the game."
    )

def main():
    app = Application.builder().token(BOT_TOKEN).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("help", help_cmd))
    app.run_polling()

if __name__ == "__main__":
    main()