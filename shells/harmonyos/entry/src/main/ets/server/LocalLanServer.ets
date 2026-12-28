import { socket, wifiManager } from '@kit.NetworkKit';
import { cryptoFramework } from '@kit.CryptoArchitectureKit';
import { util } from '@kit.BasicServicesKit';
import { BusinessError } from '@kit.BasicServicesKit';

export interface LocalBridgeCallbacks {
  onHttpRequest: (reqId: string, method: string, path: string, bodyJson: string, authHeader: string) => void;
  onWsOpen: (connId: string, token: string) => void;
  onWsMessage: (connId: string, text: string) => void;
  onWsClose: (connId: string) => void;
}

interface PendingHttp {
  conn: socket.TCPSocketConnection;
}

interface WsClientEntry {
  conn: socket.TCPSocketConnection;
  buffer: Uint8Array;
}

/**
 * HarmonyOS NEXT 原生内置局域网 HTTP + RFC 6455 WebSocket 转发网关。
 * 手机扫码访问 http://<电视IP>:3001/remote 后，由本网关下发内置 mobile-h5，
 * 并将 /api/* 与 /ws 消息桥接给 ArkWeb 中运行的单一真源 packages/game-core/engine.js。
 */
export class LocalLanServer {
  public readonly port: number = 3001;
  private server: socket.TCPSocketServer | null = null;
  private mobileHtml: string = '';
  private callbacks: LocalBridgeCallbacks;
  private httpPending: Map<string, PendingHttp> = new Map();
  private wsClients: Map<string, WsClientEntry> = new Map();
  private reqSeq: number = 1;
  private wsSeq: number = 1;
  private encoder: util.TextEncoder = new util.TextEncoder();
  private decoder: util.TextDecoder = util.TextDecoder.create('utf-8');
  private base64: util.Base64Helper = new util.Base64Helper();

  constructor(mobileHtml: string, callbacks: LocalBridgeCallbacks) {
    this.mobileHtml = mobileHtml;
    this.callbacks = callbacks;
  }

  public getLanIp(): string {
    try {
      const ipInfo = wifiManager.getIpInfo();
      const ipNum = ipInfo.ipAddress;
      if (ipNum && ipNum !== 0) {
        return `${(ipNum >>> 24) & 0xff}.${(ipNum >>> 16) & 0xff}.${(ipNum >>> 8) & 0xff}.${ipNum & 0xff}`;
      }
    } catch {
      // 模拟器或无 Wi-Fi 权限时降级返回
    }
    return '127.0.0.1';
  }

  public async start(): Promise<void> {
    if (this.server) return;
    this.server = socket.constructTCPSocketServerInstance();
    const bindAddr: socket.NetAddress = { address: '0.0.0.0', port: this.port, family: 1 };
    await this.server.listen(bindAddr);
    this.server.on('connect', (conn: socket.TCPSocketConnection) => {
      this.handleConnection(conn);
    });
  }

  public stop(): void {
    this.wsClients.forEach((entry) => {
      entry.conn.close().catch(() => {});
    });
    this.wsClients.clear();
    this.httpPending.clear();
    this.server = null;
  }

  public respondHttp(reqId: string, status: number, contentType: string, bodyText: string): void {
    const pending = this.httpPending.get(reqId);
    if (!pending) return;
    this.httpPending.delete(reqId);
    this.sendHttpResponse(pending.conn, status, contentType, bodyText);
  }

  public sendToRemote(connId: string, text: string): void {
    const entry = this.wsClients.get(connId);
    if (!entry) return;
    const frame = this.encodeWsTextFrame(text);
    entry.conn.send({ data: frame.buffer }).catch(() => {});
  }

  public closeRemote(connId: string): void {
    const entry = this.wsClients.get(connId);
    if (!entry) return;
    this.wsClients.delete(connId);
    entry.conn.close().catch(() => {});
  }

