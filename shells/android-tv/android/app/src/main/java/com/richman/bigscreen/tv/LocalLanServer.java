package com.richman.bigscreen.tv;

import android.content.Context;
import android.util.Base64;
import android.util.Log;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 纯 JDK 内置局域网 HTTP + RFC 6455 WebSocket 转发网关（0 三方依赖）。
 * 手机扫码访问 http://<电视IP>:3001/remote 后，由本类直接下发内置 mobile-h5，
 * 并将 /api/* 与 /ws 消息桥接给 WebView 中运行的单一真源 packages/game-core/engine.js。
 */
public class LocalLanServer {
    private static final String TAG = "RichmanLocalLan";
    private static final String WS_MAGIC = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

    public interface BridgeCallback {
        void onHttpRequest(String reqId, String method, String path, String bodyJson, String authHeader);
        void onWsOpen(String connId, String token);
        void onWsMessage(String connId, String text);
        void onWsClose(String connId);
    }

    public final int port;
    private final String mobileHtml;
    private final BridgeCallback callback;
    private final ExecutorService executor = Executors.newCachedThreadPool();
    private final AtomicInteger reqSeq = new AtomicInteger(1);
    private final AtomicInteger wsSeq = new AtomicInteger(1);
    private final ConcurrentHashMap<String, OutputStream> httpPending = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Socket> httpSockets = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, WsClient> wsClients = new ConcurrentHashMap<>();
    private volatile boolean running = false;
    private ServerSocket serverSocket;

    private static class WsClient {
        final Socket socket;
        final OutputStream out;

        WsClient(Socket socket, OutputStream out) {
            this.socket = socket;
            this.out = out;
        }
    }

    public LocalLanServer(Context context, int port, BridgeCallback callback) {
        this.port = port;
        this.callback = callback;
        this.mobileHtml = loadMobileHtml(context);
    }

