"""Shows the finished site on this computer at http://localhost:4175"""
import sys
from fnmatch import fnmatch
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


SITE = Path(__file__).parent / "site"


def rules():
    """The security lines from site/_headers, so anything they would block shows up here too."""
    found, path = [], ""
    for line in (SITE / "_headers").read_text().splitlines():
        if line.strip() and not line.startswith(("#", " ")):
            path = line.strip()
        elif line.startswith(" ") and path.startswith("/"):
            name, value = line.strip().split(": ", 1)
            if name not in ("Cache-Control", "Strict-Transport-Security"):  # always fresh here, and not https
                found.append((path, name, value))
    return found


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        """Opens /forklift as well as /forklift.html, as Cloudflare does."""
        file = super().translate_path(path)
        return file + ".html" if not Path(file).exists() and Path(file + ".html").exists() else file

    def send_error(self, code, message=None, explain=None):
        page = Path(self.directory) / "404.html"
        if code != 404 or not page.exists():
            return super().send_error(code, message, explain)
        body = page.read_bytes()
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        for path, name, value in rules():
            if fnmatch(self.path, path):
                self.send_header(name, value)
        super().end_headers()


class Server(ThreadingHTTPServer):
    request_queue_size = 128  # the default of 5 drops requests on image-heavy pages


Server(("127.0.0.1", 4175), partial(Handler, directory=str(SITE))).serve_forever()
