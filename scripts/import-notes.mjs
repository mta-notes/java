// מייבא את הסיכומים מהכספת של Obsidian לתיקייה content/ של האתר.
//
//   node scripts/import-notes.mjs [תיקיית הכספת]
//
// ברירת המחדל לכספת היא NOTES_DIR, ואם הוא לא מוגדר, המיקום ב-OneDrive. הסקריפט מוחק
// ובונה מחדש את כל התיקיות שב-content/ (העמודים ו-images), ולא נוגע ב-content/index.md.
// לכן את content/ לא עורכים ביד: עורכים בכספת ומריצים שוב.
//
// מבנה הכספת: כל נושא הוא תיקייה בשורש הכספת, "א - שם הנושא/", כשהאות היא מקום הנושא
// בקורס (א = 1). בכל תיקייה יש קובץ לכל חלק, "NN - שם החלק.md", כשהמספר NN הוא המספר של
// החלק בכל הקורס: החלקים ממוספרים ברצף מ-01 עד הסוף ולא מתחילים מחדש בכל נושא. האתר מסדר
// את העמודים לפי שם הקובץ, ולכן המספר הזה הוא שקובע את הסדר. כל קובץ נפתח במאפיינים
//
//   ---
//   publish: true
//   url: basics/05-data-types
//   description: "משפט אחד על הפרק, למנועי חיפוש ולקישור משותף."   (לא חובה)
//   ---
//   # חלק 5: טיפוסי נתונים
//
// וחלק עם publish: true הופך לעמוד בכתובת url: שם הנושא באנגלית (בלי מספר), ואחריו המספר
// של החלק בקורס ושם העמוד. כותרת החלק ("# חלק N: שם") הופכת ל-title של העמוד, ושם הנושא
// (בלי האות) ל-group. הכותרות ## ומטה נשארות בתוך העמוד. כל מה שבכספת מחוץ לתיקיות
// הנושא (הרצאות, תמונות ב-IMG, קבצי עזר) לא עולה לאתר, חוץ מהתמונות שהעמודים מציגים.
//
// מה הסקריפט עושה לכל חלק שמתפרסם:
//   - בודק שסדר המספרים ב-url הוא הסדר בקורס, ומזהיר כשהמספר שהאתר יציג לעמוד לא יוצא
//     המספר של החלק (כשחלק שלפניו עוד לא פורסם);
//   - מתקן קישורים ([[#כותרת]], [[ב - יסודות השפה/09 - Packages#כותרת]]) כך שיצביעו לעמוד
//     הנכון באתר. קישור לחלק שעוד לא באתר נשאר טקסט, ויהפוך לקישור כשהחלק יתפרסם;
//   - מוריד הערות לעצמך שכתובות כ-==🔴…== (הן נשארות ב-Obsidian);
//   - מעתיק את התמונות שהעמודים מציגים ל-content/images (התמונה נמצאת לפי שמה בכל הכספת).
//
// בסוף הוא מדפיס "דברים לבדוק": הערות לעצמך שהורדו (לידיעה), ובעיות שמונעות פרסום
// (קישור שבור, תמונה חסרה, מאפיינים לא תקינים, סדר מספרים שגוי), ואז יוצא עם קוד 1.
// כספת בלי אף נושא לא מוחקת את content/.
//
// להוסיף חלק או נושא: כותבים אותו בסוף הקורס, עם המספר הבא (ובנושא חדש, האות הבאה), ו-
// publish: false עד שהוא מוכן. להוסיף באמצע, צריך להזיז את המספרים של כל מה שאחריו (שם
// הקובץ, "# חלק N", ה-url). בשינוי שם קובץ ב-Obsidian הקישורים אליו מתעדכנים לבד.

