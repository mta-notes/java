---
title: "מחלקות מקוננות"
group: "תכנות מונחה עצמים"
topic: 3
description: "מחלקות סטטיות מקוננות, מחלקות פנימיות ואנונימיות, ו־effectively final."
---

ב-Java, בניגוד ל-C++, כל מחלקה נמצאת (לפחות לפי הכללים המקובלים) בקובץ משלה. אבל מעטים מדברים על תופעה נוספת שנובעת מכך שאפשר להגדיר מחלקה בתוך מחלקה אחרת - לא ליד אותה מחלקה באותו קובץ, ולא בירושה ממנה, אלא ממש _בתוכה_. מחלקה יכולה להכיל בתוכה הגדרה של מחלקה אחרת, שיכולה בעצמה להכיל הגדרה של מחלקה נוספת, וכן הלאה.

אפשר לחלק את כל עולם ה-Nested Classes לשתי משפחות עיקריות: סטטיות ולא-סטטיות. מחלקה סטטית מקוננת (static nested class) היא פשוט מחלקה שהגדרתם בתוך מחלקה אחרת, עם המילה `static`. מחלקות שהוגדרו בתוך מחלקה אחרת בלי `static` נקראות inner classes - מחלקות פנימיות. ואם מחלקה פנימית כזאת מוגדרת בלי שם כלל, היא נקראת anonymous class - מחלקה אנונימית, שקיימת רק לצורך יצירת מופע בודד ואחריו אין דרך לגשת אליה עוד.

כלל חשוב שחל על כל סוגי ה-Nested Classes, בין אם הם סטטיים ובין אם לא: לכולם יש גישה לחברים הפרטיים (`private`) של המחלקה העוטפת (ה-enclosing class), בין אם מדובר בשדות ובין אם במתודות. ההבדל היחיד: מחלקה סטטית מקוננת יכולה לגשת רק לחברים הסטטיים של המחלקה העוטפת (כי אין לה הקשר למופע ספציפי שלה), בעוד שמחלקה פנימית לא-סטטית יכולה לגשת גם לחברים הרגילים (הלא-סטטיים) שלה.

---

**מחלקה סטטית מקוננת**

הנה מחלקה בשם `OuterClass`, עם מחלקה סטטית מקוננת בתוכה בשם `InnerStaticClass`, ולצידה מחלקה פנימית רגילה (לא סטטית) בשם `InnerClass`:

```java
public class OuterClass {

    private int a;

    public static class InnerStaticClass {
        // has access only to static members of OuterClass
    }

    public class InnerClass {
        public void setA(int a1) {
            // a private member of the enclosing (outer) instance
            a = a1;
        }
    }
}
```

כדי ליצור מופע של מחלקה סטטית מקוננת, פונים לשם המלא שלה - שם המחלקה החיצונית, נקודה, ושם המחלקה הפנימית:

```java
OuterClass.InnerStaticClass object1 = new OuterClass.InnerStaticClass();
```

זה גם השם המלא (fully qualified name) שלה - כלומר, אם החבילה שלכם היא `a.b.c`, השם המלא של המחלקה יהיה `a.b.c.OuterClass.InnerStaticClass`.

לעומת זאת, כדי ליצור מופע של מחלקה פנימית _לא_-סטטית, אתם חייבים קודם כל ליצור מופע של המחלקה העוטפת - כי המחלקה הפנימית חיה תמיד בהקשר של מופע ספציפי שלה, ולא יכולה להתקיים בנפרד ממנו:

```java
OuterClass outer = new OuterClass();
OuterClass.InnerClass object2 = outer.new InnerClass();
object2.setA(3);
```

שימו לב לתחביר המיוחד: `outer.new InnerClass()` - יוצרים את המחלקה הפנימית _דרך_ המופע הספציפי של המחלקה החיצונית. הקריאה ל-`object2.setA(3)` בפועל משנה את השדה הפרטי `a` בדיוק על המופע `outer` הזה - יכולת מעניינת שלא כולם מודעים אליה, שבה מחלקה אחת יכולה לשנות ישירות שדה פרטי של מחלקה אחרת, בזכות הקשר המיוחד ביניהן.

