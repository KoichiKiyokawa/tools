// next exportしたあと、このファイルを実行する
// outディレクトリ配下のhtmlファイルのパスから、firebase.jsonのリライトの設定を動的に生成する
import { Glob } from "bun";

// リライトは先頭から順に評価されるので、動的ルート([id]など)が静的ルートより後ろに来るように並べる
const sortKey = (path: string) => path.replaceAll("[", "\uffff");
const htmlFilePaths = [...new Glob("**/*.html").scanSync({ cwd: "./out" })].sort((a, b) =>
  sortKey(a) < sortKey(b) ? -1 : 1
);

console.log(htmlFilePaths);

const baseFirebaseJson = {
  hosting: {
    public: "out",
    ignore: ["firebase.json", "**/.*", "**/node_modules/**"],
    // ここでリライトの設定を行う。例えば、/rooms/*にアクセスされたときに、/rooms/[id].htmlを表示するようにする
    rewrites: htmlFilePaths
      .map((htmlFilePath) => {
        const destination = "/" + htmlFilePath;
        const source = destination
          .replace(/\[.+?\](\.html)?/g, "*") // e.g. /rooms/[id].html -> /rooms/*, /rooms/[id]/question.html -> /rooms/*/question.html
          .replace("index.html", "") // e.g. /rooms/index.html -> /rooms
          .replace(".html", "") // e.g. /rooms/*/question.html -> /rooms/*/question
          .replace(/(.+)\/$/, "$1"); // e.g. 末尾のスラッシュを削除 /rooms/ -> /rooms
        return { source, destination };
      })
      .concat({ source: "**", destination: "/404.html" }),
  },
};

await Bun.write("./firebase.json", JSON.stringify(baseFirebaseJson, null, 2) + "\n");
