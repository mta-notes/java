// הגדרות הקורס: הקובץ היחיד שחובה לערוך בקורס חדש. כל השאר (עיצוב, רכיבים,
// פריסה) מגיע מריפו הבסיס, mta-notes/quartz-hebrew, שנמשך ל-.theme/ בכל בנייה.

import { createSite } from "./theme/site"

const repository = "mta-notes/java"

const site = await createSite({
  name: "פיתוח תוכנה מבוסס ג'אווה",
  repository,
  baseUrl: "mta-notes.github.io/java",
  // הלוגו של ג'אווה (Devicon, MIT), על אדום.
  icon: "icon.svg",
  color: "#dc2626",

  hero: {
    eyebrow: "תמלולי הקורס, סמסטר קיץ 2026",
    title: "ג'אווה,",
    titleAccent: "מהקוד ועד ה־JVM.",
    lead: "מה קורה מאחורי הקלעים, היסודות של השפה, תכנות מונחה עצמים, קולקשנים וג'נריקס. כל החומר של הקורס, מסודר לפי נושאים, עם חיפוש ומצב כהה.",
    primary: { text: "להתחיל לקרוא" },
    secondary: { text: "הקוד ב-GitHub", href: `https://github.com/${repository}`, icon: "github" },
  },
})

export default site.config
export const layout = site.layout
