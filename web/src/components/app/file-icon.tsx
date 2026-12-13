import typescriptIcon from "material-icon-theme/icons/typescript.svg";
import reactTsIcon from "material-icon-theme/icons/react_ts.svg";
import javascriptIcon from "material-icon-theme/icons/javascript.svg";
import reactIcon from "material-icon-theme/icons/react.svg";
import goIcon from "material-icon-theme/icons/go.svg";
import goModIcon from "material-icon-theme/icons/go-mod.svg";
import kotlinIcon from "material-icon-theme/icons/kotlin.svg";
import javaIcon from "material-icon-theme/icons/java.svg";
import pythonIcon from "material-icon-theme/icons/python.svg";
import rustIcon from "material-icon-theme/icons/rust.svg";
import swiftIcon from "material-icon-theme/icons/swift.svg";
import cppIcon from "material-icon-theme/icons/cpp.svg";
import cIcon from "material-icon-theme/icons/c.svg";
import markdownIcon from "material-icon-theme/icons/markdown.svg";
import htmlIcon from "material-icon-theme/icons/html.svg";
import cssIcon from "material-icon-theme/icons/css.svg";
import jsonIcon from "material-icon-theme/icons/json.svg";
import yamlIcon from "material-icon-theme/icons/yaml.svg";
import consoleIcon from "material-icon-theme/icons/console.svg";
import dockerIcon from "material-icon-theme/icons/docker.svg";
import gitIcon from "material-icon-theme/icons/git.svg";
import databaseIcon from "material-icon-theme/icons/database.svg";
import imageIcon from "material-icon-theme/icons/image.svg";
import xmlIcon from "material-icon-theme/icons/xml.svg";
import gradleIcon from "material-icon-theme/icons/gradle.svg";
import tomlIcon from "material-icon-theme/icons/toml.svg";
import fileIcon from "material-icon-theme/icons/file.svg";
import folderIcon from "material-icon-theme/icons/folder.svg";
import folderOpenIcon from "material-icon-theme/icons/folder-open.svg";
const icons = new Map<string, string>([
  ["ts", typescriptIcon],
  ["mts", typescriptIcon],
  ["cts", typescriptIcon],
  ["tsx", reactTsIcon],
  ["js", javascriptIcon],
  ["mjs", javascriptIcon],
  ["cjs", javascriptIcon],
  ["jsx", reactIcon],
  ["go", goIcon],
  ["go.mod", goModIcon],
  ["go.sum", goModIcon],
  ["kt", kotlinIcon],
  ["kts", kotlinIcon],
  ["java", javaIcon],
  ["py", pythonIcon],
  ["rs", rustIcon],
  ["swift", swiftIcon],
  ["cpp", cppIcon],
  ["hpp", cppIcon],
  ["cc", cppIcon],
  ["c", cIcon],
  ["h", cIcon],
  ["md", markdownIcon],
  ["mdx", markdownIcon],
  ["html", htmlIcon],
  ["htm", htmlIcon],
  ["css", cssIcon],
  ["json", jsonIcon],
  ["jsonc", jsonIcon],
  ["yaml", yamlIcon],
  ["yml", yamlIcon],
  ["sh", consoleIcon],
  ["bash", consoleIcon],
  ["zsh", consoleIcon],
  ["dockerfile", dockerIcon],
  [".gitignore", gitIcon],
  [".gitattributes", gitIcon],
  ["sql", databaseIcon],
  ["png", imageIcon],
  ["jpg", imageIcon],
  ["jpeg", imageIcon],
  ["gif", imageIcon],
  ["svg", imageIcon],
  ["webp", imageIcon],
  ["xml", xmlIcon],
  ["gradle", gradleIcon],
  ["toml", tomlIcon],
]);

export function FileIcon({ path }: { path: string }) {
  const name = path.split("/").pop()!.toLowerCase();
  const icon = icons.get(name) ?? icons.get(name.split(".").pop()!) ?? fileIcon;
  return <img src={icon} alt="" className="size-4 shrink-0" />;
}
export function FolderIcon({ open }: { open: boolean }) {
  return <img src={open ? folderOpenIcon : folderIcon} alt="" className="size-4 shrink-0" />;
}
