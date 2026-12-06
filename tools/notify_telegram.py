"""새로 추가된 회차를 텔레그램 채널에 알린다.
필요한 저장소 시크릿: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID (사용자가 직접 설정)."""
import json, os, sys, urllib.parse, urllib.request

def main(prev_count: int):
    d = json.load(open("episodes.json", encoding="utf-8"))
    new = d["episodes"][prev_count:]
    token, chat = os.environ["TELEGRAM_BOT_TOKEN"], os.environ["TELEGRAM_CHAT_ID"]
    for e in new:
        link = f'{d.get("site_url","").rstrip("/")}/read.html?n={e["no"]}'
        text = f'📖 {d["title"]} {e["no"]}화. {e["title"]}\n\n{e.get("excerpt","")}\n\n👉 {link}'
        data = urllib.parse.urlencode({"chat_id": chat, "text": text}).encode()
        urllib.request.urlopen(f"https://api.telegram.org/bot{token}/sendMessage", data).read()
        print("sent", e["no"])

if __name__ == "__main__":
    main(int(sys.argv[1]))