  private handleConnection(conn: socket.TCPSocketConnection): void {
    let wsId: string = '';
    let rawHttp: Uint8Array = new Uint8Array(0);
    let httpHandled: boolean = false;

    conn.on('message', async (value: socket.SocketMessageInfo) => {
      const chunk = new Uint8Array(value.message);
      if (wsId) {
        this.handleWsChunk(wsId, chunk);
        return;
      }
      if (httpHandled) return;

      rawHttp = this.concatBytes(rawHttp, chunk);
      const headerEnd = this.findHeaderEnd(rawHttp);
      if (headerEnd === -1) return;

      const headerText = this.decoder.decodeToString(rawHttp.slice(0, headerEnd));
      const lines = headerText.split('\r\n');
      const requestLine = (lines[0] || '').split(' ');
      const method = (requestLine[0] || 'GET').toUpperCase();
      const target = requestLine[1] || '/';
      const headers: Map<string, string> = new Map();
      for (let i = 1; i < lines.length; i++) {
        const idx = lines[i].indexOf(':');
        if (idx > 0) {
          headers.set(lines[i].slice(0, idx).trim().toLowerCase(), lines[i].slice(idx + 1).trim());
        }
      }

      const contentLength = Number(headers.get('content-length') || '0');
      const bodyStart = headerEnd + 4;
      if (rawHttp.length - bodyStart < contentLength) return;

      httpHandled = true;
      const qIdx = target.indexOf('?');
      const pathname = qIdx >= 0 ? target.slice(0, qIdx) : target;
      const query = qIdx >= 0 ? target.slice(qIdx + 1) : '';
      const upgrade = (headers.get('upgrade') || '').toLowerCase();

      if (upgrade === 'websocket' && pathname === '/ws') {
        const wsKey = headers.get('sec-websocket-key') || '';
        const token = this.extractQueryParam(query, 'token');
        const accept = await this.computeWsAccept(wsKey);
        const resp =
          'HTTP/1.1 101 Switching Protocols\r\n' +
          'Upgrade: websocket\r\n' +
          'Connection: Upgrade\r\n' +
          `Sec-WebSocket-Accept: ${accept}\r\n\r\n`;
        await conn.send({ data: this.encoder.encodeInto(resp).buffer });
        wsId = `hm_ws_${this.wsSeq++}`;
        const leftover = rawHttp.slice(bodyStart);
        this.wsClients.set(wsId, { conn, buffer: new Uint8Array(0) });
        this.callbacks.onWsOpen(wsId, token);
        if (leftover.length > 0) this.handleWsChunk(wsId, leftover);
        return;
      }

      if (method === 'GET' && (pathname === '/' || pathname === '/remote' || pathname === '/index.html')) {
        this.sendHttpResponse(conn, 200, 'text/html; charset=utf-8', this.mobileHtml);
        return;
      }

      if (pathname === '/health' || pathname.startsWith('/api/')) {
        const bodyBytes = rawHttp.slice(bodyStart, bodyStart + contentLength);
        const bodyStr = contentLength > 0 ? this.decoder.decodeToString(bodyBytes) : '';
        const auth = headers.get('authorization') || '';
        const reqId = `hm_req_${this.reqSeq++}`;
        this.httpPending.set(reqId, { conn });
        this.callbacks.onHttpRequest(reqId, method, pathname, bodyStr, auth);
        return;
      }

      this.sendHttpResponse(conn, 404, 'text/plain; charset=utf-8', 'Not Found');
    });

    conn.on('close', () => {
      if (wsId && this.wsClients.has(wsId)) {
        this.wsClients.delete(wsId);
        this.callbacks.onWsClose(wsId);
      }
    });

    conn.on('error', (_err: BusinessError) => {
      if (wsId && this.wsClients.has(wsId)) {
        this.wsClients.delete(wsId);
        this.callbacks.onWsClose(wsId);
      }
    });
  }

  private sendHttpResponse(conn: socket.TCPSocketConnection, status: number, contentType: string, bodyText: string): void {
    const bodyBytes = this.encoder.encodeInto(bodyText);
    const reason = status === 200 ? 'OK' : status === 201 ? 'Created' : status === 401 ? 'Unauthorized' : status === 403 ? 'Forbidden' : status === 404 ? 'Not Found' : 'Error';
    const head =
      `HTTP/1.1 ${status} ${reason}\r\n` +
      `Content-Type: ${contentType}\r\n` +
      `Content-Length: ${bodyBytes.byteLength}\r\n` +
      'Cache-Control: no-store\r\n' +
      'Connection: close\r\n\r\n';
    const headBytes = this.encoder.encodeInto(head);
    const full = this.concatBytes(headBytes, bodyBytes);
    conn.send({ data: full.buffer }).then(() => {
      conn.close().catch(() => {});
    }).catch(() => {
      conn.close().catch(() => {});
    });
  }

