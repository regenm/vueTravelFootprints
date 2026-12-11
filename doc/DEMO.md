# 静态 Demo 部署说明

演示站地址（首次部署成功后可用）：

```
https://regenm.github.io/vueTravelFootprints/
```

这是 **纯静态构建**，不依赖 Go 后端和 SQLite：

- 所有接口由 `src/demo/adapter.js` 在浏览器内模拟
- 演示账号自动登录，数据保存在 `localStorage`
- 右上角头像菜单 →「重置演示数据」可恢复初始示例
- 地图仍使用高德 JS API，需要配置 Key；其余功能离线可用

> 演示数据和插画均为虚构内容，不包含任何真实家庭照片或足迹。

## 能演示什么

- 地图、足迹详情、图片轮播
- 分类 / 关键词筛选、时间线
- 新增、编辑、删除足迹（图片转 data URL 存在浏览器里）
- 行程管理、省份 / 城市 / 行程统计
- 公开分享页：`https://regenm.github.io/vueTravelFootprints/#/s/demo`
- 创建共享地图、邀请成员（仅本地模拟）

## 本地预览

```bash
npm install
npm run dev:demo
# 打开 http://localhost:5173/vueTravelFootprints/
```

生产构建：

```bash
npm run build:demo
npm run preview:demo
# 打开 http://localhost:4173/vueTravelFootprints/
```

本地调试高德地图时，需要在 `.env` 里配置：

```
VITE_AMAP_KEY=...
VITE_AMAP_SECURITY_CODE=...
```

高德控制台的 JS API Key 需要把 `localhost` 和 `regenm.github.io` 加入域名白名单。

## 开启 GitHub Pages

> GitHub Free 账号的 Pages 要求仓库为 public；本项目已开源，可以直接使用。

1. 仓库 **Settings → Pages → Build and deployment**
2. Source 选择 **GitHub Actions**（必须先手动开启；workflow 里的 `GITHUB_TOKEN` 没有创建 Pages 站点的权限）
3. 在 **Settings → Secrets and variables → Actions** 添加：
   - `VITE_AMAP_KEY`
   - `VITE_AMAP_SECURITY_CODE`
4. 推到 `main` 后，`.github/workflows/deploy-demo.yml` 会自动构建并发布
5. 首次发布完成后，在仓库主页右侧 **About → Website** 填入演示地址

如果第一次运行在 **Configure Pages** 步骤报 `Resource not accessible by integration`，就是 Pages 还没开启；按上面第 2 步开启后重新运行 workflow 即可。

## 绑定独立子域名（可选）

默认项目站已经够用：

```
https://regenm.github.io/vueTravelFootprints/
```

如果想用 `demo.regen.ltd`：

1. DNS 添加 CNAME：`demo.regen.ltd` → `regenm.github.io`
2. GitHub 仓库 **Settings → Pages → Custom domain** 填 `demo.regen.ltd`
3. 仓库 **Settings → Secrets and variables → Actions → Variables** 添加：
   - `VITE_DEMO_BASE` = `/`
4. 重新运行 workflow
5. 高德控制台的 JS API 域名白名单加入 `demo.regen.ltd`

自定义域名下站点在根路径，必须把 `VITE_DEMO_BASE` 改成 `/`，否则静态资源会 404。

## 和博客共存

`regenm.github.io` 是 GitHub 的 **用户主页**，只能有一个；本项目是 **项目主页**，自动挂在：

```
https://regenm.github.io/vueTravelFootprints/
```

两者互不影响，博客继续使用 `https://regenm.github.io/`。

## 已知限制

- 没有真实登录、多用户协作、服务端搜索
- 图片保存在浏览器 `localStorage`，容量有限，换设备不同步
- 新增足迹不会自动反查省市区，地图点亮统计只覆盖种子数据
- 演示站是公开静态站，所有打包进去的内容都可以被访问，不要放真实隐私数据
- GitHub Pages 在国内部分网络下访问可能较慢，必要时可绑定自己的域名或改用其他静态托管

## 演示插画

`public/demo/*.svg` 由脚本生成：

```bash
node scripts/generate-demo-images.mjs
```

如需换成自己的照片，替换 `public/demo/` 下的文件并同步修改 `src/demo/seed.js` 里的文件名即可。