---

**מחלקות אנונימיות**

מתוך עולם ה-inner classes הלא-סטטיות, הדוגמה הנפוצה והשימושית ביותר - זו שנשתמש בה המון במהלך הקורס, בעיקר בחלקו השני - היא ה-anonymous class, המחלקה האנונימית.

נניח שיש לנו אינטרפייס `HaveName` עם מתודה אחת ויחידה:

```java
public interface HaveName {
    String getName();
}
```

ופונקציה שמקבלת מישהו שממש את `HaveName`, ופשוט מדפיסה את השם שלו:

```java
static void someFunction(HaveName someoneWithName) {
    System.out.println(someoneWithName.getName());
}
```

כדי לקרוא לפונקציה הזאת בדרך הרגילה, הייתי צריך ליצור קובץ חדש, מחלקה שקוראים לה למשל `Motion`, לעשות לה `implements HaveName`, לממש בה את `getName`, ליצור ממנה מופע, ורק אז לקרוא ל-`someFunction` איתו. הרבה טרחה בשביל דבר כל כך פשוט וקטנוני.

הדרך החלופית, המהירה יותר: זוכרים שאי אפשר לעשות `new` לאינטרפייס, אלא רק למחלקה שממשת את כל חובותיו? מסתבר שאם עושים `new`למשהו שיש לו מימושים חסרים (אינטרפייס או מחלקה אבסטרקטית), אפשר לפתוח מיד אחרי זה סוגריים מסולסלים ולממש בתוכם את החובות החסרות - ומאחורי הקלעים נוצר בדיוק מופע של מחלקה אנונימית:

```java
someFunction(new HaveName() {
    @Override
    public String getName() {
        return "Momo";
    }
});
```

לקלאס הזה אין שם. לא הגדרתי אותו במחלקה נפרדת, ואין לי דרך להחזיק בו רפרנס ולפנות אליו שוב לאחר קריאת הפונקציה - הוא קיים רק לרגע היצירה הזה.

---

**final ו-effectively final**

כשמגדירים מחלקה אנונימית בתוך מתודה, לפעמים רוצים לגשת מתוכה גם לארגומנטים שהתקבלו באותה מתודה. הנה דוגמה: `OuterClass` עם חבר פרטי `c`, ומתודה `foo` שמקבלת שני ארגומנטים, `a` ו-`b`, ומגדירה בתוכה מופע אנונימי של אינטרפייס בשם `Runnable` (עוד אינטרפייס שנכיר לעומק בהמשך הקורס, שיש לו מתודה יחידה בשם `run`):

```java
public class OuterClass {

    private int c;

    public void foo(final int a, int b) {
        b = 3;

        Runnable r = new Runnable() {
            @Override
            public void run() {
                System.out.println(a); // OK - a is final
                // System.out.println(b); // compile error - b is not final
                System.out.println(c); // OK - private member of the enclosing class
            }
        };
    }
}
```

מתוך ה-inner anonymous class, אפשר לפנות בחופשיות לארגומנט `a` - כי הוא הוגדר `final`: מובטח שערכו לא ישתנה במהלך המתודה. לעומת זאת, אי אפשר לפנות לארגומנט `b` - הוא לא הוגדר `final`, ובנוסף שיניתי את ערכו (`b = 3`) עוד לפני שהגדרתי את המחלקה האנונימית, אז הקומפיילר בכלל לא מאפשר לגשת אליו מתוכה.

אם הייתי מוריד את השורה `b = 3;`, הקומפיילר היה מבחין שאף אחד לא משנה את הערך של `b` מרגע הגדרת המתודה ועד להגדרת המחלקה האנונימית - ואז היה מתייחס אליו כ-effectively final (סופי בפועל, גם בלי המילה `final` בהגדרה במפורש), ומאפשר לגשת אליו בכל זאת.

שימו לב שגישה לחבר הפרטי `c` של המחלקה העוטפת אפשרית תמיד, בלי שום קשר ל-`final` - זה חל על כל מחלקה פנימית אנונימית, כפי שהזכרנו קודם.

---

**הכתיב OuterClass.this**

