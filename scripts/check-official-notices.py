"""Track new PDF notices on selected official Bihar Vidhan Sabha recruitment pages."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, unquote, urljoin, urlsplit
from urllib.request import Request, urlopen

HOST = "vidhansabha.bihar.gov.in"
SOURCES = (
    f"https://{HOST}/Recruitment%20Advertisment.html",
    f"https://{HOST}/Recruitment%20Notice.html",
)
FEED = Path("official-notices.json")
STATE = Path("scripts/official-notices-seen.json")


class Notices(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source
        self.entries = {}
        self.href = None
        self.words = []

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            self.href = dict(attrs).get("href")
            self.words = []

    def handle_data(self, data):
        if self.href:
            self.words.append(data)

    def handle_endtag(self, tag):
        if tag != "a" or not self.href:
            return
        url = urlsplit(urljoin(self.source, self.href))
        title = " ".join("".join(self.words).split()).lstrip("* ").strip()
        path = unquote(url.path)
        if (url.scheme == "https" and url.netloc == HOST
                and path.lower().startswith("/pdf/recruitment/")
                and path.lower().endswith(".pdf") and len(title) >= 15):
            address = f"https://{HOST}{quote(path)}"
            self.entries[address] = {
                "title": title, "url": address, "organization": "Bihar Vidhan Sabha"
            }
        self.href = None


def main():
    seen = json.loads(STATE.read_text(encoding="utf-8")) if STATE.exists() else {}
    feed = json.loads(FEED.read_text(encoding="utf-8"))
    additions = []
    failures = []
    for source in SOURCES:
        try:
            request = Request(source, headers={"User-Agent": "JobsInfoWithAKS-OfficialNotices/1.0"})
            with urlopen(request, timeout=30) as response:
                if urlsplit(response.url).netloc != HOST:
                    raise ValueError("Unexpected source host")
                html = response.read(2_000_001)
                if len(html) > 2_000_000:
                    raise ValueError("Source response too large")
                parser = Notices(source)
                parser.feed(html.decode(response.headers.get_content_charset() or "utf-8", errors="replace"))
            if not parser.entries:
                raise ValueError("No notices found. The source format may have changed.")
            previous = set(seen.get(source, []))
            if source in seen:
                additions.extend(entry for url, entry in parser.entries.items() if url not in previous)
            seen[source] = sorted(previous | parser.entries.keys())
            print(f"Checked {source}: {len(parser.entries)} official documents")
        except (OSError, ValueError, LookupError) as error:
            failures.append(source)
            print(f"Source check failed for {source}: {error}")
    if failures:
        raise SystemExit("Source check incomplete. Keeping the previous feed.")
    unique = {item["url"]: item for item in additions + feed}
    STATE.write_text(json.dumps(seen, indent=2) + "\n", encoding="utf-8")
    FEED.write_text(json.dumps(list(unique.values())[:50], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Discovered {len(additions)} new source entries")


if __name__ == "__main__":
    main()
