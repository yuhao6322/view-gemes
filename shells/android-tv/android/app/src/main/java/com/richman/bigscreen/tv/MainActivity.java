package com.richman.bigscreen.tv;

import android.annotation.SuppressLint;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    private LocalLanServer lanServer;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // 保持屏幕常亮 + 沉浸式全屏隐藏系统栏
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        applyImmersiveFullscreen();

        // 启动内置局域网 HTTP/WS 转发网关（监听 3001）
        lanServer = new LocalLanServer(this, 3001, new LocalLanServer.BridgeCallback() {
            @Override
            public void onHttpRequest(String reqId, String method, String path, String bodyJson, String authHeader) {
                evalJs("window.__richmanLocalBridge && window.__richmanLocalBridge.onHttpRequest("
                        + q(reqId) + "," + q(method) + "," + q(path) + "," + q(bodyJson) + "," + q(authHeader) + ")");
            }

            @Override
            public void onWsOpen(String connId, String token) {
                evalJs("window.__richmanLocalBridge && window.__richmanLocalBridge.onWsOpen("
                        + q(connId) + "," + q(token) + ")");
            }

            @Override
            public void onWsMessage(String connId, String text) {
                evalJs("window.__richmanLocalBridge && window.__richmanLocalBridge.onWsMessage("
                        + q(connId) + "," + q(text) + ")");
            }

            @Override
            public void onWsClose(String connId) {
                evalJs("window.__richmanLocalBridge && window.__richmanLocalBridge.onWsClose("
                        + q(connId) + ")");
            }
        });
        lanServer.start();

        WebView webView = getBridge().getWebView();
        if (webView != null) {
            webView.getSettings().setJavaScriptEnabled(true);
            webView.getSettings().setDomStorageEnabled(true);
            webView.getSettings().setSupportZoom(false);
            webView.addJavascriptInterface(new AndroidTvHostBridge(), "AndroidTvHost");
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyImmersiveFullscreen();
    }

    @Override
    public void onDestroy() {
        if (lanServer != null) {
            lanServer.stop();
            lanServer = null;
        }
        super.onDestroy();
    }

    private void applyImmersiveFullscreen() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            View decor = getWindow().getDecorView();
            decor.setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            );
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        if (event.getAction() == KeyEvent.ACTION_DOWN) {
            switch (event.getKeyCode()) {
                case KeyEvent.KEYCODE_BACK:
                    evalJs("window.__richmanHandleBack && window.__richmanHandleBack()");
                    return true;
                case KeyEvent.KEYCODE_DPAD_UP:
                    evalJs("window.__richmanHandleKey && window.__richmanHandleKey('up')");
                    return true;
                case KeyEvent.KEYCODE_DPAD_DOWN:
                    evalJs("window.__richmanHandleKey && window.__richmanHandleKey('down')");
                    return true;
                case KeyEvent.KEYCODE_DPAD_LEFT:
                    evalJs("window.__richmanHandleKey && window.__richmanHandleKey('left')");
                    return true;
                case KeyEvent.KEYCODE_DPAD_RIGHT:
                    evalJs("window.__richmanHandleKey && window.__richmanHandleKey('right')");
                    return true;
                case KeyEvent.KEYCODE_DPAD_CENTER:
                case KeyEvent.KEYCODE_ENTER:
                    evalJs("window.__richmanHandleKey && window.__richmanHandleKey('ok')");
                    return true;
                default:
                    break;
            }
        }
        return super.dispatchKeyEvent(event);
    }

    private void evalJs(String js) {
        runOnUiThread(() -> {
            WebView wv = getBridge() != null ? getBridge().getWebView() : null;
            if (wv != null) wv.evaluateJavascript(js, null);
        });
    }

    private static String q(String val) {
        return JSONObject.quote(val == null ? "" : val);
    }

    public class AndroidTvHostBridge {
        @JavascriptInterface
        public String getLanIp() {
            return lanServer != null ? lanServer.getLanIp() : "127.0.0.1";
        }

        @JavascriptInterface
        public int getRemotePort() {
            return lanServer != null ? lanServer.port : 3001;
        }

        @JavascriptInterface
        public void respondHttp(String reqId, int status, String contentType, String bodyText) {
            if (lanServer != null) lanServer.respondHttp(reqId, status, contentType, bodyText);
        }

        @JavascriptInterface
        public void sendToRemote(String connId, String text) {
            if (lanServer != null) lanServer.sendToRemote(connId, text);
        }

        @JavascriptInterface
        public void closeRemote(String connId) {
            if (lanServer != null) lanServer.closeRemote(connId);
        }

        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> finishAffinity());
        }
    }
}
