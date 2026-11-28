// מייבא את הסיכומים מהכספת של Obsidian לתיקייה content/ של האתר.
//
//   node scripts/import-notes.mjs [תיקיית הכספת]
//
// ברירת המחדל היא NOTES_DIR, ואם הוא לא מוגדר, המיקום ב-OneDrive. הסקריפט מוחק
// ובונה מחדש את התיקיות של הנושאים ואת content/images, ולא נוגע ב-content/index.md.
// מריצים אותו שוב אחרי כל שינוי בסיכומים.
//
// כל קובץ ב"קבצים סופיים" הוא נושא באתר. מה הסקריפט עושה לכל נושא:
//   - מדלג על מה שלפני הפרק הראשון: עמוד השער, תוכן העניינים והקרדיט;
//   - מפצל לעמוד לכל כותרת # (פרק), ובנוסף בכל כותרת ## שב-splits (פרק ארוך שמתחלק לשניים);
//   - מתקן קישורים פנימיים ([[#כותרת]], וגם [[1 Basic#כותרת]] לסיכום אחר) כך שיצביעו לעמוד הנכון;
//   - מוריד הערות לעצמך שכתובות כ-==🔴…== (הן נשארות ב-Obsidian);
//   - מוסיף בסוף העמוד "ראו גם", אם יש לו קישורים ב-RELATED;
//   - מעתיק את התמונות שהעמודים מציגים ל-content/images.
//
// בסוף הוא מדפיס "דברים לבדוק": קישורים שבורים, תמונות חסרות, הערות לעצמך שהורדו,
// וקבצים ב"קבצים סופיים" שיש בהם תוכן אבל הם עוד לא ב-TOPICS.
//
// להוסיף נושא חדש: מוסיפים ל-TOPICS שורה עם dir, title ו-file, ומריצים. בלי pages,
// כל עמוד מקבל כתובת לפי המספר שלו (01, 02...) ואת הכותרת של הפרק בסיכום. כדי לתת
// כתובות באנגלית ותיאורים, מוסיפים pages, עמוד לכל פרק לפי הסדר.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { basename, dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const here = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const vault = resolve(
  process.argv[2] ??
    process.env.NOTES_DIR ??
    join(process.env.HOME, "Library/CloudStorage/OneDrive-Personal/Computer Science/ת ארכיון קורסים/Java/Java BOOK"),
)
const content = join(here, "content")

// התיקייה בכספת שבה יושבים הסיכומים הגמורים, והתיקיות שבהן מחפשים תמונות.
const FINAL_DIR = "קבצים סופיים"
const IMAGE_DIRS = ["IMG", FINAL_DIR]

