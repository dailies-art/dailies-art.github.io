// wk <w> <h> <url> <out.png> <waitms> <jsfile|-> [timeout s]  : runs a page in WebKit, prints console/errors + the JS result
import Cocoa
import WebKit
setvbuf(stdout, nil, _IOLBF, 0)
let a = CommandLine.arguments
let w = Double(a[1])!, h = Double(a[2])!, url = URL(string: a[3])!, out = a[4], wait = Double(a[5])! / 1000
let js = a[6] == "-" ? "return ''" : try! String(contentsOfFile: a[6], encoding: .utf8)
let limit = a.count > 7 ? Double(a[7])! : 120
let iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1"
class D: NSObject, WKNavigationDelegate, WKScriptMessageHandler, WKUIDelegate {
  var web: WKWebView!, win: NSWindow!
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
    let t = "\(m.body)"
    if t.hasPrefix("!size ") { let p = t.split(separator: " ").compactMap { Double($0) }; win.setContentSize(NSSize(width: p[0], height: p[1])); web.frame = NSRect(x: 0, y: 0, width: p[0], height: p[1]); return }
    if t.hasPrefix("!snap ") { let n = String(t.dropFirst(6)); web.takeSnapshot(with: nil) { i, e in if let i = i, let d = i.tiffRepresentation, let b = NSBitmapImageRep(data: d), let p = b.representation(using: .png, properties: [:]) { try? p.write(to: URL(fileURLWithPath: n)) } }; return }
    print("LOG", t) }
  func webViewWebContentProcessDidTerminate(_ v: WKWebView) { print("CRASH web process ended"); exit(3) }
  func webView(_ v: WKWebView, didFail n: WKNavigation!, withError e: Error) { print("FAIL", e) }
  func webView(_ v: WKWebView, didFinish n: WKNavigation!) {
    if started { return }; started = true
    DispatchQueue.main.asyncAfter(deadline: .now() + wait) {
      self.web.callAsyncJavaScript(js, arguments: [:], in: nil, in: .page) { r in
        switch r { case .success(let v): print("RESULT", v); case .failure(let e): print("JSERR", (e as NSError).userInfo) }
        self.web.takeSnapshot(with: nil) { i, e in
          if let i = i, let t = i.tiffRepresentation, let b = NSBitmapImageRep(data: t), let p = b.representation(using: .png, properties: [:]) { try? p.write(to: URL(fileURLWithPath: out)) } else { print("SNAP", e as Any) }
          exit(0) } } } }
  func webView(_ v: WKWebView, decidePolicyFor r: WKNavigationResponse, decisionHandler: @escaping (WKNavigationResponsePolicy) -> Void) { if let h = r.response as? HTTPURLResponse, h.statusCode >= 400 { print("HTTP \(h.statusCode)"); exit(4) }; decisionHandler(.allow) }
  var started = false
}
let app = NSApplication.shared; app.setActivationPolicy(.accessory)
let d = D(), cfg = WKWebViewConfiguration()
cfg.websiteDataStore = .nonPersistent()
cfg.mediaTypesRequiringUserActionForPlayback = []
let inj = """
(()=>{const L=m=>{try{webkit.messageHandlers.q.postMessage(String(m).slice(0,700))}catch(e){}};
addEventListener('error',e=>L('ERROR '+e.message+' @'+e.lineno+':'+e.colno+' '+(e.error&&e.error.stack||'').slice(0,300)));
addEventListener('unhandledrejection',e=>L('REJECT '+(e.reason&&(e.reason.stack||e.reason.message)||e.reason)));
window.__cv=[];window.__gls=[];
const gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){const c=gc.call(this,t,o);if(!this.__t){this.__t=1;__cv.push(new WeakRef(this))}if(c&&/webgl/.test(t)&&!__gls.includes(c))__gls.push(c);return c};
for(const n of ['setPointerCapture','releasePointerCapture']){const o=Element.prototype[n];Element.prototype[n]=function(i){if(i>=900)return;return o.call(this,i)}}
for(const k of ['error','warn']){const o=console[k];console[k]=(...a)=>{L(k+' '+a.join(' '));o.apply(console,a)}}
\(w < 600 ? "Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5});Object.defineProperty(window,'devicePixelRatio',{get:()=>3});const mm=window.matchMedia.bind(window);window.matchMedia=q=>/hover: ?none|pointer: ?coarse/.test(q)?mm('all'):mm(q);" : "")
})();
"""
cfg.userContentController.addUserScript(WKUserScript(source: inj, injectionTime: .atDocumentStart, forMainFrameOnly: false))
cfg.userContentController.add(d, name: "q")
d.web = WKWebView(frame: NSRect(x: 0, y: 0, width: w, height: h), configuration: cfg)
if w < 600 { d.web.customUserAgent = iphone }
d.web.navigationDelegate = d
let s = Selector(("_setWindowOcclusionDetectionEnabled:"))
if d.web.responds(to: s) { typealias F = @convention(c) (AnyObject, Selector, Bool) -> Void; unsafeBitCast(d.web.method(for: s), to: F.self)(d.web, s, false) }
d.win = NSWindow(contentRect: NSRect(x: 0, y: 0, width: w, height: h), styleMask: [.borderless], backing: .buffered, defer: false)
d.win.contentView = d.web; d.win.alphaValue = 0.01; d.win.ignoresMouseEvents = true
d.win.orderBack(nil)
d.web.load(URLRequest(url: url))
DispatchQueue.main.asyncAfter(deadline: .now() + limit) { print("TIMEOUT"); exit(2) }
app.run()
