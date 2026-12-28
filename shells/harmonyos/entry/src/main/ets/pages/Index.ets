import { webview } from '@kit.ArkWeb';
import { common } from '@kit.AbilityKit';
import { KeyCode } from '@kit.InputKit';
import { util } from '@kit.BasicServicesKit';
import { LocalLanServer } from '../server/LocalLanServer';

class HarmonyTvHostProxy {
  private server: LocalLanServer;
  private context: common.UIAbilityContext;

  constructor(server: LocalLanServer, context: common.UIAbilityContext) {
    this.server = server;
    this.context = context;
  }

  getLanIp(): string {
    return this.server.getLanIp();
  }

  getRemotePort(): number {
    return this.server.port;
  }

  respondHttp(reqId: string, status: number, contentType: string, bodyText: string): void {
    this.server.respondHttp(reqId, status, contentType, bodyText);
  }

  sendToRemote(connId: string, text: string): void {
    this.server.sendToRemote(connId, text);
  }

  closeRemote(connId: string): void {
    this.server.closeRemote(connId);
  }

  exitApp(): void {
    this.context.terminateSelf().catch(() => {});
  }
}

@Entry
@Component
struct Index {
  private webController: webview.WebviewController = new webview.WebviewController();
  private lanServer: LocalLanServer | null = null;
  private hostProxy: HarmonyTvHostProxy | null = null;
  private decoder: util.TextDecoder = util.TextDecoder.create('utf-8');

  aboutToAppear(): void {
    const context = getContext(this) as common.UIAbilityContext;
    let mobileHtml = '<html><body><h1>mobile-h5 未同步</h1></body></html>';
    try {
      const bytes = context.resourceManager.getRawFileContentSync('mobile-h5/index.html');
      mobileHtml = this.decoder.decodeToString(bytes);
    } catch {
      // 未执行 npm run sync:harmony 时使用提示页
    }

    this.lanServer = new LocalLanServer(mobileHtml, {
      onHttpRequest: (reqId, method, path, bodyJson, authHeader) => {
        const script = `window.__richmanLocalBridge && window.__richmanLocalBridge.onHttpRequest(${JSON.stringify(reqId)}, ${JSON.stringify(method)}, ${JSON.stringify(path)}, ${JSON.stringify(bodyJson)}, ${JSON.stringify(authHeader)})`;
        this.webController.runJavaScript(script).catch(() => {});
      },
      onWsOpen: (connId, token) => {
        const script = `window.__richmanLocalBridge && window.__richmanLocalBridge.onWsOpen(${JSON.stringify(connId)}, ${JSON.stringify(token)})`;
        this.webController.runJavaScript(script).catch(() => {});
      },
      onWsMessage: (connId, text) => {
        const script = `window.__richmanLocalBridge && window.__richmanLocalBridge.onWsMessage(${JSON.stringify(connId)}, ${JSON.stringify(text)})`;
        this.webController.runJavaScript(script).catch(() => {});
      },
      onWsClose: (connId) => {
        const script = `window.__richmanLocalBridge && window.__richmanLocalBridge.onWsClose(${JSON.stringify(connId)})`;
        this.webController.runJavaScript(script).catch(() => {});
      }
    });

    this.hostProxy = new HarmonyTvHostProxy(this.lanServer, context);
    this.lanServer.start().catch(() => {});
  }

  aboutToDisappear(): void {
    this.lanServer?.stop();
  }

  onBackPress(): boolean {
    // 返回键交给大屏 JS 处理（关闭弹窗或 2.5 秒内二次确认退出），防止误退
    this.webController.runJavaScript('window.__richmanHandleBack && window.__richmanHandleBack()').catch(() => {});
    return true;
  }

  private forwardKey(keyName: string): void {
    this.webController.runJavaScript(`window.__richmanHandleKey && window.__richmanHandleKey(${JSON.stringify(keyName)})`).catch(() => {});
  }

  build() {
    Column() {
      Web({ src: $rawfile('index.html'), controller: this.webController })
        .javaScriptAccess(true)
        .domStorageAccess(true)
        .mixedMode(MixedMode.All)
        .zoomAccess(false)
        .width('100%')
        .height('100%')
        .javaScriptProxy({
          object: this.hostProxy!,
          name: 'HarmonyTvHost',
          methodList: ['getLanIp', 'getRemotePort', 'respondHttp', 'sendToRemote', 'closeRemote', 'exitApp'],
          controller: this.webController
        })
        .onKeyEvent((event: KeyEvent) => {
          if (event.type !== KeyType.Down) return false;
          switch (event.keyCode) {
            case KeyCode.KEYCODE_DPAD_UP:
              this.forwardKey('up');
              return true;
            case KeyCode.KEYCODE_DPAD_DOWN:
              this.forwardKey('down');
              return true;
            case KeyCode.KEYCODE_DPAD_LEFT:
              this.forwardKey('left');
              return true;
            case KeyCode.KEYCODE_DPAD_RIGHT:
              this.forwardKey('right');
              return true;
            case KeyCode.KEYCODE_ENTER:
            case KeyCode.KEYCODE_DPAD_CENTER:
              this.forwardKey('ok');
              return true;
            case KeyCode.KEYCODE_BACK:
              this.forwardKey('back');
              return true;
            default:
              return false;
          }
        })
    }
    .width('100%')
    .height('100%')
    .backgroundColor('#EFE5D4')
  }
}