import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { basename, dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const here = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const vault = resolve(
  process.argv[2] ??
    process.env.NOTES_DIR ??
    join(process.env.HOME, "Library/CloudStorage/OneDrive-Personal/Computer Science/ת ארכיון קורסים/Java/Java BOOK"),
)
const content = join(here, "content")

const problems = [] // מונעים פרסום: הסקריפט יוצא עם קוד 1
const warnings = [] // רק לידיעה
const notes = [] // הערות לעצמך שהורדו מהאתר, ו-🔴 שעלה אליו: לבדוק, אבל לא מונעים פרסום
const pending = new Set() // חלקים שיש אליהם קישורים, אבל הם עוד לא באתר
const images = new Map() // שם → נתיב בכספת
let vaultFiles // כל הקבצים בכספת, נקרא פעם אחת כשמחפשים תמונה

// ---------------------------------------------------------------- הקורס בכספת

const isFence = (line) => line.match(/^((?:>\s?)*)\s*(`{3,}|~{3,})/)
const URL_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/
// הנושאים בכספת הם תיקיות "א - שם", "ב - שם" וכן הלאה: האות היא מקום הנושא בקורס (א = 1).
const LETTERS = "אבגדהוזחטיכלמנסעפצקרשת"

// ערך של מאפיין: מחרוזת בגרשיים כפולות נקראת כמו ב-YAML (JSON), בגרש בודד או בלי גרשיים כמו שהיא.
function propValue(raw) {
  if (raw.startsWith('"')) {
    try {
      return JSON.parse(raw)
    } catch {}
  }
  return raw.replace(/^(["'])(.*)\1$/, "$2")
}

// כל הנושאים וכל החלקים שבכספת, לפי הסדר בקורס, גם אלה שלא מתפרסמים: קישור לחלק שלא
// מתפרסם צריך לדעת שהחלק קיים.
const book = readdirSync(vault, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name.match(/^([א-ת]) - (.+)$/))
  .filter(Boolean)
  .map((m) => ({ folder: m[0], n: LETTERS.indexOf(m[1]) + 1, title: m[2].trim() }))
  .sort((a, b) => a.n - b.n)
  .map((topic) => ({
    ...topic,
    chapters: readdirSync(join(vault, topic.folder))
      .map((name) => name.match(/^(\d+) - (.+)\.md$/))
      .filter(Boolean)
      .sort((a, b) => Number(a[1]) - Number(b[1]))
      .map((m) => readPart(topic, m)),
  }))

function readPart(topic, m) {
  const file = m[0]
  const where = `${topic.folder}/${file}`
  let lines = readFileSync(join(vault, topic.folder, file), "utf8").replace(/\r\n/g, "\n").split("\n")

  // המאפיינים: "key: value" בכל שורה, בין שתי שורות "---".
  const props = {}
  if (lines[0].trim() === "---") {
    const end = lines.findIndex((line, i) => i > 0 && line.trim() === "---")
    if (end === -1) {
      problems.push(`${where}: בלוק המאפיינים (---) לא נסגר`)
    } else {
      for (const line of lines.slice(1, end)) {
        const p = line.match(/^([\w-]+):\s*(.*?)\s*$/)
        if (p) props[p[1]] = propValue(p[2])
      }
      lines = lines.slice(end + 1)
    }
  }
  if (props.publish !== undefined && props.publish !== "true" && props.publish !== "false") {
    problems.push(`${where}: publish צריך להיות true או false, ולא "${props.publish}"`)
  }
  const publish = props.publish === "true"
  if (publish && !URL_PATTERN.test(props.url ?? "")) {
    problems.push(`${where}: publish: true, אבל url ${props.url ? `"${props.url}" לא תקין` : "חסר"} (צריך <נושא>/<עמוד>, באנגלית ובאותיות קטנות)`)
  }

  const first = lines.findIndex((line) => line.trim() !== "")
  const heading = lines[first]?.match(/^# חלק (\d+):\s*(.+?)\s*$/)
  let title = m[2]
  if (heading) {
    title = heading[2]
    lines = lines.slice(first + 1)
    if (Number(heading[1]) !== Number(m[1])) warnings.push(`${where}: הכותרת אומרת חלק ${Number(heading[1])}, ושם הקובץ חלק ${Number(m[1])}`)
  } else {
    problems.push(`${where}: השורה הראשונה אחרי המאפיינים היא לא "# חלק ${Number(m[1])}: ..."`)
  }
  return {
    part: Number(m[1]),
    file: file.replace(/\.md$/, ""),
    heading: heading?.[0].slice(2),
    title,
    description: props.description || undefined,
    published: publish && URL_PATTERN.test(props.url ?? ""),
    slug: props.url,
    lines,
  }
}

// מה שמתפרסם: החלקים עם publish: true, בנושאים שיש בהם לפחות חלק אחד כזה. אלה אותם
// אובייקטים כמו ב-book, כך ש-fixLinks יכול להשוות ביניהם.
const topics = book
  .map((topic) => ({ ...topic, chapters: topic.chapters.filter((chapter) => chapter.published) }))
  .filter((topic) => topic.chapters.length)

// האתר מסדר את העמודים לפי שם העמוד, החלק שאחרי ה-/ ב-url (כמו localeCompare עם numeric,
// ב-theme/components/chapters.ts), וממספר אותם 01, 02, 03... לפי הסדר.
{
  const pages = topics.flatMap((topic) => topic.chapters)
  const name = (slug) => slug.split("/").pop()
  const order = (a, b) => name(a).localeCompare(name(b), "en", { numeric: true, sensitivity: "base" })
  for (let i = 1; i < pages.length; i++) {
    const [before, after] = [pages[i - 1], pages[i]]
    if (order(before.slug, after.slug) === 0) problems.push(`שני חלקים עם אותו url, ${after.slug}: חלק ${before.part} וחלק ${after.part}`)
    else if (order(before.slug, after.slug) > 0) {
      problems.push(`האתר יציג את חלק ${after.part} (${after.slug}) לפני חלק ${before.part} (${before.slug}): המספר ב-url צריך לבוא אחרי זה של החלק שלפניו`)
    }
  }
  pages.forEach((page, i) => {
    if (i + 1 !== page.part) warnings.push(`חלק ${page.part} (${page.slug}) יוצג באתר כעמוד ${String(i + 1).padStart(2, "0")}, כי לא כל החלקים שלפניו פורסמו`)
  })
}

// בלי אף נושא אין מה לבנות, וזה כנראה כספת במקום הלא נכון או תיקיות שנקראות אחרת:
// לא מוחקים את content/.
if (topics.length === 0) {
  console.error(`לא נמצא אף חלק עם publish: true ב-${vault}\nמצפים לתיקיות "א - שם נושא" עם קבצי "NN - שם חלק.md". content/ לא שונה.`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

// ---------------------------------------------------------------- עוגנים

// Obsidian משמיט מקישור לכותרת סימנים כמו ":" ו-"?", אז משווים בלעדיהם.
const normal = (s) =>
  s
    .replace(/[:?!,"'׳״]/g, "")
    .replace(/\s+/g, " ")
    .trim()

for (const topic of topics) {
  for (const chapter of topic.chapters) {
    chapter.headings = new Map() // טקסט כותרת → הכותרת כמו שהיא
    let fence = null
    for (const line of chapter.lines) {
      const marker = isFence(line)
      if (marker) {
        if (!fence) fence = marker[2]
        else if (line.replace(/^(?:>\s?)*\s*/, "").startsWith(fence)) fence = null
        continue
      }
      const h = !fence && line.match(/^#{2,6}\s+(.+?)\s*$/)
      if (h) chapter.headings.set(normal(h[1]), h[1])
    }
  }
}

// ---------------------------------------------------------------- כתיבת העמודים

// כל תיקייה ב-content/ נוצרת כאן (עמודים ו-images), כך שחלק שהפסיק להתפרסם נמחק מהאתר.
for (const entry of readdirSync(content, { withFileTypes: true })) {
  if (entry.isDirectory()) rmSync(join(content, entry.name), { recursive: true, force: true })
}

const yamlString = (s) => JSON.stringify(s)

for (const topic of topics) {
  for (const chapter of topic.chapters) {
    mkdirSync(dirname(join(content, `${chapter.slug}.md`)), { recursive: true })
    let body = chapter.lines.join("\n")
    body = obsidianOnly(body)
    body = removeNotes(body, chapter)
    body = outsideCode(body, (text) => fixLinks(text, topic, chapter))
    body = outsideCode(body, (text) => collectImages(text, topic, chapter))
    body = body.replace(/\n{3,}/g, "\n\n").trim()

    const front = ["---", `title: ${yamlString(chapter.title)}`, `group: ${yamlString(topic.title)}`, `topic: ${topic.n}`]
    if (chapter.description) front.push(`description: ${yamlString(chapter.description)}`)
    front.push("---", "")
    writeFileSync(join(content, `${chapter.slug}.md`), front.join("\n") + "\n" + body + "\n")
  }
}

// דברים ש-Obsidian סולח עליהם והאתר לא:
//   - רווח קשיח (nbsp) אחרי סוג תיבת ההבלטה: Quartz לא מזהה את התיבה;
//   - <div class="page-break">, שנועד רק לייצוא ל-PDF.
function obsidianOnly(body) {
  return body
    .replace(/^((?:>\s*)+\[![^\]]+\][+-]?)[ \t ]+$/gm, "$1")
    .replace(/^((?:>\s*)+\[![^\]]+\][+-]?) +/gm, "$1 ")
    .replace(/^<div class="page-break"><\/div>\s*$/gm, "")
}

// מפעיל fn רק על הטקסט שמחוץ לבלוקי קוד ולקוד בתוך שורה, כדי ש-[[...]] בקוד יישאר כמו שהוא.
function outsideCode(body, fn) {
  const out = []
  let fence = null
  for (const line of body.split("\n")) {
    const marker = isFence(line)
    if (marker) {
      if (!fence) fence = marker[2]
      else if (line.replace(/^(?:>\s?)*\s*/, "").startsWith(fence)) fence = null
      out.push(line)
      continue
    }
    if (fence) out.push(line)
    else out.push(line.split(/(`[^`]*`)/).map((part, i) => (i % 2 ? part : fn(part))).join(""))
  }
  return out.join("\n")
}

