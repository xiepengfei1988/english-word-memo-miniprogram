const path = require("path");

const uploadDir = path.join(__dirname, "..", "upload");

let mockResources = [
  {
    id: 1,
    name: "library.png",
    type: "image",
    keyword: "library",
    url: "",
    size: 0,
    status: "unbound",
    boundWord: "",
    createdAt: Date.now()
  },
  {
    id: 2,
    name: "library.mp3",
    type: "audio",
    keyword: "library",
    url: "",
    size: 0,
    status: "unbound",
    boundWord: "",
    createdAt: Date.now()
  },
  {
    id: 3,
    name: "1785066297030-ruler.png",
    type: "image",
    keyword: "ruler",
    url: path.join(uploadDir, "1785066297030-ruler.png"),
    size: 0,
    status: "bound",
    boundWord: "ruler",
    createdAt: Date.now()
  },
  {
    id: 4,
    name: "1785066318281-ruler.mp3",
    type: "audio",
    keyword: "ruler",
    url: path.join(uploadDir, "1785066318281-ruler.mp3"),
    size: 0,
    status: "bound",
    boundWord: "ruler",
    createdAt: Date.now()
  }
];
let nextId = 5;

function isTypeMatch(resourceType, filterType) {
  if (!filterType) return true;
  if (filterType === "image") {
    return resourceType === "image" || /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(resourceType);
  }
  if (filterType === "audio") {
    return resourceType === "audio" || /\.(mp3|wav|ogg|m4a)$/i.test(resourceType);
  }
  if (filterType === "sentence_audio") {
    return resourceType === "sentence_audio";
  }
  return resourceType === filterType;
}

async function getResources(filters = {}) {
  let list = mockResources;
  if (filters.type) {
    list = list.filter((item) => item.type === filters.type);
  }
  if (filters.keyword) {
    const keyword = filters.keyword.toLowerCase();
    list = list.filter((item) => item.name.toLowerCase().includes(keyword));
  }
  if (filters.status) {
    list = list.filter((item) => item.status === filters.status);
  }
  return list;
}

async function addMockResource(fileMeta) {
  const ext = fileMeta.name.split(".").pop().toLowerCase();
  const baseName = fileMeta.name.replace(/\.[^.]+$/, "").toLowerCase();
  let type;
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) {
    type = "image";
  } else if (["mp3", "wav", "ogg", "m4a"].includes(ext)) {
    type = baseName.endsWith("_sent") ? "sentence_audio" : "audio";
  } else {
    type = "audio";
  }
  let url = fileMeta.staticUrl || "";
  if (!url && fileMeta.localPath) {
    const fileName = path.basename(fileMeta.localPath);
    url = `/static/${fileName}`;
  }
  const record = {
    id: nextId++,
    name: fileMeta.name,
    type,
    keyword: fileMeta.keyword || fileMeta.name.replace(/\.[^.]+$/, ""),
    url,
    size: fileMeta.size || 0,
    status: "unbound",
    boundWord: "",
    createdAt: Date.now()
  };
  mockResources.unshift(record);
  return record;
}

async function bindResourceToWord(resourceId, word) {
  const resource = mockResources.find((item) => String(item.id) === String(resourceId));
  if (!resource) return null;
  resource.status = "bound";
  resource.boundWord = word;
  return resource;
}

async function deleteMockResource(resourceId) {
  const index = mockResources.findIndex((item) => String(item.id) === String(resourceId));
  if (index === -1) return null;
  const [resource] = mockResources.splice(index, 1);
  return resource;
}

module.exports = {
  getResources,
  addMockResource,
  bindResourceToWord,
  deleteMockResource
};
