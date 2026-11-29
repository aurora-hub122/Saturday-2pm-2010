# Saturday, 2 p.m. · 下午两点

An interactive web experience capturing the optimism of the 2010s through music, everyday moments, and hand gestures.

第一阶段：一个可以自由走动、环顾和查看物件的 2010 年代卧室原型。以提供的第一张卧室照片为主要参考，使用淡粉色墙面、卡其色床架、芭比粉书架与柜体，搭配百叶窗、粉色圆环床品、音乐海报墙、透明充气沙发、粉色电视与录像机；夏日拼贴参考作为墙上海报。页面界面、物件提示与详情、聊天消息、操作说明和无障碍标签均为英文。

地面采用稍深的暖橡木板，带交错板缝和木纹。床下向床边、床尾延伸一张钩织风地毯，参考新增图片中的粉红、奶白、青绿边框、花朵拼接和旋转糖果图案；木纹和地毯均由代码生成，不增加外部图片请求。

![房间原型](docs/room-preview.png)

## 本地运行

需要 Node.js 22 或更高版本。在项目文件夹中运行：

```sh
npm install
npm run dev
```

然后打开终端显示的地址，默认是 http://127.0.0.1:5173/ 。修改 `src/`、`public/` 或 `index.html` 后，浏览器会自动刷新。

## 操作

| 操作 | 效果 |
| --- | --- |
| 按住鼠标左键拖动 / 单指拖动 | 环顾房间 |
| 点击空地 / 轻点地面 | 自动绕过家具走到那里 |
| W / A / S / D | 前后左右走动 |
| 上下方向键 | 前后走动 |
| 左右方向键 | 转头 |
| 鼠标滚轮 | 向前 / 向后走 |
| 下方四个视角按钮 | 自动走到房间、床边、收藏区和书桌 |
| 点击物件 | 查看物件或触发开关 |
| 右上角相机 | 下载当前视角的 PNG 照片 |
| Esc | 关闭详情、停止自动走位 |

百叶窗可以拉起和放下；电视、花朵灯可以开关；书桌上的电脑有朋友的消息，相机可以保存照片，随身听可以查看歌单。左下角可展开房间小地图。

## 当前范围

- Three.js 实时 3D 房间、真实物件几何、阴影、窗外景色和漂浮微尘。
- 家具碰撞检测与空地寻路，保持相机在房间内。
- 响应式界面、触屏操作、键盘导航、详情窗口焦点管理与减少动态效果偏好。
- 字体、Three.js 和图片均随构建产物提供，运行时不请求外部 CDN。
- 可主动开启原创合成环境声，默认静音。

本阶段聚焦房间原型。MediaPipe、完整聊天分支、商场出行和歌曲音源尚未接入；随身听中的歌单是后续内容入口。当前日期采用 2016 年，对应前期讨论的音乐与故事设定。

## GitHub Pages 在线预览

仓库的 Settings → Pages → Source 使用 **GitHub Actions**。`.github/workflows/pages.yml` 会在 `main` 更新时安装依赖、运行检查、构建 `dist/` 并部署。开发分支 `codex/room-prototype` 的修改同步到 `main` 后才会发布。在线地址为 https://aurora-hub122.github.io/Saturday-2pm-2010/ 。部署状态可在仓库的 Actions 标签查看。

## 本地构建与检查

```sh
npm test
npm run build
npm run preview
```

`dist/` 是独立的静态网站，支持子路径部署，例如 GitHub Pages 的项目目录。构建使用 Node.js 文件操作，不需要原生打包器。

浏览器交互检查需要先启动 `npm run dev`，并安装 Chromium 或通过 `CHROME_PATH` 指定已有的 Chromium 可执行文件：

```sh
npm run test:browser
```

检查空地走动、四个快捷视角、物件点击、电视开关、WASD、鼠标环顾、帮助、小地图、声音按钮、PNG 下载和窄屏布局。截图写入不提交的 `artifacts/`。

## 源码入口

- `src/room.js`：房间布局、家具、光照、装饰与可交互物件。
- `src/textures.js`：床品、纸张、书脊等程序化纹理，以及参考图的海报纹理投影。
- `src/navigation.js`：房间边界、家具占地、碰撞与寻路。
- `src/main.js`：相机控制、鼠标与键盘、物件详情、开关、声音和截图。
- `src/style.css`：像素文字与界面布局。
- `scripts/`：静态构建、本地服务器和浏览器检查。

## 素材

`public/references/` 保存用户提供的四张视觉参考。房间中的海报取自这些参考中的画面区域；其余家具与花纹以代码生成。参考截图中可见的原始账号包括 sweetlikethe2000s 和 nostalgicmemoriez。参考图片与海报属于各自创作者，本仓库不授予这些图像的再授权。

Three.js 使用 MIT 许可；DotGothic16 和 DM Sans 使用 SIL Open Font License。静态构建中包含对应许可文件。