מה קורה כשלמחלקה הפנימית ולמחלקה העוטפת יש שדה עם אותו שם בדיוק? נניח `OuterClass` עם שדה `a`, ובתוכה `InnerClass` עם שדה `a` משלה, ומתודה `setA` שמקבלת ארגומנט בשם `a`:

```java
public class OuterClass {

    private int a;

    public class InnerClass {
        private int a;

        public void setA(int a) {
            a = a; // meaningless - refers only to the parameter itself
            this.a = a; // sets the InnerClass field
            OuterClass.this.a = a; // sets the OuterClass instance's field
        }
    }
}
```

השורה `a = a;` חסרת משמעות - הקומפיילר תמיד מתייחס ל-`a` הקרוב ביותר בסקופ, שזה הארגומנט עצמו. `this.a = a;` מתייחס ל-`a` של המחלקה הפנימית עצמה (`this` הוא כמובן מופע של ה-inner class). אבל אם אני רוצה להגיע לשדה `a` של המחלקה _העוטפת_, אני צריך תחביר מיוחד: שם המחלקה העוטפת, נקודה, `this` - `OuterClass.this`. זה נותן לי ביד את המופע של המחלקה העוטפת שבתוכה נוצרה המחלקה הפנימית, ומשם אני יכול לגשת לחברים הפרטיים שלה, כולל אלה שהשם שלהם "מוסתר" (shadowed) על ידי שדה עם אותו שם במחלקה הפנימית.

---

**דוגמה מהחיים: Game ו-Settings**

לסיום הנושא, דוגמה מהחיים לשימוש נפוץ במחלקה סטטית מקוננת. נניח שאני כותב משחק, ויש לו הגדרות (settings) שונות. ה-Settings הזה הוא קלאס לגמרי עצמאי מבחינה טכנית, אבל אין שום משמעות ליצור אותו בלי הקשר של המשחק עצמו - הוא קשור אליו מהותית. במקום ליצור לו מחלקה עצמאית נפרדת, נוח יותר למדל אותו כמחלקה סטטית מקוננת בתוך `Game`:

```java
public class Game {

    Settings settings;

    public Game(Settings settings) {
        this.settings = settings;
    }

    public static class Settings {

        boolean withComputerPlayers;
        String difficulty;
        int numberOfPlayers;

        public Settings() {
        }

        public Settings(boolean withComputerPlayers, String difficulty, int numberOfPlayers) {
            this.withComputerPlayers = withComputerPlayers;
            this.difficulty = difficulty;
            this.numberOfPlayers = numberOfPlayers;
        }

        public String getDifficulty() {
            return difficulty;
        }

        public void setDifficulty(String difficulty) {
            this.difficulty = difficulty;
        }

        public int getNumberOfPlayers() {
            return numberOfPlayers;
        }

        public void setNumberOfPlayers(int numberOfPlayers) {
            this.numberOfPlayers = numberOfPlayers;
        }

        public boolean isWithComputerPlayers() {
            return withComputerPlayers;
        }

        public void setWithComputerPlayers(boolean withComputerPlayers) {
            this.withComputerPlayers = withComputerPlayers;
        }
    }
}
```

והשימוש בו:

```java
public class GameMain {

    public static void main(String[] args) {

        Game.Settings settings = new Game.Settings();
        Game game = new Game(settings);
    }
}
```

זו דוגמה די סטנדרטית, אבל היא מעלה שאלה חשובה: למה בעצם לבחור למדל את `Settings` כ-inner static class, ולא כמחלקה עצמאית לגמרי? זה בהחלט עניין של עיצוב וסגנון קוד, אבל בדרך כלל נבחר בגישה הזאת כשהמחלקה הפנימית אמנם עצמאית מבחינה טכנית, אך קשורה מהותית וקונספטואלית כל כך חזק למחלקה העוטפת, שאין ממש טעם לתפוס אותה כישות עצמאית לחלוטין. אנחנו כמפתחים מספרים סיפור בעזרת הקוד שלנו, וההגדרה כ-inner static class אומרת בדיוק את זה: "המחלקה הזאת קשורה בטבורה למחלקה שעוטפת אותה".