// הנושאים שבאתר, לפי הסדר. file: שם הקובץ ב"קבצים סופיים". pages: כתובת, כותרת ותיאור
// לכל עמוד, לפי הסדר שבו הוא מופיע אחרי הפיצול. title שלא כתוב נלקח מכותרת הפרק בסיכום.
// splits: כותרות ## שפותחות עמוד חדש, לפי הטקסט שלהן או לפי המספר ("2.7").
const TOPICS = [
  {
    dir: "01-introduction",
    title: "הקדמות וחפירות",
    file: "0 V Introduction.md",
    pages: [
      { slug: "01-history", title: "היסטוריה ומאפייני השפה", description: "משעמם, אפשר לדלג: מאיפה ג'אווה הגיעה, למה ללמוד אותה, מה עושים איתה ומה מאפיין אותה." },
      { slug: "02-behind-the-scenes", description: "מהקוד ועד ההרצה: קומפילציה, Bytecode, התוכנית הראשונה ומה קורה בזמן ריצה." },
      { slug: "03-intellij", description: "סביבת העבודה, קיצורי מקלדת, פרויקט ראשון, קונפיגורציות הרצה וגיט מתוך IntelliJ." },
      { slug: "04-garbage-collection", description: "Reference Counting, Trace by Reachability, עצירת התוכנית, Compaction ו־Generational." },
    ],
  },
  {
    dir: "02-basics",
    title: "יסודות השפה",
    file: "1 Basic.md",
    pages: [
      { slug: "01-data-types", description: "פרימיטיביים, Wrapper Classes ו־Boxing, דיוק עם BigDecimal, והעברת פרמטרים." },
      { slug: "02-strings", description: "ה־String Table, ולמה מחרוזות הן Immutable." },
      { slug: "03-arrays", description: "מערך חד מימדי ודו מימדי, והפרט המוזר של length." },
      { slug: "04-control-flow", description: "לולאות ו־Switch." },
      { slug: "05-packages", description: "מה זה package, הגדרה ויבוא, וה־Default Package." },
      { slug: "06-scanner", title: "קלט עם Scanner", description: "קריאת קלט מהמקלדת, ולמה כמעט תמיד עדיף nextLine." },
    ],
  },
  {
    dir: "03-oop",
    title: "תכנות מונחה עצמים",
    file: "2 OOP with Java.md",
    pages: [
      { slug: "01-classes", description: "מבנה של מחלקה, new, ערכי ברירת מחדל ו־null, השמה, == מול equals ו־final." },
      { slug: "02-methods", description: "Constructors, this, מספר משתנה של ארגומנטים, Access Modifiers, static ו־Metaspace." },
      { slug: "03-inheritance", title: "ירושה", description: "extends, דריסה ו־@Override, super, מחלקות אבסטרקטיות, final, והמתודות שיורשים מ־Object." },
      { slug: "04-interfaces", description: "מה זה אינטרפייס, Comparable, ושתי דוגמאות מסכמות." },
      { slug: "05-enums", description: "הסינטקס, ו־Enum כמחלקה לכל דבר." },
      { slug: "06-casting", description: "מה זה Casting, ולמה הוא צריך להדליק נורה אדומה." },
      { slug: "07-exceptions", description: "try, catch ו־finally, checked מול unchecked, וזריקת חריגות משלכם." },
      { slug: "08-nested-classes", description: "מחלקות סטטיות מקוננות, מחלקות פנימיות ואנונימיות, ו־effectively final." },
    ],
  },
  {
    dir: "04-collections-generics",
    title: "קולקשנים וג'נריקס",
    file: "3 Collections Generics.md",
    pages: [
      { slug: "01-collections", title: "קולקשנים", description: "מהו קולקשן, המוטיבציה לג'נריקס, ArrayList, HashSet ו־HashMap, equals עם hashCode, ומיון." },
      { slug: "02-generics", title: "ג'נריקס לעומק", description: "Type Erasure, מתודות גנריות, טיפוסים חסומים, ירושה ו־Wildcards." },
    ],
  },
]

// "ראו גם" בסוף עמוד, לא חובה. כל קישור: [עמוד, כותרת בעמוד (או null), טקסט, למה כדאי לקרוא].
// הסקריפט בודק שכל עמוד וכל כותרת קיימים.
//   "03-oop/03-inheritance": [
//     ["03-oop/04-interfaces", null, "Interfaces", "הדרך השנייה לחלוק התנהגות בין מחלקות."],
//   ],
const RELATED = {}

const problems = []
const images = new Map() // שם → נתיב בכספת

// ---------------------------------------------------------------- קריאה ופיצול

