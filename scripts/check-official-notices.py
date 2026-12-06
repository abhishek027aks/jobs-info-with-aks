"""Track new PDF notices on selected official Indian jobs and exam sources."""
import json
from xml.etree import ElementTree
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote, unquote, urljoin, urlsplit
from urllib.request import Request, urlopen

HOST = "vidhansabha.bihar.gov.in"
SOURCES = (
    f"https://{HOST}/Recruitment%20Advertisment.html",
    f"https://{HOST}/Recruitment%20Notice.html",
    "https://nta.ac.in/NoticeBoardArchive",
    "https://www.upsc.gov.in/active-examinations/",
    "https://www.upsc.gov.in/rss-feed",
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
        self.nta_title = None
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.nta_title = None
        if tag == "content":
            self.in_title = True
            self.nta_title = []
        if tag == "a":
            self.href = dict(attrs).get("href")
            self.words = []

    def handle_data(self, data):
        if self.href:
            self.words.append(data)
        if self.in_title:
            self.nta_title.append(data)

    def handle_endtag(self, tag):
        if tag == "content":
            self.in_title = False
        if tag != "a" or not self.href:
            return
        url = urlsplit(urljoin(self.source, self.href))
        title = " ".join("".join(self.words).split()).lstrip("* ").strip()
        path = unquote(url.path)
        source_host = urlsplit(self.source).netloc
        if source_host == "nta.ac.in" and self.nta_title:
            title = " ".join("".join(self.nta_title).split())
        if url.scheme == "https" and url.netloc == source_host and len(title) >= 15:
            organization = ""
            if source_host == HOST and path.lower().startswith("/pdf/recruitment/") and path.lower().endswith(".pdf"):
                organization = "Bihar Vidhan Sabha"
            if source_host == "nta.ac.in" and path.startswith("/Download/Notice/Notice_") and path.endswith(".pdf") and self.nta_title:
                organization = "National Testing Agency"
            if source_host == "www.upsc.gov.in" and path.startswith("/active-examinations/") and path != "/active-examinations/":
                organization = "UPSC"
            if organization:
                address = f"https://{source_host}{quote(path)}"
                self.entries[address] = {"title": title, "url": address, "organization": organization}
        self.href = None


def parse_entries(source, html):
    if source.endswith("/rss-feed"):
        entries = {}
        for item in ElementTree.fromstring(html).findall("./channel/item"):
            address = (item.findtext("link") or "").strip()
            title = (item.findtext("description") or "").strip()
            url = urlsplit(address)
            if url.scheme == "https" and url.netloc == "www.upsc.gov.in" and url.path.startswith("/uploads/") and url.path.endswith(".pdf") and title:
                entries[address] = {"title": title, "url": address, "organization": "UPSC"}
        return entries
    parser = Notices(source)
    parser.feed(html)
    return parser.entries


def main():
    seen = json.loads(STATE.read_text(encoding="utf-8")) if STATE.exists() else {}
    feed = json.loads(FEED.read_text(encoding="utf-8"))
    additions = []
    failures = []
    for source in SOURCES:
        try:
            request = Request(source, headers={"User-Agent": "JobsInfoWithAKS-OfficialNotices/1.0"})
            with urlopen(request, timeout=30) as response:
                if urlsplit(response.url).netloc != urlsplit(source).netloc:
                    raise ValueError("Unexpected source host")
                html = response.read(10_000_001)
                if len(html) > 10_000_000:
                    raise ValueError("Source response too large")
                entries = parse_entries(source, html.decode(response.headers.get_content_charset() or "utf-8", errors="replace"))
            if not entries:
                raise ValueError("No notices found. The source format may have changed.")
            previous = set(seen.get(source, []))
            if source in seen:
                additions.extend(entry for url, entry in entries.items() if url not in previous)
            seen[source] = sorted(previous | entries.keys())
            print(f"Checked {source}: {len(entries)} official documents")
        except (OSError, ValueError, LookupError, ElementTree.ParseError) as error:
            failures.append(source)
            print(f"Source check failed for {source}: {error}")
    if len(failures) == len(SOURCES):
        raise SystemExit("All sources unavailable. Keeping the previous feed.")
    unique = {item["url"]: item for item in additions + feed}
    STATE.write_text(json.dumps(seen, indent=2) + "\n", encoding="utf-8")
    FEED.write_text(json.dumps(list(unique.values())[:50], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Discovered {len(additions)} new source entries")


if __name__ == "__main__":
    main()
