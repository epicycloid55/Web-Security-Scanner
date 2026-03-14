import json
import sys
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse

def crawl_links(url: str, limit: int = 20, timeout: int = 8):
    visited = set()
    links = []

    try:
        res = requests.get(url, timeout=timeout, allow_redirects=True)
        soup = BeautifulSoup(res.text, "html.parser")

        domain = urlparse(url).netloc

        for tag in soup.find_all("a", href=True):
            href = tag["href"]
            full_url = urljoin(url, href)
            parsed = urlparse(full_url)

            if parsed.scheme not in ("http", "https"):
                continue
            if parsed.netloc != domain:
                continue

            # normalize fragment
            normalized = parsed._replace(fragment="").geturl()

            if normalized not in visited:
                visited.add(normalized)
                links.append(normalized)

            if len(links) >= limit:
                break
    except Exception:
        pass

    return links

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python crawler.py <url> [limit]", file=sys.stderr)
        sys.exit(1)

    url = sys.argv[1]
    limit = 20
    if len(sys.argv) >= 3:
        try:
            limit = int(sys.argv[2])
        except:
            limit = 20

    result = {"seed": url, "links": crawl_links(url, limit=limit)}
    print(json.dumps(result, ensure_ascii=False))