const isFence = (line) => line.match(/^\s*(`{3,}|~{3,})/)

function splitChapters(text, topic) {
  const splits = new Map((topic.splits ?? []).map((s) => [s.at, s.title]))
  const chapters = []
  let fence = null
  let current = null
  for (const line of text.split("\n")) {
    const marker = isFence(line)
    if (marker) {
      if (!fence) fence = marker[1]
      else if (line.trim().startsWith(fence)) fence = null
    }
    const chapter = !fence && line.match(/^# (?:(\d+)\.?\s+)?(.+?)\s*$/)
    const section = !fence && line.match(/^## (?:(\d+\.\d+)\s+)?(.+?)\s*$/)
    const split = section && (splits.has(section[1]) ? section[1] : splits.has(section[2]) ? section[2] : null)
    if (chapter) {
      current = { number: chapter[1] ?? "", heading: chapter[2], lines: [] }
      chapters.push(current)
    } else if (split) {
      current = { number: section[1]?.split(".")[0] ?? "", heading: splits.get(split) ?? section[2], lines: [line] }
      chapters.push(current)
    } else if (current) {
      current.lines.push(line)
    }
  }
  return chapters
}

const finalDir = join(vault, FINAL_DIR)

const topics = TOPICS.map((topic) => {
  const path = join(finalDir, topic.file)
  const text = readFileSync(path, "utf8").replace(/\r\n/g, "\n")
  const chapters = splitChapters(text, topic)
  if (topic.pages && chapters.length !== topic.pages.length) {
    throw new Error(`${topic.file}: ${chapters.length} פרקים, אבל ${topic.pages.length} ב-pages. עדכנו את TOPICS.`)
  }
  chapters.forEach((chapter, i) => {
    const page = topic.pages?.[i] ?? { slug: String(i + 1).padStart(2, "0") }
    Object.assign(chapter, { ...page, title: page.title ?? chapter.heading })
  })
  return { ...topic, chapters }
})

for (const topic of topics) for (const chapter of topic.chapters) chapter.slug = `${topic.dir}/${chapter.slug}`

// שם הקובץ בלי .md → הנושא, בשביל קישורים בין סיכומים.
const topicByName = new Map(topics.map((t) => [t.file.replace(/\.md$/, ""), t]))

// קבצים ב"קבצים סופיים" שיש בהם תוכן, ועוד לא נכנסו לאתר.
const imported = new Set(TOPICS.map((t) => t.file))
for (const name of readdirSync(finalDir).sort((a, b) => parseInt(a) - parseInt(b))) {
  if (name.endsWith(".md") && !imported.has(name) && statSync(join(finalDir, name)).size > 0) {
    problems.push(`"${name}" יש בו תוכן, אבל הוא עוד לא ב-TOPICS`)
  }
}

// ---------------------------------------------------------------- עוגנים

// Obsidian משמיט מקישור לכותרת סימנים כמו ":" ו-"?", אז משווים בלעדיהם.
const normal = (s) => s.replace(/[:?!,"'׳״]/g, "").replace(/\s+/g, " ").trim()

const headingsBySlug = new Map() // slug → Set של כותרות בעמוד
for (const topic of topics) {
  topic.headings = new Map() // טקסט כותרת → { slug, text } או { slug, chapter: true }
  for (const chapter of topic.chapters) {
    const own = new Set()
    // הכותרת # המקורית של הפרק (כמו "# 2 מאחורי הקלעים") מצביעה לעמוד כולו.
    topic.headings.set(normal(`${chapter.number} ${chapter.heading}`), { slug: chapter.slug, chapter: true })
    let fence = null
    for (const line of chapter.lines) {
      const marker = isFence(line)
      if (marker) {
        if (!fence) fence = marker[1]
        else if (line.trim().startsWith(fence)) fence = null
      }
      const h = !fence && line.match(/^#{2,6}\s+(.+?)\s*$/)
      if (!h) continue
      own.add(h[1])
      topic.headings.set(normal(h[1]), { slug: chapter.slug, text: h[1] })
    }
    headingsBySlug.set(chapter.slug, own)
  }
}

// ---------------------------------------------------------------- כתיבת העמודים

for (const topic of topics) rmSync(join(content, topic.dir), { recursive: true, force: true })
rmSync(join(content, "images"), { recursive: true, force: true })

const yamlString = (s) => JSON.stringify(s)
const allSlugs = new Set(topics.flatMap((t) => t.chapters.map((c) => c.slug)))

for (const topic of topics) {
  mkdirSync(join(content, topic.dir), { recursive: true })
  for (const chapter of topic.chapters) {
    let body = chapter.lines.join("\n")
    body = obsidianOnly(body)
    body = removeNotes(body, chapter)
    body = outsideCode(body, (text) => fixLinks(text, topic, chapter))
    body = collectImages(body, chapter)
    body = body.replace(/\n{3,}/g, "\n\n").trim()
    body += related(chapter.slug)

    const front = ["---", `title: ${yamlString(chapter.title)}`, `group: ${yamlString(topic.title)}`]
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
      if (!fence) fence = marker[1]
      else if (line.trim().startsWith(fence)) fence = null
      out.push(line)
      continue
    }
    if (fence) out.push(line)
    else out.push(line.split(/(`[^`]*`)/).map((part, i) => (i % 2 ? part : fn(part))).join(""))
  }
  return out.join("\n")
}

