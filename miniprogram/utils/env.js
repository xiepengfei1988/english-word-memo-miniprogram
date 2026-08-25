// 本地开发时请填写本机局域网 IP，微信小程序模拟器无法通过 localhost/127.0.0.1 访问宿主机后端
const LOCAL_HOST = "192.168.1.24";
const isDev = true;

const envConfig = {
  baseUrl: isDev ? `http://${LOCAL_HOST}:3000/api/v1` : "https://wordapi.ighjj.com/api/v1",
  ossBaseUrl: isDev ? `http://${LOCAL_HOST}:3000` : "https://wordapi.ighjj.com",
  demo: {
    version: "人教PEP",
    stage: "小学",
    grade: 6,
    term: "上册",
    units: ["Unit1", "Unit2", "Unit3"]
  }
};

module.exports = { envConfig };