  private async computeWsAccept(clientKey: string): Promise<string> {
    const magic = clientKey.trim() + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
    const md = cryptoFramework.createMd('SHA1');
    await md.update({ data: this.encoder.encodeInto(magic) });
    const digest = await md.digest();
    return this.base64.encodeToStringSync(digest.data);
  }

  private encodeWsTextFrame(text: string): Uint8Array {
    const payload = this.encoder.encodeInto(text);
    const len = payload.byteLength;
    let header: Uint8Array;
    if (len < 126) {
      header = new Uint8Array(2);
      header[0] = 0x81;
      header[1] = len;
    } else if (len < 65536) {
      header = new Uint8Array(4);
      header[0] = 0x81;
      header[1] = 126;
      header[2] = (len >>> 8) & 0xff;
      header[3] = len & 0xff;
    } else {
      header = new Uint8Array(10);
      header[0] = 0x81;
      header[1] = 127;
      header[6] = (len >>> 24) & 0xff;
      header[7] = (len >>> 16) & 0xff;
      header[8] = (len >>> 8) & 0xff;
      header[9] = len & 0xff;
    }
    return this.concatBytes(header, payload);
  }

  private handleWsChunk(wsId: string, chunk: Uint8Array): void {
    const entry = this.wsClients.get(wsId);
    if (!entry) return;
    entry.buffer = this.concatBytes(entry.buffer, chunk);

    while (entry.buffer.length >= 2) {
      const b0 = entry.buffer[0];
      const b1 = entry.buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (entry.buffer.length < 4) return;
        payloadLen = (entry.buffer[2] << 8) | entry.buffer[3];
        offset = 4;
      } else if (payloadLen === 127) {
        if (entry.buffer.length < 10) return;
        payloadLen = ((entry.buffer[6] << 24) >>> 0) + (entry.buffer[7] << 16) + (entry.buffer[8] << 8) + entry.buffer[9];
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (entry.buffer.length < offset + maskLen + payloadLen) return;

      const mask = masked ? entry.buffer.slice(offset, offset + 4) : null;
      offset += maskLen;
      const payload = entry.buffer.slice(offset, offset + payloadLen);
      if (mask) {
        for (let i = 0; i < payload.length; i++) payload[i] = payload[i] ^ mask[i % 4];
      }
      entry.buffer = entry.buffer.slice(offset + payloadLen);

      if (opcode === 0x08) {
        this.closeRemote(wsId);
        this.callbacks.onWsClose(wsId);
        return;
      }
      if (opcode === 0x09) {
        // Ping -> Pong
        const pong = new Uint8Array(2 + payload.length);
        pong[0] = 0x8a;
        pong[1] = payload.length;
        pong.set(payload, 2);
        entry.conn.send({ data: pong.buffer }).catch(() => {});
        continue;
      }
      if (opcode === 0x01) {
        const text = this.decoder.decodeToString(payload);
        this.callbacks.onWsMessage(wsId, text);
      }
    }
  }

  private findHeaderEnd(buf: Uint8Array): number {
    for (let i = 0; i <= buf.length - 4; i++) {
      if (buf[i] === 13 && buf[i + 1] === 10 && buf[i + 2] === 13 && buf[i + 3] === 10) return i;
    }
    return -1;
  }

  private extractQueryParam(query: string, key: string): string {
    if (!query) return '';
    const pairs = query.split('&');
    for (const pair of pairs) {
      const idx = pair.indexOf('=');
      if (idx > 0 && pair.slice(0, idx) === key) {
        return decodeURIComponent(pair.slice(idx + 1));
      }
    }
    return '';
  }

  private concatBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
    if (a.length === 0) return b;
    if (b.length === 0) return a;
    const out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }
}
