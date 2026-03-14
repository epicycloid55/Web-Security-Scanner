import json
import sys
import requests
from urllib.parse import urlparse, parse_qs, urlencode, urlunparse

PAYLOAD = "<script>alert('xss')</script>"

def test_xss(url: str, timeout: int = 8):
    parsed = urlparse(url)
    qs = parse_qs(parsed.query)

    result = {
        "vulnerable": False,
        "tested_params": list(qs.keys()),
        "findings": [],
        "notes": "Heuristic reflected check only. False positives/negatives possible."
    }

    if not qs:
        return result

    for param in qs:
        test_params = qs.copy()
        test_params[param] = PAYLOAD
        new_query = urlencode(test_params, doseq=True)
        test_url = urlunparse(parsed._replace(query=new_query))

        try:
            res = requests.get(test_url, timeout=timeout, allow_redirects=True)
            if PAYLOAD in res.text:
                result["vulnerable"] = True
                result["findings"].append({
                    "param": param,
                    "payload": PAYLOAD,
                    "url": test_url,
                    "indicator": "payload_reflected"
                })
        except Exception:
            continue

    return result

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python xss_check.py <url>", file=sys.stderr)
        sys.exit(1)

    url = sys.argv[1]
    out = test_xss(url)
    print(json.dumps(out, ensure_ascii=False))