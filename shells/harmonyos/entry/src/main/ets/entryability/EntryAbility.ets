import { AbilityConstant, UIAbility, Want } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';
import { hilog } from '@kit.PerformanceAnalysisKit';

export default class EntryAbility extends UIAbility {
  onCreate(_want: Want, _launchParam: AbilityConstant.LaunchParam): void {
    hilog.info(0x0000, 'RichmanTV', 'EntryAbility onCreate');
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    windowStage.loadContent('pages/Index', (err) => {
      if (err.code) {
        hilog.error(0x0000, 'RichmanTV', 'Failed to load content: %{public}s', JSON.stringify(err));
        return;
      }
      windowStage.getMainWindow().then((win) => {
        // 强制横屏 + 沉浸全屏 + 屏幕常亮
        win.setPreferredOrientation(window.Orientation.LANDSCAPE).catch(() => {});
        win.setWindowLayoutFullScreen(true).catch(() => {});
        win.setWindowSystemBarEnable([]).catch(() => {});
        win.setWindowKeepScreenOn(true).catch(() => {});
      }).catch(() => {});
    });
  }
}
