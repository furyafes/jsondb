import { readFile, writeFile } from "fs/promises";
import { Encount } from "./helpers/Encount";

export default class Database {
  constructor(filePath) {
    this.filePath = filePath;
    this.cache = {};
    this.encount = new Encount();
  }
  async load() {
    try {
      const data = await readFile(this.filePath, "utf8");
      this.cache = JSON.parse(data);
    } catch (err) {
      this.cache = {};
      await writeFile(this.filePath, JSON.stringify(this.cache, null, 2));
    }
  }

  async save() {
    await this.encount.acquire();
    try {
      await writeFile(this.filePath, JSON.stringify(this.cache, null, 2));
    } finally {
      this.encount.release();
    }
  }
  all() {
    return this.cache;
  }

  get(key) {
    return this.cache[key];
  }

  async set(key, value) {
    this.cache[key] = value;
    await this.save();
  }

  async push(key, value) {
    if (!Array.isArray(this.cache[key])) this.cache[key] = [];
    this.cache[key].push(value);
    await this.save();
  }

  autoId(key) {
    if (!Array.isArray(this.cache[key])) this.cache[key] = [];
    const ids = this.cache[key].map(x => x.id || 0);
    return (Math.max(...ids, 0) || 0) + 1;
  }

  find(key, cb) {
    if (!Array.isArray(this.cache[key])) return null;
    return this.cache[key].find(cb);
  }

  filter(key, cb) {
    if (!Array.isArray(this.cache[key])) return [];
    return this.cache[key].filter(cb);
  }

  async update(key, cb) {
    if (!Array.isArray(this.cache[key])) return;
    this.cache[key] = this.cache[key].map(item => cb(item) || item);
    await this.save();
  }
}