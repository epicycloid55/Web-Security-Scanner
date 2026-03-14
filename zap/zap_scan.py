import time
import sys
import requests

ZAP_HOST = "http://localhost:8080"
API_KEY = "" 

def start_active_scan(target):
    print(f"[+] Starting active scan for {target}")
    scan_url = f"{ZAP_HOST}/JSON/ascan/action/scan/"
    params = {
        "url": target,
        "recurse": True,
        "inScopeOnly": False
    }
    if API_KEY:
        params["apikey"] = API_KEY

    response = requests.get(scan_url, params=params)
    scan_id = response.json().get("scan")
    return scan_id

def check_status(scan_id):
    while True:
        time.sleep(5)
        status_url = f"{ZAP_HOST}/JSON/ascan/view/status/"
        params = {"scanId": scan_id}
        if API_KEY:
            params["apikey"] = API_KEY

        response = requests.get(status_url, params=params)
        status = int(response.json().get("status"))
        print(f"[+] Scan progress: {status}%")
        if status >= 100:
            break

def get_alerts(target):
    alerts_url = f"{ZAP_HOST}/JSON/core/view/alerts/"
    params = {"baseurl": target}
    if API_KEY:
        params["apikey"] = API_KEY

    response = requests.get(alerts_url, params=params)
    return response.json().get("alerts")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python zap_scan.py <target_url>")
        sys.exit(1)

    target = sys.argv[1]
    scan_id = start_active_scan(target)
    check_status(scan_id)
    alerts = get_alerts(target)

    print(f"[+] Scan completed. Found {len(alerts)} alerts.")
    for alert in alerts:
        print(f"- {alert['alert']} (Risk: {alert['risk']})")
