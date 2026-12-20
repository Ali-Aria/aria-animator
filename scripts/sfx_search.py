"""List CC0 audio candidates. Verify each description page before use."""
import argparse
import json
import sys
import urllib.parse
import urllib.request


def fetch(url):
    request = urllib.request.Request(url, headers={
        "User-Agent": "AriaAnimator/2.0 (https://github.com/Ali-Aria/aria-animator)"})
    with urllib.request.urlopen(request, timeout=15) as response:
        return json.load(response)


def openverse(query):
    params = urllib.parse.urlencode(dict(q=query, license="cc0", page_size=10))
    data = fetch("https://api.openverse.org/v1/audio/?" + params)
    for item in data["results"]:
        if item.get("license") == "cc0" and item.get("foreign_landing_url") and item.get("url"):
            yield dict(title=item.get("title"), license="CC0",
                       page=item["foreign_landing_url"], url=item["url"])


def candidates(query):
    params = dict(action="query", format="json", generator="search", gsrnamespace=6,
                  gsrsearch=query + " filetype:audio filelicense:cc-zero", gsrlimit=10,
                  prop="imageinfo", iiprop="url|mime|extmetadata")
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    data = fetch(url)
    if "error" in data:
        raise RuntimeError(data["error"]["info"])
    for page in data.get("query", {}).get("pages", {}).values():
        for info in page.get("imageinfo", []):
            license_id = info.get("extmetadata", {}).get("LicenseShortName", {}).get("value", "")
            if license_id in ("CC0", "CC0 1.0") and info["mime"].startswith("audio/"):
                yield dict(title=page["title"], license=license_id,
                           page=info["descriptionurl"], url=info["url"])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query")
    query = parser.parse_args().query
    results = []
    for search in (openverse, candidates):
        try:
            results = list(search(query))
            if results:
                break
        except (OSError, RuntimeError, ValueError, KeyError) as error:
            print(f"{search.__name__}: {error}", file=sys.stderr)
    if not results:
        print("No verified candidates. Use bundled effects.", file=sys.stderr)
    print(json.dumps(results, ensure_ascii=False, indent=2))
