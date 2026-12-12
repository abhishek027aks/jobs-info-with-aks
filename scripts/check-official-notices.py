"""Track recruitment and exam notices from official sources."""
import json
import os
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from xml.etree import ElementTree
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, quote, unquote, urlencode, urljoin, urlsplit
from urllib.request import Request, urlopen

HOST = "vidhansabha.bihar.gov.in"
UP_POLICE = "https://www.uppbpb.gov.in/Home/Notice"
SBI = "https://sbi.bank.in/web/careers/current-openings"
SSC = "https://ssc.gov.in/api/general-website/portal/notice-boards?" + urlencode({
    "page": 1, "limit": 50, "contentType": "notice-boards", "key": "createdAt",
    "order": "DESC", "isAttachment": "true", "language": "english",
    "attributes": "id,headline,examId,contentType,redirectUrl,startDate,endDate,language,createdAt",
})
RRB_HOST = "rrb.indianrailways.gov.in"
RRB_ZONES = ("chandigarh", "chennai", "mumbai", "patna", "prayagraj")
ISRO = "https://www.isro.gov.in/Careers.html"
SOURCES = (
    f"https://{HOST}/Recruitment%20Advertisment.html",
    f"https://{HOST}/Recruitment%20Notice.html",
    "https://nta.ac.in/NoticeBoardArchive",
    "https://www.upsc.gov.in/active-examinations/",
    "https://www.upsc.gov.in/rss-feed",
    UP_POLICE,
    SBI,
    SSC,
    *(f"https://{RRB_HOST}/{zone}" for zone in RRB_ZONES),
    ISRO,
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
        self.anchor_title = None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.nta_title = None
        if tag == "content":
            self.in_title = True
            self.nta_title = []
        if tag == "a":
            attributes = dict(attrs)
            self.href = attributes.get("href")
            self.anchor_title = attributes.get("title")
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
        if source_host == RRB_HOST:
            self.add_railway_notice(url, title)
        if url.scheme == "https" and url.netloc == source_host and len(title) >= 15:
            organization = ""
            if source_host == HOST and path.lower().startswith("/pdf/recruitment/") and path.lower().endswith(".pdf"):
                organization = "Bihar Vidhan Sabha"
            if source_host == "nta.ac.in" and path.startswith("/Download/Notice/Notice_") and path.endswith(".pdf") and self.nta_title:
                organization = "National Testing Agency"
            if source_host == "www.upsc.gov.in" and path.startswith("/active-examinations/") and path != "/active-examinations/":
                organization = "UPSC"
            if self.source == UP_POLICE and path.startswith("/FilesUploaded/Notice/") and path.lower().endswith(".pdf"):
                organization = "UP Police Recruitment and Promotion Board"
                title = title.removesuffix("[ Notice Board ]").strip()
            if self.source == ISRO and re.fullmatch(r"/[A-Za-z0-9_-]*Recruitment[A-Za-z0-9_-]*\.html", path, re.I):
                organization = "ISRO"
                title = " ".join((self.anchor_title or title).split()).removesuffix("Read More").strip()
            if organization:
                address = f"https://{source_host}{quote(path)}"
                key = f"{address}#{title}" if self.source == ISRO else address
                self.entries[key] = {"title": title, "url": address, "organization": organization}
        self.href = None

    def add_railway_notice(self, url, title):
        zone = urlsplit(self.source).path.strip("/")
        params = parse_qs(url.query)
        dated = re.fullmatch(r"\((\d{2}/\d{4})\)\s+(.+?)\s*\((\d{2}-\d{2}-\d{4})\)", title)
        if (url.scheme != "https" or url.netloc != RRB_HOST or url.path != "/getdata"
                or params.get("loc") != [zone] or not dated or params.get("cenum") != [dated[1]]):
            return
        try:
            published = datetime.strptime(dated[3], "%d-%m-%Y").date().isoformat()
        except ValueError:
            return
        key = f"{self.source}#{dated[1]}:{dated[2]}:{published}"
        self.entries[key] = {
            # Link to the public board where the notice is listed. Direct links can be session-dependent.
            "title": f"CEN {dated[1]} — {dated[2]}", "url": self.source,
            "organization": f"RRB {zone.title()}", "published": published,
        }


def parse_ssc(payload):
    entries = {}
    for notice in json.loads(payload)["data"]:
        title = " ".join(notice["headline"].split())
        published = datetime.fromisoformat(notice["createdAt"]).date().isoformat()
        for attachment in notice.get("attachments") or []:
            path = attachment["path"].replace("\\", "/")
            if title and re.fullmatch(r"uploads/masterData/NoticeBoards/[^/]+\.pdf", path, re.I):
                address = f"https://ssc.gov.in/api/attachment/{quote(path)}"
                entries[address] = {"title": title, "url": address, "organization": "SSC", "published": published}
    return entries


def parse_sbi(html):
    entries = {}
    for card in re.split(r'<div class="card">', html)[1:]:
        reference = re.search(r'data-articleid="(CRPD/[^"]+)"', card)
        heading = re.search(r'<p>([^<>]+)', card)
        deadline = re.search(r'LAST DATE TO APPLY\s*:?\s*(\d{2}[-./]\d{2}[-./]\d{4})', card, re.I)
        if not (reference and heading and deadline):
            continue
        closing = re.sub(r'[-./]', '-', deadline.group(1))
        try:
            closing = datetime.strptime(closing, "%d-%m-%Y").date().isoformat()
        except ValueError:
            continue
        for link in re.finditer(r'<a\b[^>]*\bhref="([^"]+)"[^>]*>', card, re.I):
            address = urlsplit(unescape(link.group(1)))
            if (address.scheme != "https" or address.netloc != "recruitment.sbi.bank.in"
                    or not re.fullmatch(r"/[a-z0-9-]+/apply/?", address.path, re.I)):
                continue
            url = address._replace(query="", fragment="").geturl()
            title = " ".join(unescape(heading.group(1)).split())
            entries[url] = {"title": f"{title} · {reference.group(1)}", "url": url,
                            "organization": "State Bank of India", "deadline": closing}
            break
    return entries

def parse_entries(source, html):
    if source == SSC:
        return parse_ssc(html)
    if source == SBI:
        return parse_sbi(html)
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


def fetch_entries(source):
    source_host = urlsplit(source).netloc
    # These sites can time out during TLS negotiation, so bound and retry connections.
    if source == SBI or source_host == RRB_HOST:
        result = subprocess.run(["curl", "--fail", "--silent", "--show-error", "--location",
                                 "--proto", "=https", "--proto-redir", "=https",
                                 "--connect-timeout", "8", "--max-time", "15",
                                 "--retry", "2", "--retry-all-errors", "--retry-max-time", "35",
                                 "--max-filesize", "10000000",
                                 "--write-out", "\n%{url_effective}", source],
                                check=True, capture_output=True, timeout=55)
        html, final_url = result.stdout.rsplit(b"\n", 1)
        if urlsplit(final_url.decode()).netloc != source_host:
            raise ValueError("Unexpected source host")
        return parse_entries(source, html.decode("utf-8", errors="replace"))

    request = Request(source, headers={"User-Agent": "JobsInfoWithAKS-OfficialNotices/1.0"})
    with urlopen(request, timeout=30) as response:
        if urlsplit(response.url).netloc != urlsplit(source).netloc:
            raise ValueError("Unexpected source host")
        html = response.read(10_000_001)
        if len(html) > 10_000_000:
            raise ValueError("Source response too large")
        return parse_entries(source, html.decode(response.headers.get_content_charset() or "utf-8", errors="replace"))

def main():
    seen = json.loads(STATE.read_text(encoding="utf-8")) if STATE.exists() else {}
    feed = json.loads(FEED.read_text(encoding="utf-8"))
    additions = []
    today = datetime.now(timezone(timedelta(hours=5, minutes=30))).date().isoformat()
    recent = (datetime.fromisoformat(today) - timedelta(days=14)).date().isoformat()
    failures = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        checks = {source: pool.submit(fetch_entries, source) for source in SOURCES}
    for source, check in checks.items():
        try:
            entries = check.result()
            if not entries:
                raise ValueError("No notices found. The source format may have changed.")
            previous = set(seen.get(source, []))
            additions.extend({**entry, "id": key} for key, entry in entries.items()
                             if key not in previous and entry.get("deadline", today) >= today
                             and (source in seen or source == SBI or recent <= entry.get("published", "") <= today))
            seen[source] = sorted(previous | entries.keys())
            print(f"Checked {source}: {len(entries)} official documents")
        except (OSError, ValueError, LookupError, ElementTree.ParseError, subprocess.SubprocessError) as error:
            failures.append(source)
            print(f"::warning::Source check failed for {source.split('?')[0]}: {error}")
    if summary := os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(summary, "a", encoding="utf-8") as report:
            report.write(f"Official sources available: {len(SOURCES) - len(failures)}/{len(SOURCES)}. "
                         f"New notices: {len(additions)}.\n")
    if len(failures) == len(SOURCES):
        raise SystemExit("All sources unavailable. Keeping the previous feed.")
    additions.sort(key=lambda item: item.get("published", today), reverse=True)
    unique = {item.get("id", item["url"]): item for item in feed}
    unique.update((item["id"], item) for item in additions)
    ordered = list(dict.fromkeys([item.get("id", item["url"]) for item in additions + feed]))
    STATE.write_text(json.dumps(seen, indent=2) + "\n", encoding="utf-8")
    FEED.write_text(json.dumps([unique[url] for url in ordered[:50]], ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Discovered {len(additions)} new source entries")


if __name__ == "__main__":
    main()
