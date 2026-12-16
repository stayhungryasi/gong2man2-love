"""매일 밤 9시(KST) 대기열(queue/)의 다음 회차를 공개하고 텔레그램 채널에 알린다.
시크릿: TELEGRAM_BOT_TOKEN (사용자가 직접 설정). TELEGRAM_CHAT_ID는 선택(없으면 기본 채널)."""
import json, os, shutil, sys, urllib.parse, urllib.request, datetime

KST = datetime.timezone(datetime.timedelta(hours=9))

def main():
    q = json.load(open("queue/queue.json", encoding="utf-8"))
    if not q:
        print("대기 중인 회차 없음"); return 0
    ep = q.pop(0)
    no = ep["no"]; fn = f"{no:03d}.md"
    shutil.move(f"queue/{fn}", f"episodes/{fn}")
    d = json.load(open("episodes.json", encoding="utf-8"))
    ep["date"] = datetime.datetime.now(KST).strftime("%Y-%m-%d")
    d["episodes"].append({"no": no, "title": ep["title"], "date": ep["date"], "excerpt": ep.get("excerpt", "")})
    json.dump(d, open("episodes.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    json.dump(q, open("queue/queue.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    with open(os.environ.get("GITHUB_OUTPUT", "/dev/null"), "a") as f:
        f.write(f"no={no}\n")
    print("공개:", no, ep["title"])
    return 0

def notify(no):
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    chat = os.environ.get("TELEGRAM_CHAT_ID") or "-1001703338799"
    if not token:
        print("TELEGRAM_BOT_TOKEN 없음: 텔레그램 발송 건너뜀"); return
    d = json.load(open("episodes.json", encoding="utf-8"))
    e = next(x for x in d["episodes"] if x["no"] == int(no))
    link = f'{d["site_url"].rstrip("/")}/read.html?n={no}'
    text = f'📖 {d["title"]} {no}화. {e["title"]}\n\n{e.get("excerpt","")}\n\n👉 {link}'
    data = urllib.parse.urlencode({"chat_id": chat, "text": text}).encode()
    import time, urllib.error
    for attempt in range(4):
        try:
            print(urllib.request.urlopen(f"https://api.telegram.org/bot{token}/sendMessage", data, timeout=30).read()[:80])
            return
        except urllib.error.HTTPError:
            raise
        except (urllib.error.URLError, ConnectionError, TimeoutError) as err:
            print(f"연결 오류, 재시도 {attempt + 1}/4: {err}")
            if attempt == 3:
                raise
            time.sleep(15 * (attempt + 1))

if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "notify":
        notify(sys.argv[2])
    else:
        sys.exit(main())
