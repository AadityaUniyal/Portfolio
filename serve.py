from http.server import HTTPServer, SimpleHTTPRequestHandler
import socketserver
import sys

class CustomHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def log_message(self, format, *args):
        pass

class ReusableServer(HTTPServer):
    allow_reuse_address = True

if __name__ == '__main__':
    ports = [3000, 3001, 8080]
    httpd = None
    for p in ports:
        try:
            httpd = ReusableServer(('127.0.0.1', p), CustomHandler)
            print(f"PORTFOLIO_SERVER_STARTED: http://127.0.0.1:{p}")
            sys.stdout.flush()
            break
        except Exception as e:
            continue
    if httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            httpd.server_close()
    else:
        print("ERROR: Could not bind to ports 3000, 3001, or 8080")
