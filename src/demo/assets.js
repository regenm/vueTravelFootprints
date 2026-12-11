// 演示站静态资源路径：生产构建为 /，GitHub Pages 项目站为 /vueTravelFootprints/
export function demoAsset(name) {
  return `${import.meta.env.BASE_URL}demo/${name}`
}