// הערות לעצמך: ==🔴…== נשאר ב-Obsidian ולא עולה לאתר, ומופיע ברשימת הדברים לבדוק.
// 🔴 בלי == מסביב עולה לאתר כמו שהוא, אז מזכירים לבדוק גם אותו.
function removeNotes(body, chapter) {
  return body
    .replace(/==🔴([^=]*)==[ \t]*\n?/g, (all, note) => {
      notes.push(`${chapter.slug}: הערה לעצמך (לא עלתה לאתר), ${note.trim().slice(0, 60)}…`)
      return ""
    })
    .replace(/^.*🔴.*$/gm, (line) => {
      notes.push(`${chapter.slug}: 🔴 בלי == מסביב (עלה לאתר!), ${line.trim().slice(0, 60)}…`)
      return line
    })
}

// [[#כותרת|טקסט]] מצביע לכותרת באותו חלק, ו-[[ב - יסודות השפה/09 - Packages#כותרת|טקסט]]
// לחלק אחר (גם [[09 - Packages]], בלי התיקייה, בתוך אותו נושא). כל קישור מקבל את הכתובת
// של העמוד באתר ואת הכותרת כמו שהיא כתובה בו.
function fixLinks(text, topic, chapter) {
  return text.replace(/(!?)\[\[([^\]|#]*)(#[^\]|]+)?((?:\\?\|)[^\]]*)?\]\]/g, (all, embed, target, anchor, alias) => {
    if (embed) return all
    // בתוך טבלה כותבים [[...\|...]]: ה-\ נשאר צמוד לטקסט שלפני ה-|.
    const bar = alias?.startsWith("\\|") ? "\\|" : "|"
    const shown = alias ? alias.slice(bar.length) : undefined
    target = target.trim().replace(/\\$/, "")
    anchor = anchor?.slice(1).replace(/\\$/, "").trim()

    let page = chapter
    if (target) {
      const [folder, file] = target.includes("/") ? target.split("/") : [topic.folder, target]
      page = book.find((t) => t.folder === folder.trim())?.chapters.find((c) => c.file === file.trim())
      if (!page) {
        problems.push(`${chapter.slug}: קישור לחלק שלא קיים בכספת, ${all}`)
        return shown ?? anchor ?? file
      }
      if (!page.published) {
        pending.add(`${folder.trim()}/${page.file}`)
        return shown ?? anchor ?? file
      }
    }
    if (!anchor || (page.heading && normal(anchor) === normal(page.heading))) {
      if (page === chapter && !target) problems.push(`${chapter.slug}: קישור ריק, ${all}`)
      return `[[${page.slug}${bar}${shown ?? page.title}]]`
    }
    const heading = page.headings.get(normal(anchor))
    if (!heading) {
      // קישור שבור גם ב-Obsidian: נשאר רק הטקסט.
      problems.push(`${chapter.slug}: לא נמצאה הכותרת, ${all}`)
      return shown ?? anchor
    }
    const where = page === chapter ? "" : page.slug
    return `[[${where}#${heading}${bar}${shown ?? anchor}]]`
  })
}

// תמונות: ![[שם]] או ![](שם). מחפשים את הקובץ בכל הכספת לפי השם שלו.
function findInVault(name) {
  vaultFiles ??= readdirSync(vault, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !/(^|\/)\.(obsidian|git|claude)(\/|$)/.test(entry.parentPath.slice(vault.length)))
    .map((entry) => join(entry.parentPath, entry.name))
  return vaultFiles.filter((path) => basename(path) === name)
}

function collectImages(text, topic, chapter) {
  const add = (all, file) => {
    const name = basename(decodeURI(file.trim()))
    const found = findInVault(name)
    if (found.length === 0) problems.push(`${chapter.slug}: תמונה חסרה, ${name}`)
    else if (found.length > 1) problems.push(`${chapter.slug}: כמה קבצים בשם ${name} בכספת`)
    else images.set(name, found[0])
    return all
  }
  return text
    .replace(/!\[\[([^\]|#]+)(\|[^\]]*)?\]\]/g, add)
    .replace(/!\[[^\]]*\]\((?!https?:)([^)\s]+)\)/g, add)
}

if (images.size) mkdirSync(join(content, "images"), { recursive: true })
for (const [name, path] of images) copyFileSync(path, join(content, "images", name))

const pages = topics.reduce((sum, t) => sum + t.chapters.length, 0)
console.log(`יובאו ${topics.length} נושאים: ${pages} עמודים, ${images.size} תמונות.`)
if (pending.size) {
  console.log(`\nקישורים לחלקים שעוד לא באתר נשארו טקסט (יהפכו לקישורים כשהחלקים יתפרסמו):`)
  for (const name of [...pending].sort((a, b) => a.localeCompare(b, "he", { numeric: true }))) console.log(`  - ${name}`)
}
if (warnings.length) {
  console.log(`\nלידיעה:`)
  for (const w of warnings) console.log(`  - ${w}`)
}
if (notes.length) {
  console.log(`\n${notes.length} דברים לבדוק:`)
  for (const n of notes) console.log(`  - ${n}`)
}
if (problems.length) {
  console.log(`\n${problems.length} בעיות שמונעות פרסום:`)
  for (const p of problems) console.log(`  - ${p}`)
  process.exitCode = 1
}
