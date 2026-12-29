// הגדרות הקורס: הקובץ היחיד שחובה לערוך בקורס חדש. כל השאר (עיצוב, רכיבים,
// פריסה) מגיע מריפו הבסיס, mta-notes/course-kit, שנמשך ל-.theme/ בכל בנייה.

import { createSite } from "./theme/site"

const repository = "mta-notes/java"

const site = await createSite({
  name: "פיתוח תוכנה מבוסס ג'אווה",
  repository,
  baseUrl: "mta-notes.github.io/java",
  // הלוגו של ג'אווה, בקו בסגנון Lucide, על אדום.
  icon: "icon.svg",
  color: "#dc2626",

  hero: {
    lead: "מה קורה מאחורי הקלעים, היסודות של השפה, תכנות מונחה עצמים, קולקשנים וג'נריקס. כל החומר של הקורס, מסודר לפי נושאים, עם חיפוש ומצב כהה.",
  },
})

export default site.config
export const layout = site.layout
