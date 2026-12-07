# 乐高手势：使用与接入

在房间里点击窗边的乐高，打开实时 3D 拼装窗口。窗口顶部的两个手绘图标分别表示 **握拳拿起碎片**、**张手拼到船上**，识别到手势时对应卡片会亮起。这里是在帮妈妈拼完小时候留下的乐高。点击 **Enable camera gestures**，在浏览器提示中允许摄像头。画面里放一只完整的手，握拳稍停约半秒拿起碎片，再张开手稍停，把它吸附到船上。镜头预览是镜像的，手的位置对应模型上的光标。碎片会自动对准预设拼装位置，不需要精确对孔。

**Stop camera** 会停止识别并关闭摄像头。关闭拼装窗口、离开页面或切到后台也会停止摄像头。没有摄像头、拒绝权限或识别暂不可用时，可以点击碎片按钮，再点 **Fit this piece**；**Reset build** 恢复散件。已拼上的碎片同步出现在房间里的模型上，刷新页面重置。

## 项目接入

本项目使用固定版本 `@mediapipe/tasks-vision@0.10.32` 和 Google 官方预训练 Gesture Recognizer 模型，无需 API key、付费账号、Python 后端或自己训练模型。

- `src/hand-tracking.worker.js`：通过 `FilesetResolver` 和 `GestureRecognizer` 加载本网站的 WASM 与模型，使用 `VIDEO` 模式识别 `Closed_Fist`、`Open_Palm`。
- `src/hand-tracking.js`：只在点击启用后请求视频摄像头，不请求麦克风。将缩小到 320px 宽的帧传给 worker，最多约 12 帧/秒，每次只保留一个待处理帧。
- `src/gesture-state.js`：同一手势持续至少 280ms 才触发一次。握拳置信度至少 0.70，张手至少 0.60；持续握拳不会连续抓多块。
- `src/lego-workshop.js`：将手掌位置转换为模型光标。握拳拿起最近的可用碎片；张手后吸附到该碎片的拼装位置。鼠标和触屏按钮使用相同的拼装逻辑。
- `src/lego-corner.js`：管理实际房间模型的碎片位置、抓取、拼接、复位及平滑移动。

页面关闭、停止按钮、摄像头断开、加载失败及晚到的权限响应都有清理逻辑。停止时释放所有视频轨道、停止帧循环、终止识别 worker，并放回尚未拼上的碎片。视频帧不上传、不录制；运行库、模型和背景均由本站提供。模型和运行库不会拖慢未启用手势的首次开场。

## 运行与部署

使用 `npm ci`、`npm run build`，或 `npm run dev` 本地预览。构建会把固定版本 SDK 的 `vision_bundle.mjs` 和 SIMD/非 SIMD WASM 复制到 `dist/vendor/mediapipe/`。模型位于 `public/models/gesture-recognizer.task`。GitHub Actions 沿用原部署流程，无需额外服务配置。

摄像头需要 HTTPS 或 localhost；当前 GitHub Pages 地址满足 HTTPS 条件。MediaPipe 已直接部署在这个 GitHub Pages 网站内，SDK、WASM 和模型文件由同一个网站提供；不需要另外部署后端、购买服务器或让老师安装任何程序。只需要浏览器允许摄像头权限。首次启用需要加载模型，可能稍慢。使用正常光线，将完整手掌朝向摄像头，保持姿势片刻；每次只展示一只手。真实摄像头表现还取决于设备与光线。

## 来源与验证

- [MediaPipe Gesture Recognizer 官方 Web 指南](https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer?tab=Web)
- [固定版本 SDK](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.32)
- [官方模型，float16 / version 1](https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task)
- 模型 SHA-256：`97952348cf6a6a4915c2ea1496b4b37ebabc50cbbf80571435643c455f2b0482`。
- [MediaPipe Apache 2.0 许可](../public/models/MEDIAPIPE-LICENSE.txt)
- 测试样图来自官方公开测试资源：[fist.jpg](https://storage.googleapis.com/mediapipe-assets/fist.jpg)、[right_hands.jpg](https://storage.googleapis.com/mediapipe-assets/right_hands.jpg)。后者在测试中选取正向单手区域；测试图片不随网站发布。

`npm run test:gestures` 使用这两张官方图片作为本地摄像头测试流，由真实 worker、WASM 和预训练模型完成识别，再验证抓取与拼接。还覆盖防重复触发、鼠标操作、权限拒绝、晚到权限的清理、停止/关闭后的轨道释放和手机布局。该测试不能替代用户在自己的摄像头、光线和浏览器上的体验。
