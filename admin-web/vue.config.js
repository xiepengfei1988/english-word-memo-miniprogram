module.exports = {
  publicPath: './',
  outputDir: 'dist',
  assetsDir: 'static',
  productionSourceMap: false,
  lintOnSave: false,
  devServer: {
    host: "0.0.0.0",
    port: 8080,
    proxy: {
      "^/api": {
        target: process.env.VUE_APP_PROXY_TARGET || "http://localhost:3000",
        changeOrigin: true
      }
    }
  }
};