// [[#כותרת|טקסט]] מצביע לסיכום כולו. אחרי הפיצול, כל קישור מקבל את הכתובת של העמוד
// שבו הכותרת נמצאת. גם קישור לסיכום אחר שכבר באתר עובד: [[1 Basic#Packages|טקסט]].
function fixLinks(text, topic, chapter) {
  return text.replace(/(!?)\[\[([^\]|#]*)(#[^\]|]+)?(\|[^\]]*)?\]\]/g, (all, embed, target, anchor, alias = "") => {
    if (embed) return all
    const other = target.trim() ? topicByName.get(target.trim()) : topic
    if (!other) {
      problems.push(`${chapter.slug}: קישור לקובץ שלא באתר, ${all}`)
      return alias ? alias.slice(1) : target
    }
    if (!anchor) return `[[${other.chapters[0].slug}${alias || `|${target}`}]]`
    const heading = anchor.slice(1)
    const found = other.headings.get(normal(heading))
    if (!found) {
      problems.push(`${chapter.slug}: לא נמצאה הכותרת, ${all}`)
      return alias ? alias.slice(1) : heading
    }
    if (found.chapter) return `[[${found.slug}${alias || `|${heading}`}]]`
    const page = found.slug === chapter.slug ? "" : found.slug
    return `[[${page}#${found.text}${alias || `|${heading}`}]]`
  })
}

function collectImages(body, chapter) {
  return body.replace(/!\[\[([^\]|#]+)(\|[^\]]*)?\]\]/g, (all, file) => {
    const name = basename(file.trim())
    const path = IMAGE_DIRS.map((dir) => join(vault, dir, name)).find(existsSync)
    if (!path) problems.push(`${chapter.slug}: תמונה חסרה, ${name}`)
    else images.set(name, path)
    return all
  })
}

// הערות לעצמך: ==🔴…== נשאר ב-Obsidian ולא עולה לאתר, ומופיע ברשימת הדברים לבדוק.
// 🔴 בלי == מסביב עולה לאתר כמו שהוא, אז מזכירים לבדוק גם אותו.
function removeNotes(body, chapter) {
  return body
    .replace(/==🔴([^=]*)==[ \t]*\n?/g, (all, note) => {
      problems.push(`${chapter.slug}: הערה לעצמך (לא עלתה לאתר), ${note.trim().slice(0, 60)}…`)
      return ""
    })
    .replace(/^.*🔴.*$/gm, (line) => {
      problems.push(`${chapter.slug}: 🔴 בלי == מסביב (עלה לאתר!), ${line.trim().slice(0, 60)}…`)
      return line
    })
}

function related(slug) {
  const links = RELATED[slug]
  if (!links) return ""
  const lines = links.map(([target, heading, text, why]) => {
    if (!allSlugs.has(target)) problems.push(`${slug}: ראו גם לעמוד שלא קיים, ${target}`)
    if (heading && !headingsBySlug.get(target)?.has(heading)) problems.push(`${slug}: ראו גם לכותרת שלא קיימת, ${target}#${heading}`)
    return `- [[${target}${heading ? `#${heading}` : ""}|${text}]]: ${why}`
  })
  return `\n\n## ראו גם\n\n${lines.join("\n")}`
}

if (images.size) mkdirSync(join(content, "images"), { recursive: true })
for (const [name, path] of images) copyFileSync(path, join(content, "images", name))

for (const slug of Object.keys(RELATED)) if (!allSlugs.has(slug)) problems.push(`RELATED: אין עמוד ${slug}`)

const pages = topics.reduce((sum, t) => sum + t.chapters.length, 0)
console.log(`יובאו ${topics.length} נושאים: ${pages} עמודים, ${images.size} תמונות.`)
if (problems.length) {
  console.log(`\n${problems.length} דברים לבדוק:`)
  for (const p of problems) console.log(`  - ${p}`)
}