    private String loadMobileHtml(Context context) {
        try (InputStream is = context.getAssets().open("mobile-h5/index.html");
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[4096];
            int n;
            while ((n = is.read(buf)) != -1) bos.write(buf, 0, n);
            return new String(bos.toByteArray(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            Log.e(TAG, "Failed to load mobile-h5/index.html", e);
            return "<html><body><h1>mobile-h5 资源未同步</h1></body></html>";
        }
    }

    public String getLanIp() {
        String best = "127.0.0.1";
        int bestPrio = 99;
        try {
            Enumeration<NetworkInterface> ifaces = NetworkInterface.getNetworkInterfaces();
            while (ifaces != null && ifaces.hasMoreElements()) {
                NetworkInterface nif = ifaces.nextElement();
                if (!nif.isUp() || nif.isLoopback()) continue;
                Enumeration<InetAddress> addrs = nif.getInetAddresses();
                while (addrs.hasMoreElements()) {
                    InetAddress addr = addrs.nextElement();
                    if (!(addr instanceof Inet4Address) || addr.isLoopbackAddress()) continue;
                    String ip = addr.getHostAddress();
                    if (ip == null || ip.startsWith("169.254.") || ip.startsWith("198.18.")) continue;
                    int prio = ip.startsWith("192.168.") ? 1
                            : ip.startsWith("10.") ? 2
                            : ip.matches("^172\\.(1[6-9]|2\\d|3[01])\\..*") ? 3 : 4;
                    if (prio < bestPrio) {
                        bestPrio = prio;
                        best = ip;
                    }
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "getLanIp error", e);
        }
        return best;
    }

    public void start() {
        if (running) return;
        running = true;
        executor.execute(() -> {
            try {
                serverSocket = new ServerSocket(port, 50, InetAddress.getByName("0.0.0.0"));
                Log.i(TAG, "Local LAN server started on :" + port);
                while (running) {
                    Socket client = serverSocket.accept();
                    executor.execute(() -> handleClient(client));
                }
            } catch (IOException e) {
                if (running) Log.e(TAG, "ServerSocket error", e);
            }
        });
    }

    public void stop() {
        running = false;
        try {
            if (serverSocket != null) serverSocket.close();
        } catch (IOException ignored) {}
        for (WsClient wc : wsClients.values()) {
            try { wc.socket.close(); } catch (IOException ignored) {}
        }
        wsClients.clear();
        for (Socket s : httpSockets.values()) {
            try { s.close(); } catch (IOException ignored) {}
        }
        httpSockets.clear();
        httpPending.clear();
        executor.shutdownNow();
    }

    public void respondHttp(String reqId, int status, String contentType, String bodyText) {
        executor.execute(() -> {
            OutputStream out = httpPending.remove(reqId);
            Socket sock = httpSockets.remove(reqId);
            if (out == null) return;
            try {
                writeHttpResponse(out, status, contentType, bodyText);
            } catch (IOException ignored) {
            } finally {
                if (sock != null) try { sock.close(); } catch (IOException ignored) {}
            }
        });
    }

    public void sendToRemote(String connId, String text) {
        WsClient wc = wsClients.get(connId);
        if (wc == null) return;
        executor.execute(() -> {
            try {
                byte[] frame = encodeWsTextFrame(text);
                synchronized (wc.out) {
                    wc.out.write(frame);
                    wc.out.flush();
                }
            } catch (IOException e) {
                closeRemote(connId);
                callback.onWsClose(connId);
            }
        });
    }

    public void closeRemote(String connId) {
        WsClient wc = wsClients.remove(connId);
        if (wc != null) {
            try { wc.socket.close(); } catch (IOException ignored) {}
        }
    }

    private void handleClient(Socket socket) {
        try {
            BufferedInputStream in = new BufferedInputStream(socket.getInputStream());
            OutputStream out = socket.getOutputStream();

            String headerBlock = readHeaders(in);
            if (headerBlock == null || headerBlock.isEmpty()) {
                socket.close();
                return;
            }

            String[] lines = headerBlock.split("\r\n");
            String[] reqLine = lines[0].split(" ");
            if (reqLine.length < 2) {
                socket.close();
                return;
            }
            String method = reqLine[0].toUpperCase(Locale.ROOT);
            String target = reqLine[1];
            Map<String, String> headers = new HashMap<>();
            for (int i = 1; i < lines.length; i++) {
                int idx = lines[i].indexOf(':');
                if (idx > 0) {
                    headers.put(lines[i].substring(0, idx).trim().toLowerCase(Locale.ROOT),
                            lines[i].substring(idx + 1).trim());
                }
            }

            int qIdx = target.indexOf('?');
            String pathname = qIdx >= 0 ? target.substring(0, qIdx) : target;
            String query = qIdx >= 0 ? target.substring(qIdx + 1) : "";

            String upgrade = headers.getOrDefault("upgrade", "").toLowerCase(Locale.ROOT);
            if ("websocket".equals(upgrade) && "/ws".equals(pathname)) {
                handleWebSocket(socket, in, out, headers, query);
                return;
            }

            if ("GET".equals(method) && ("/".equals(pathname) || "/remote".equals(pathname) || "/index.html".equals(pathname))) {
                writeHttpResponse(out, 200, "text/html; charset=utf-8", mobileHtml);
                socket.close();
                return;
            }

            if ("/health".equals(pathname) || pathname.startsWith("/api/")) {
                int contentLen = 0;
                try {
                    contentLen = Integer.parseInt(headers.getOrDefault("content-length", "0"));
                } catch (NumberFormatException ignored) {}
                String bodyStr = "";
                if (contentLen > 0 && contentLen < 128 * 1024) {
                    byte[] bodyBytes = readExact(in, contentLen);
                    bodyStr = new String(bodyBytes, StandardCharsets.UTF_8);
                }
                String reqId = "and_req_" + reqSeq.getAndIncrement();
                httpPending.put(reqId, out);
                httpSockets.put(reqId, socket);
                callback.onHttpRequest(reqId, method, pathname, bodyStr, headers.getOrDefault("authorization", ""));
                return;
            }

            writeHttpResponse(out, 404, "text/plain; charset=utf-8", "Not Found");
            socket.close();
        } catch (Exception e) {
            try { socket.close(); } catch (IOException ignored) {}
        }
    }

    private void handleWebSocket(Socket socket, InputStream in, OutputStream out, Map<String, String> headers, String query) throws Exception {
        String key = headers.getOrDefault("sec-websocket-key", "").trim();
        String accept = computeAccept(key);
        String handshake = "HTTP/1.1 101 Switching Protocols\r\n"
                + "Upgrade: websocket\r\n"
                + "Connection: Upgrade\r\n"
                + "Sec-WebSocket-Accept: " + accept + "\r\n\r\n";
        out.write(handshake.getBytes(StandardCharsets.US_ASCII));
        out.flush();

        String token = extractQueryParam(query, "token");
        String connId = "and_ws_" + wsSeq.getAndIncrement();
        wsClients.put(connId, new WsClient(socket, out));
        callback.onWsOpen(connId, token);

        try {
            while (running && wsClients.containsKey(connId)) {
                int b0 = in.read();
                if (b0 == -1) break;
                int b1 = in.read();
                if (b1 == -1) break;

                int opcode = b0 & 0x0f;
                boolean masked = (b1 & 0x80) != 0;
                long payloadLen = b1 & 0x7f;

                if (payloadLen == 126) {
                    byte[] ext = readExact(in, 2);
                    payloadLen = ((ext[0] & 0xff) << 8) | (ext[1] & 0xff);
                } else if (payloadLen == 127) {
                    byte[] ext = readExact(in, 8);
                    payloadLen = 0;
                    for (int i = 0; i < 8; i++) payloadLen = (payloadLen << 8) | (ext[i] & 0xff);
                }

                byte[] mask = masked ? readExact(in, 4) : null;
                byte[] payload = readExact(in, (int) payloadLen);
                if (mask != null) {
                    for (int i = 0; i < payload.length; i++) payload[i] = (byte) (payload[i] ^ mask[i % 4]);
                }

                if (opcode == 0x08) { // Close
                    break;
                } else if (opcode == 0x09) { // Ping -> Pong
                    synchronized (out) {
                        out.write(0x8a);
                        out.write(payload.length);
                        out.write(payload);
                        out.flush();
                    }
                } else if (opcode == 0x01) { // Text
                    String text = new String(payload, StandardCharsets.UTF_8);
                    callback.onWsMessage(connId, text);
                }
            }
        } finally {
            wsClients.remove(connId);
            callback.onWsClose(connId);
            try { socket.close(); } catch (IOException ignored) {}
        }
    }

    private String readHeaders(InputStream in) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        int matched = 0;
        int c;
        while ((c = in.read()) != -1) {
            bos.write(c);
            if (bos.size() > 32 * 1024) throw new IOException("Headers too large");
            if ((matched == 0 || matched == 2) && c == '\r') matched++;
            else if ((matched == 1 || matched == 3) && c == '\n') matched++;
            else matched = c == '\r' ? 1 : 0;
            if (matched == 4) break;
        }
        return new String(bos.toByteArray(), StandardCharsets.ISO_8859_1);
    }

    private byte[] readExact(InputStream in, int len) throws IOException {
        byte[] buf = new byte[len];
        int off = 0;
        while (off < len) {
            int n = in.read(buf, off, len - off);
            if (n == -1) throw new IOException("Unexpected EOF");
            off += n;
        }
        return buf;
    }

    private void writeHttpResponse(OutputStream out, int status, String contentType, String bodyText) throws IOException {
        byte[] body = bodyText.getBytes(StandardCharsets.UTF_8);
        String reason = status == 200 ? "OK" : status == 201 ? "Created"
                : status == 401 ? "Unauthorized" : status == 403 ? "Forbidden"
                : status == 404 ? "Not Found" : "Error";
        String head = "HTTP/1.1 " + status + " " + reason + "\r\n"
                + "Content-Type: " + contentType + "\r\n"
                + "Content-Length: " + body.length + "\r\n"
                + "Cache-Control: no-store\r\n"
                + "Connection: close\r\n\r\n";
        out.write(head.getBytes(StandardCharsets.ISO_8859_1));
        out.write(body);
        out.flush();
    }

    private String computeAccept(String clientKey) throws Exception {
        MessageDigest sha1 = MessageDigest.getInstance("SHA-1");
        byte[] digest = sha1.digest((clientKey + WS_MAGIC).getBytes(StandardCharsets.US_ASCII));
        return Base64.encodeToString(digest, Base64.NO_WRAP);
    }

    private byte[] encodeWsTextFrame(String text) {
        byte[] payload = text.getBytes(StandardCharsets.UTF_8);
        int len = payload.length;
        byte[] header;
        if (len < 126) {
            header = new byte[]{(byte) 0x81, (byte) len};
        } else if (len < 65536) {
            header = new byte[]{(byte) 0x81, 126, (byte) ((len >>> 8) & 0xff), (byte) (len & 0xff)};
        } else {
            header = new byte[]{
                    (byte) 0x81, 127, 0, 0, 0, 0,
                    (byte) ((len >>> 24) & 0xff), (byte) ((len >>> 16) & 0xff),
                    (byte) ((len >>> 8) & 0xff), (byte) (len & 0xff)
            };
        }
        byte[] frame = new byte[header.length + len];
        System.arraycopy(header, 0, frame, 0, header.length);
        System.arraycopy(payload, 0, frame, header.length, len);
        return frame;
    }

    private String extractQueryParam(String query, String key) {
        if (query == null || query.isEmpty()) return "";
        for (String pair : query.split("&")) {
            int idx = pair.indexOf('=');
            if (idx > 0 && pair.substring(0, idx).equals(key)) {
                try {
                    return URLDecoder.decode(pair.substring(idx + 1), "UTF-8");
                } catch (Exception e) {
                    return pair.substring(idx + 1);
                }
            }
        }
        return "";
    }
}
